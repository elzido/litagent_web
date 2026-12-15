"""Аккаунты, сессии и квоты хранилища (режим LITAGENT_ACCOUNTS=on).

Хранение — JSON-файлы в каталоге данных (stdlib, без новых зависимостей):
  users.json          — пользователи (хеш пароля scrypt, роль, квота, блокировка);
  .session_secret     — ключ подписи cookie-сессий (генерируется один раз);
  users/<id>/         — личный каталог пользователя (library/, конфиг, сайты, пресеты).

Сессии — подписанный HMAC-токен в cookie (без серверного хранилища): в полезной нагрузке
uid|срок|версия-пароля; смена пароля/блокировка делают старые токены недействительными.
Квота считается по статьям и доп. материалам (pdf+xml+supp), кэш и отчёты — служебные.
"""
from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import re
import secrets
import shutil
import threading
import time
from pathlib import Path

from core.store import Library
from .jobs import ApiError, JobManager
from .state import WebApp

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
MIN_PASSWORD = 8
SESSION_TTL = 30 * 24 * 3600          # 30 суток
COOKIE = "litagent_session"


def _hash_password(password: str, salt: bytes | None = None) -> tuple[str, str]:
    salt = salt or secrets.token_bytes(16)
    dk = hashlib.scrypt(password.encode("utf-8"), salt=salt, n=16384, r=8, p=1, dklen=32)
    return salt.hex(), dk.hex()


def _b64e(b: bytes) -> str:
    return base64.urlsafe_b64encode(b).decode().rstrip("=")


def _b64d(s: str) -> bytes:
    return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))


class AccountManager:
    """Пользователи + сессии + per-user WebApp. Один экземпляр на процесс."""

    def __init__(self, data_dir: Path, config_path: Path, *,
                 default_quota_mb: int = 1024, admin_email: str = "", admin_password: str = "",
                 max_jobs: int = 2):
        self.data_dir = Path(data_dir).resolve()
        self.config_path = Path(config_path)
        self.default_quota_mb = max(0, int(default_quota_mb))
        self.max_jobs = max(1, int(max_jobs))
        self.users_file = self.data_dir / "users.json"
        self.users_dir = self.data_dir / "users"
        self.users_dir.mkdir(parents=True, exist_ok=True)
        self.lock = threading.Lock()
        self._webapps: dict[str, WebApp] = {}
        self._fails: dict[str, list[float]] = {}        # анти-брутфорс: email/ip -> времена неудач
        self.users: dict[str, dict] = {}
        self._load()
        self.secret = self._load_secret()
        # глобальный конфиг (ключи/LLM/web) — админский; общий WebApp для каталога модулей и админ-конфига
        self.global_web = WebApp(config_path=self.config_path, cwd=self.data_dir)
        # общий менеджер задач на сервер: по одной на пользователя, глобальный потолок max_jobs
        self.jobs = JobManager(self.data_dir, max_jobs=self.max_jobs)
        self.global_web.jobs = self.jobs
        # координация вежливости к хостам между процессами-runner'ами
        coord = self.data_dir / ".coord"
        coord.mkdir(parents=True, exist_ok=True)
        os.environ["LITAGENT_COORD_DIR"] = str(coord)
        os.environ["LITAGENT_MAX_JOBS"] = str(self.max_jobs)
        self._bootstrap_admin(admin_email, admin_password)
        self._migrate_legacy()

    # ------------------------------------------------------------ хранение
    def _load(self) -> None:
        if self.users_file.exists():
            try:
                data = json.loads(self.users_file.read_text(encoding="utf-8"))
                self.users = {u["id"]: u for u in data.get("users", []) if isinstance(u, dict) and u.get("id")}
            except (ValueError, OSError):
                self.users = {}

    def _save(self) -> None:
        tmp = self.users_file.with_suffix(".tmp")
        tmp.write_text(json.dumps({"users": list(self.users.values())}, ensure_ascii=False, indent=1), encoding="utf-8")
        os.replace(tmp, self.users_file)

    def _load_secret(self) -> str:
        f = self.data_dir / ".session_secret"
        if f.exists():
            return f.read_text(encoding="utf-8").strip()
        s = secrets.token_hex(32)
        f.write_text(s, encoding="utf-8")
        try:
            os.chmod(f, 0o600)
        except OSError:
            pass
        return s

    # ------------------------------------------------------------ пользователи
    def user_dir(self, uid: str) -> Path:
        return self.users_dir / uid

    def library_root(self, user: dict) -> Path:
        return self.user_dir(user["id"]) / "library"

    def _new_user(self, email: str, password: str, role: str, quota_mb: int, name: str = "") -> dict:
        salt, ph = _hash_password(password)
        uid = secrets.token_hex(8)
        u = {"id": uid, "email": email.lower().strip(), "name": (name or "").strip()[:60],
             "role": role, "quota_mb": int(quota_mb), "blocked": False,
             "salt": salt, "pass": ph, "created": int(time.time())}
        self.users[uid] = u
        self._save()
        d = self.user_dir(uid)
        (d / "library").mkdir(parents=True, exist_ok=True)
        return u

    def find_by_email(self, email: str) -> dict | None:
        e = (email or "").lower().strip()
        return next((u for u in self.users.values() if u["email"] == e), None)

    def _bootstrap_admin(self, email: str, password: str) -> None:
        if not email or not password:
            return
        if not EMAIL_RE.match(email):
            raise SystemExit(f"LITAGENT_ADMIN_EMAIL не похож на e-mail: {email!r}")
        if len(password) < MIN_PASSWORD:
            raise SystemExit(f"LITAGENT_ADMIN_PASSWORD короче {MIN_PASSWORD} символов.")
        if self.find_by_email(email):
            return
        with self.lock:
            if not self.find_by_email(email):
                self._new_user(email, password, "admin", 0)   # админ без квоты

    def _migrate_legacy(self) -> None:
        """Старая общая библиотека/сайты/пресеты переезжают первому админу (один раз)."""
        admin = next((u for u in self.users.values() if u["role"] == "admin"), None)
        if not admin:
            return
        dest = self.user_dir(admin["id"])
        legacy_lib = self.data_dir / "library"
        dest_lib = dest / "library"
        if legacy_lib.is_dir() and (not dest_lib.exists() or not any(dest_lib.iterdir())):
            if dest_lib.exists():
                dest_lib.rmdir()                              # пустая папка, созданная при регистрации
            shutil.move(str(legacy_lib), str(dest_lib))
        for name in ("custom_sites.json", "presets.json"):
            src = self.data_dir / name
            if src.exists() and not (dest / name).exists():
                shutil.copy2(src, dest / name)

    # ------------------------------------------------------------ регистрация / вход
    def _throttle_ok(self, key: str) -> bool:
        now = time.time()
        with self.lock:
            ts = [t for t in self._fails.get(key, []) if now - t < 900]
            self._fails[key] = ts
            return len(ts) < 8

    def _note_fail(self, key: str) -> None:
        with self.lock:
            self._fails.setdefault(key, []).append(time.time())

    def register(self, email: str, password: str, name: str = "", ip: str = "") -> dict:
        email = (email or "").lower().strip()
        if not EMAIL_RE.match(email):
            raise ApiError(400, "Некорректный e-mail.")
        if len(password or "") < MIN_PASSWORD:
            raise ApiError(400, f"Пароль должен быть не короче {MIN_PASSWORD} символов.")
        if not self._throttle_ok("reg:" + ip):
            raise ApiError(429, "Слишком много регистраций с этого адреса — попробуйте позже.")
        with self.lock:
            if self.find_by_email(email):
                raise ApiError(409, "Аккаунт с таким e-mail уже существует.")
            return self._new_user(email, password, "user", self.default_quota_mb, name)

    def login(self, email: str, password: str, ip: str = "") -> dict:
        key = "login:" + (email or "").lower().strip()
        if not self._throttle_ok(key) or not self._throttle_ok("ip:" + ip):
            raise ApiError(429, "Слишком много попыток входа — подождите 15 минут.")
        u = self.find_by_email(email)
        if not u or u.get("blocked"):
            self._note_fail(key); self._note_fail("ip:" + ip)
            raise ApiError(401, "Неверный e-mail или пароль.")
        salt = bytes.fromhex(u["salt"])
        _, ph = _hash_password(password or "", salt)
        if not hmac.compare_digest(ph, u["pass"]):
            self._note_fail(key); self._note_fail("ip:" + ip)
            raise ApiError(401, "Неверный e-mail или пароль.")
        with self.lock:
            self._fails.pop(key, None)
        return u

    def change_password(self, user: dict, old: str, new: str) -> None:
        salt = bytes.fromhex(user["salt"])
        _, ph = _hash_password(old or "", salt)
        if not hmac.compare_digest(ph, user["pass"]):
            raise ApiError(400, "Текущий пароль неверен.")
        if len(new or "") < MIN_PASSWORD:
            raise ApiError(400, f"Новый пароль должен быть не короче {MIN_PASSWORD} символов.")
        with self.lock:
            s, p = _hash_password(new)
            user["salt"], user["pass"] = s, p
            self._save()

    # ------------------------------------------------------------ сессии
    def _pwver(self, user: dict) -> str:
        return hashlib.sha256(user["pass"].encode()).hexdigest()[:10]

    def make_token(self, user: dict) -> str:
        exp = int(time.time()) + SESSION_TTL
        payload = f"{user['id']}|{exp}|{self._pwver(user)}".encode()
        sig = hmac.new(self.secret.encode(), payload, hashlib.sha256).digest()
        return _b64e(payload) + "." + _b64e(sig)

    def user_from_token(self, token: str | None) -> dict | None:
        if not token or "." not in token:
            return None
        try:
            p_b64, s_b64 = token.split(".", 1)
            payload = _b64d(p_b64)
            sig = _b64d(s_b64)
        except Exception:
            return None
        expect = hmac.new(self.secret.encode(), payload, hashlib.sha256).digest()
        if not hmac.compare_digest(sig, expect):
            return None
        try:
            uid, exp, pwver = payload.decode().split("|")
        except ValueError:
            return None
        if int(exp) < time.time():
            return None
        u = self.users.get(uid)
        if not u or u.get("blocked") or self._pwver(u) != pwver:
            return None
        return u

    # ------------------------------------------------------------ квоты
    def usage_bytes(self, user: dict) -> int:
        lib = Library(self.library_root(user))
        st = lib.stats()
        return int(st.get("articles_bytes", 0)) + int(st.get("supp_bytes", 0))

    def quota_bytes(self, user: dict) -> int | None:
        mb = int(user.get("quota_mb", self.default_quota_mb))
        return None if mb <= 0 else mb * 1024 * 1024

    def public_user(self, user: dict) -> dict:
        used = self.usage_bytes(user)
        qb = self.quota_bytes(user)
        return {"id": user["id"], "email": user["email"], "name": user.get("name", ""),
                "role": user["role"], "blocked": bool(user.get("blocked")),
                "quota_mb": int(user.get("quota_mb", 0)), "used_bytes": used,
                "quota_bytes": qb, "created": user.get("created", 0)}

    # ------------------------------------------------------------ per-user WebApp
    def web_for(self, user: dict) -> WebApp:
        uid = user["id"]
        w = self._webapps.get(uid)
        if w is None:
            d = self.user_dir(uid)
            w = WebApp(config_path=d / "litagent.toml", cwd=d, base_config_path=self.config_path)
            w.jobs = self.jobs                    # общий менеджер задач на сервер
            w.account_user = user                 # для квоты в runner/эндпоинтах
            w.account_manager = self
            self._webapps[uid] = w
        return w

    # ------------------------------------------------------------ админ-операции
    def require_admin(self, user: dict | None) -> dict:
        if not user or user.get("role") != "admin":
            raise ApiError(403, "Только для администратора.")
        return user

    def list_users(self) -> list[dict]:
        return [self.public_user(u) for u in sorted(self.users.values(), key=lambda x: x.get("created", 0))]

    def get(self, uid: str) -> dict:
        u = self.users.get(uid)
        if not u:
            raise ApiError(404, f"Нет пользователя {uid}.")
        return u

    def set_quota(self, uid: str, quota_mb: int) -> dict:
        u = self.get(uid)
        with self.lock:
            u["quota_mb"] = max(0, int(quota_mb))
            self._save()
        return self.public_user(u)

    def set_blocked(self, uid: str, blocked: bool) -> dict:
        u = self.get(uid)
        if u["role"] == "admin" and blocked:
            raise ApiError(400, "Нельзя заблокировать администратора.")
        with self.lock:
            u["blocked"] = bool(blocked)
            self._save()
        return self.public_user(u)

    def reset_password(self, uid: str) -> str:
        u = self.get(uid)
        temp = secrets.token_urlsafe(9)
        with self.lock:
            s, p = _hash_password(temp)
            u["salt"], u["pass"] = s, p
            self._save()
        return temp

    def delete_user(self, uid: str) -> dict:
        u = self.get(uid)
        if u["role"] == "admin":
            raise ApiError(400, "Нельзя удалить администратора.")
        with self.lock:
            self.users.pop(uid, None)
            self._save()
            self._webapps.pop(uid, None)
        d = self.user_dir(uid)
        if d.exists():
            shutil.rmtree(d, ignore_errors=True)
        return {"removed": uid}
