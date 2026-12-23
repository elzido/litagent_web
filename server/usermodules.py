"""Пользовательские модули: конструктор (форма → редактируемый код с версиями) и магазин
с премодерацией админом. Чужой код исполняется во фронте в sandbox-iframe с мостом данных."""
from __future__ import annotations

import json
import os
import re
import time

from .jobs import ApiError

MID_RE = re.compile(r"^u_[a-z0-9]{6,24}$")
VERSIONS_MAX = 10
SHOP_ITEMS_MAX = 500


class UserModulesDomain:
    """Миксин WebApp: мои модули, публикация, магазин, установка."""

    # ---------- хранилища ----------
    def shared_root(self):
        """Общий каталог данных (магазин): в режиме аккаунтов — над users/<id>."""
        p = self.cwd
        return p.parent.parent if p.parent.name == "users" else p

    def _my_dir(self, mid: str):
        return self.cwd / "my_modules" / mid

    def _shop_file(self):
        return self.shared_root() / "shop.json"

    def _load_shop(self) -> list:
        try:
            d = json.loads(self._shop_file().read_text(encoding="utf-8"))
            return d if isinstance(d, list) else []
        except (OSError, ValueError):
            return []

    def _save_shop(self, items: list) -> None:
        f = self._shop_file()
        f.parent.mkdir(parents=True, exist_ok=True)
        tmp = f.with_suffix(".tmp")
        tmp.write_text(json.dumps(items[-SHOP_ITEMS_MAX:], ensure_ascii=False, indent=1), encoding="utf-8")
        os.replace(tmp, f)

    def _read_my(self, mid: str) -> dict:
        if not MID_RE.match(mid or ""):
            raise ApiError(400, "Неверный идентификатор модуля.")
        d = self._my_dir(mid)
        try:
            manifest = json.loads((d / "manifest.json").read_text(encoding="utf-8"))
            meta = json.loads((d / "meta.json").read_text(encoding="utf-8"))
            html = (d / "index.html").read_text(encoding="utf-8")
        except (OSError, ValueError):
            raise ApiError(404, "Модуль не найден.") from None
        return {"id": mid, "manifest": manifest, "meta": meta, "html": html}

    def _write_my(self, mid: str, manifest: dict, html: str, meta: dict) -> None:
        d = self._my_dir(mid)
        d.mkdir(parents=True, exist_ok=True)
        (d / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=1), encoding="utf-8")
        (d / "index.html").write_text(html, encoding="utf-8")
        (d / "meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding="utf-8")

    # ---------- мои модули ----------
    def get_my_modules(self) -> dict:
        root = self.cwd / "my_modules"
        out = []
        if root.is_dir():
            for d in sorted(root.iterdir()):
                if not d.is_dir() or not MID_RE.match(d.name):
                    continue
                try:
                    m = json.loads((d / "manifest.json").read_text(encoding="utf-8"))
                    meta = json.loads((d / "meta.json").read_text(encoding="utf-8"))
                except (OSError, ValueError):
                    continue
                out.append({"id": d.name, "manifest": m, "version": meta.get("version", 1),
                            "author": meta.get("author", ""), "origin": meta.get("origin", "")})
        return {"modules": out}

    def get_my_module(self, mid: str) -> dict:
        return self._read_my(mid)

    def post_my_module(self, data: dict, author: str = "") -> dict:
        """Создание модуля конструктором: манифест + сгенерированный HTML."""
        from .module_template import build_module_html
        manifest = data.get("manifest") if isinstance(data.get("manifest"), dict) else {}
        title = str(manifest.get("title") or "").strip()[:120]
        if not title:
            raise ApiError(400, "У модуля должно быть название.")
        mid = "u_" + os.urandom(6).hex()
        manifest = {**manifest, "id": mid, "title": title}
        html = build_module_html(manifest, data.get("inputs") or [], str(data.get("code") or ""))
        meta = {"version": 1, "author": author, "origin": "", "created": int(time.time()),
                "versions": [{"v": 1, "ts": int(time.time()), "html": html, "manifest": manifest}]}
        self._write_my(mid, manifest, html, meta)
        return {"id": mid, "manifest": manifest, "meta": meta, "html": html}

    def post_my_module_save(self, mid: str, data: dict) -> dict:
        """Правка кода/манифеста: новая версия, история хранится (откат возможен)."""
        cur = self._read_my(mid)
        html = data.get("html") if isinstance(data.get("html"), str) else cur["html"]
        manifest = data.get("manifest") if isinstance(data.get("manifest"), dict) else cur["manifest"]
        manifest = {**manifest, "id": mid}
        if not str(manifest.get("title") or "").strip():
            raise ApiError(400, "У модуля должно быть название.")
        meta = cur["meta"]
        v = int(meta.get("version", 1)) + 1
        meta["version"] = v
        hist = meta.get("versions") or []
        hist.append({"v": v, "ts": int(time.time()), "html": html, "manifest": manifest})
        meta["versions"] = hist[-VERSIONS_MAX:]
        self._write_my(mid, manifest, html, meta)
        return {"id": mid, "manifest": manifest, "meta": meta, "html": html}

    def post_my_module_rollback(self, mid: str, data: dict) -> dict:
        cur = self._read_my(mid)
        v = data.get("version")
        snap = next((s for s in cur["meta"].get("versions") or [] if s.get("v") == v), None)
        if not snap:
            raise ApiError(404, "Нет такой версии.")
        return self.post_my_module_save(mid, {"html": snap["html"], "manifest": snap["manifest"]})

    def delete_my_module(self, mid: str) -> dict:
        import shutil
        d = self._my_dir(mid)
        if not d.is_dir():
            raise ApiError(404, "Модуль не найден.")
        shutil.rmtree(d)
        return {"ok": True}

    def get_my_module_page(self, mid: str) -> bytes:
        return self._read_my(mid)["html"].encode("utf-8")

    # ---------- магазин ----------
    def get_shop(self, uid: str = "", is_admin: bool = False) -> dict:
        items = self._load_shop()
        vis = [i for i in items if i.get("status") == "approved"
               or (uid and i.get("owner") == uid) or is_admin]
        return {"items": vis}

    def post_shop_publish(self, mid: str, uid: str, author: str = "") -> dict:
        cur = self._read_my(mid)
        items = self._load_shop()
        if any(i.get("owner") == uid and i.get("mid") == mid and i.get("status") == "pending" for i in items):
            raise ApiError(409, "Модуль уже на модерации.")
        m = cur["manifest"]
        item = {"id": "s_" + os.urandom(6).hex(), "mid": mid, "owner": uid, "author": author or cur["meta"].get("author", ""),
                "title": m.get("title", ""), "description": m.get("description", ""),
                "category": m.get("category", "other"), "version": cur["meta"].get("version", 1),
                "status": "pending", "ts": int(time.time()), "installs": 0,
                "html": cur["html"], "manifest": m}
        items.append(item)
        self._save_shop(items)
        return {"item": {k: v for k, v in item.items() if k not in ("html", "manifest")}}

    def post_shop_moderate(self, sid: str, data: dict) -> dict:
        act = data.get("action")
        if act not in ("approve", "reject"):
            raise ApiError(400, "action: approve|reject.")
        items = self._load_shop()
        it = next((i for i in items if i.get("id") == sid), None)
        if not it:
            raise ApiError(404, "Нет такой публикации.")
        it["status"] = "approved" if act == "approve" else "rejected"
        it["moderated"] = int(time.time())
        self._save_shop(items)
        return {"item": {k: v for k, v in it.items() if k not in ("html", "manifest")}}

    def post_shop_install(self, sid: str, uid: str, author: str = "") -> dict:
        items = self._load_shop()
        it = next((i for i in items if i.get("id") == sid), None)
        if not it or it.get("status") != "approved":
            raise ApiError(404, "Публикация не найдена или не одобрена.")
        mid = "u_" + os.urandom(6).hex()
        manifest = {**it["manifest"], "id": mid}
        meta = {"version": 1, "author": author, "origin": f'{it["author"]} · {it["title"]}',
                "created": int(time.time()),
                "versions": [{"v": 1, "ts": int(time.time()), "html": it["html"], "manifest": manifest}]}
        self._write_my(mid, manifest, it["html"], meta)
        it["installs"] = int(it.get("installs", 0)) + 1
        self._save_shop(items)
        return {"id": mid, "manifest": manifest}

    def post_shop_unpublish(self, sid: str, uid: str, is_admin: bool = False) -> dict:
        items = self._load_shop()
        it = next((i for i in items if i.get("id") == sid), None)
        if not it or (it.get("owner") != uid and not is_admin):
            raise ApiError(404, "Нет такой публикации.")
        items = [i for i in items if i.get("id") != sid]
        self._save_shop(items)
        return {"ok": True}

    def get_shop_page(self, sid: str, uid: str = "", is_admin: bool = False) -> bytes:
        items = self._load_shop()
        it = next((i for i in items if i.get("id") == sid), None)
        if not it or (it.get("status") != "approved" and it.get("owner") != uid and not is_admin):
            raise ApiError(404, "Публикация не найдена.")
        return it["html"].encode("utf-8")
