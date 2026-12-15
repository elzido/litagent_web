"""Офлайн-тесты режима аккаунтов: регистрация/сессии/квоты/изоляция/задачи/админ.

Логика проверяется прямыми вызовами AccountManager/WebApp; HTTP-уровень — малыми
JSON-ответами (register/login/me/401), которые проходят в любой среде.
"""
import json
import os
import sys
import tempfile
import threading
import time
import unittest
import urllib.error
import urllib.request
from pathlib import Path
from unittest import mock

import uvicorn

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from server import ApiError, WebApp, create_app                       # noqa: E402
from server.accounts import AccountManager, COOKIE                    # noqa: E402
from server.jobs import Job, JobManager                               # noqa: E402
from core.policy import Policy                                        # noqa: E402

ENV_KEYS = ("LITAGENT_COORD_DIR", "LITAGENT_MAX_JOBS", "LITAGENT_QUOTA_BYTES",
            "NCBI_API_KEY", "OPENALEX_API_KEY", "LITAGENT_EMAIL")


class AcctTmp(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.dir = Path(self.tmp.name)
        self._env = {k: os.environ.get(k) for k in ENV_KEYS}
        for k in ENV_KEYS:
            os.environ.pop(k, None)
        self.cfg = self.dir / "litagent.toml"
        self.cfg.write_text('email = "admin@e.org"\n[keys]\nncbi = "GLOBALKEY"\n[llm]\nmodel = "globalmodel"\n',
                            encoding="utf-8")
        self.am = AccountManager(self.dir, self.cfg, default_quota_mb=100,
                                 admin_email="admin@e.org", admin_password="adminpass123", max_jobs=2)

    def tearDown(self):
        for k, v in self._env.items():
            if v is None:
                os.environ.pop(k, None)
            else:
                os.environ[k] = v
        self.tmp.cleanup()

    def reg(self, email="u@e.org", pw="password123", name="U"):
        return self.am.register(email, pw, name, ip="1.2.3.4")


class TestAccountsLogic(AcctTmp):
    def test_admin_bootstrap_and_legacy_migration(self):
        admin = self.am.find_by_email("admin@e.org")
        self.assertIsNotNone(admin)
        self.assertEqual(admin["role"], "admin")
        self.assertEqual(admin["quota_mb"], 0)                    # админ без квоты
        # старая общая библиотека переехала админу
        self.assertTrue((self.am.user_dir(admin["id"]) / "library").exists())

    def test_legacy_library_moved(self):
        # создаём заново с существующей legacy-библиотекой
        d = Path(tempfile.mkdtemp())
        try:
            (d / "library" / "pdf").mkdir(parents=True)
            (d / "library" / "index.json").write_text('{"records":{},"aliases":{}}', encoding="utf-8")
            cfg = d / "litagent.toml"; cfg.write_text("", encoding="utf-8")
            am = AccountManager(d, cfg, admin_email="a@e.org", admin_password="adminpass123")
            admin = am.find_by_email("a@e.org")
            self.assertTrue((am.user_dir(admin["id"]) / "library" / "index.json").exists())
            self.assertFalse((d / "library").exists())            # перенесена, не скопирована
        finally:
            import shutil; shutil.rmtree(d, ignore_errors=True)

    def test_register_and_duplicate(self):
        u = self.reg()
        self.assertEqual(u["role"], "user")
        self.assertEqual(u["quota_mb"], 100)
        self.assertTrue((self.am.user_dir(u["id"]) / "library").exists())
        with self.assertRaises(ApiError) as cm:
            self.reg()
        self.assertEqual(cm.exception.code, 409)

    def test_register_validation(self):
        for email, pw in (("bad", "password123"), ("u@e.org", "short")):
            with self.assertRaises(ApiError) as cm:
                self.am.register(email, pw, ip="9.9.9.9")
            self.assertEqual(cm.exception.code, 400)

    def test_login_ok_and_wrong(self):
        self.reg()
        u = self.am.login("u@e.org", "password123", ip="1.1.1.1")
        self.assertEqual(u["email"], "u@e.org")
        with self.assertRaises(ApiError) as cm:
            self.am.login("u@e.org", "wrongpass999", ip="2.2.2.2")
        self.assertEqual(cm.exception.code, 401)
        with self.assertRaises(ApiError) as cm:
            self.am.login("nobody@e.org", "password123", ip="3.3.3.3")
        self.assertEqual(cm.exception.code, 401)

    def test_login_throttle(self):
        self.reg()
        for i in range(8):
            with self.assertRaises(ApiError):
                self.am.login("u@e.org", "bad", ip=f"5.5.5.{i}")   # ip-ключ тоже копится
        with self.assertRaises(ApiError) as cm:
            self.am.login("u@e.org", "password123", ip="5.5.5.99")
        self.assertEqual(cm.exception.code, 429)

    def test_blocked_cannot_login(self):
        u = self.reg()
        self.am.set_blocked(u["id"], True)
        with self.assertRaises(ApiError) as cm:
            self.am.login("u@e.org", "password123", ip="7.7.7.7")
        self.assertEqual(cm.exception.code, 401)

    def test_token_roundtrip_and_tamper(self):
        u = self.reg()
        tok = self.am.make_token(u)
        got = self.am.user_from_token(tok)
        self.assertEqual(got["id"], u["id"])
        self.assertIsNone(self.am.user_from_token(tok + "x"))
        self.assertIsNone(self.am.user_from_token("garbage"))
        self.assertIsNone(self.am.user_from_token(None))
        # чужая подпись
        other = AccountManager(Path(tempfile.mkdtemp()), self.cfg, admin_email="x@e.org", admin_password="adminpass123")
        self.assertIsNone(other.user_from_token(tok))

    def test_token_invalidated_by_password_change(self):
        u = self.reg()
        tok = self.am.make_token(u)
        self.am.change_password(u, "password123", "newpassword456")
        self.assertIsNone(self.am.user_from_token(tok))           # версия пароля сменилась
        self.assertIsNotNone(self.am.user_from_token(self.am.make_token(u)))

    def test_token_expired(self):
        u = self.reg()
        tok = self.am.make_token(u)                               # создан сейчас
        with mock.patch("server.accounts.time.time", return_value=time.time() + 40 * 24 * 3600):
            self.assertIsNone(self.am.user_from_token(tok))       # проверяем через 40 суток

    def test_change_password_wrong_old(self):
        u = self.reg()
        with self.assertRaises(ApiError) as cm:
            self.am.change_password(u, "wrong", "newpassword456")
        self.assertEqual(cm.exception.code, 400)


class TestQuota(AcctTmp):
    def _put_article(self, user, size=2048):
        lib = self.am.library_root(user)
        (lib / "pdf" / "pubmed").mkdir(parents=True, exist_ok=True)
        f = lib / "pdf" / "pubmed" / f"A_2020_T_{user['id'][:8]}.pdf"
        f.write_bytes(b"%PDF-1.4\n" + b"x" * size)
        st = __import__("core.store", fromlist=["Library"]).Library(lib)
        from core.models import Record
        st.register(Record(title="T", doi=f"10.1/{user['id'][:8]}", sources=["pubmed"],
                           file=str(f.relative_to(lib)), status="pdf"))
        st.save()

    def test_default_and_usage(self):
        u = self.reg()
        self.assertEqual(self.am.quota_bytes(u), 100 * 1024 * 1024)
        self.assertEqual(self.am.usage_bytes(u), 0)
        self._put_article(u, 4096)
        self.assertGreater(self.am.usage_bytes(u), 4096)

    def test_admin_unlimited(self):
        admin = self.am.find_by_email("admin@e.org")
        self.assertIsNone(self.am.quota_bytes(admin))

    def test_set_quota_and_zero_unlimited(self):
        u = self.reg()
        self.am.set_quota(u["id"], 5)
        self.assertEqual(self.am.quota_bytes(u), 5 * 1024 * 1024)
        self.am.set_quota(u["id"], 0)
        self.assertIsNone(self.am.quota_bytes(u))

    def test_webapp_quota_remaining_and_guard(self):
        u = self.reg()
        self.am.set_quota(u["id"], 1)                              # 1 МБ
        w = self.am.web_for(u)
        self.assertEqual(w.quota_remaining(), 1024 * 1024)
        self._put_article(u, 2 * 1024 * 1024)                      # превышаем
        self.assertEqual(w.quota_remaining(), 0)
        with self.assertRaises(ApiError) as cm:
            w._check_quota()
        self.assertEqual(cm.exception.code, 409)

    def test_downloader_returns_quota_status(self):
        from core.resolve import Downloader
        from core.sources import Ctx
        from core.http import PoliteClient
        from core.policy import Policy
        from core.store import Library
        from core.models import Record
        u = self.reg()
        lib = Library(self.am.library_root(u))
        pol = Policy()
        client = PoliteClient(pol, "litagent/1.0 (mailto:u@e.org)")
        rec = Record(title="X", doi="10.1/q", is_oa=True, pdf_urls=["https://example.org/x.pdf"])
        dl = Downloader(Ctx(client, "u@e.org", {}, "litagent", lambda m: None), lib, pol, quota_bytes=0)
        self.assertEqual(dl.fetch(rec), "quota")                  # остаток 0 — сеть не трогается
        dl.quota_bytes = None
        self.assertIsNone(dl._remaining())                        # без лимита


class TestIsolationAndConfig(AcctTmp):
    def test_per_user_dirs_and_webapps(self):
        a = self.reg("a@e.org"); b = self.reg("b@e.org")
        wa, wb = self.am.web_for(a), self.am.web_for(b)
        self.assertNotEqual(wa.cwd, wb.cwd)
        self.assertIs(wa.jobs, wb.jobs)                           # общий менеджер задач
        self.assertIs(wa.jobs, self.am.jobs)
        self.assertEqual(wa.account_user["id"], a["id"])
        # библиотека одного не видна другому
        (self.am.library_root(a) / "pdf").mkdir(parents=True, exist_ok=True)
        (self.am.library_root(a) / "pdf" / "x.pdf").write_bytes(b"%PDF-1.4\n" + b"y" * 600)
        self.assertEqual(wb.get_library()["stats"]["pdf"], 0)

    def test_config_inherits_global_keys_and_llm(self):
        u = self.reg()
        w = self.am.web_for(u)
        cfg = w.cfg()
        self.assertEqual(cfg["keys"]["ncbi"], "GLOBALKEY")        # глобальный ключ
        self.assertEqual(cfg["llm"]["model"], "globalmodel")
        self.assertEqual(cfg["email"], "u@e.org")                 # личный email из регистрации? cfg.email — из файла/дефолта

    def test_user_cannot_override_global_sections(self):
        u = self.reg()
        w = self.am.web_for(u)
        w.post_config({"email": "u@e.org", "sources": ["pubmed"], "limit_per_source": 7,
                       "keys": {"ncbi": "HACK"}, "llm": {"model": "HACK"}})
        text = (self.am.user_dir(u["id"]) / "litagent.toml").read_text(encoding="utf-8")
        self.assertNotIn("HACK", text)
        self.assertNotIn("[keys]", text)
        self.assertNotIn("[llm]", text)
        self.assertEqual(w.cfg()["keys"]["ncbi"], "GLOBALKEY")    # глобальный не тронут
        self.assertEqual(w.cfg()["limit_per_source"], 7)

    def test_get_config_masks_keys(self):
        u = self.reg()
        got = self.am.web_for(u).get_config()
        self.assertEqual(got["cfg"]["keys"]["ncbi"], "")
        self.assertIn("keys", got["global_sections"])

    def test_admin_config_email_follows_account(self):
        am = AccountManager(self.dir, self.cfg, admin_email="master@e.org", admin_password="adminpass123")
        admin = am.find_by_email("master@e.org")
        w = am.web_for(admin)
        got = w.get_config()
        self.assertEqual(got["cfg"]["email"], "master@e.org")      # редактор показывает почту аккаунта
        r = w.post_config({"sources": ["pubmed"], "llm": {"profiles": [], "active": ""}})
        self.assertEqual(r["cfg"]["email"], "master@e.org")
        self.assertIn('email = "master@e.org"', self.cfg.read_text(encoding="utf-8"))  # файл синхронизирован
        # обычное сохранение профиля нейросети больше не "спорит" с почтой аккаунта
        r2 = w.post_config({"sources": ["pubmed"],
                            "llm": {"profiles": [{"name": "my-openai", "provider": "openai",
                                                   "base_url": "http://gpu:8000/v1", "model": "my-model",
                                                   "api_key": "k"}], "active": "my-openai"}})
        self.assertEqual(r2["cfg"]["llm"]["active"], "my-openai")
        self.assertEqual(r2["cfg"]["email"], "master@e.org")

    def test_runner_uses_global_config_in_accounts_mode(self):
        # в режиме аккаунтов runner получает ГЛОБАЛЬНЫЙ конфиг (там keys/llm), а не пустой личный файл
        from server.state import WebApp
        glob_cfg = self.dir / "global.toml"
        glob_cfg.write_text('email = "g@e.org"\nout = "library"\nsources = ["pubmed"]\n[keys]\nncbi = "GLOBALKEY"\n[llm]\nprovider = "openai"\nbase_url = "http://gpu:8000/v1"\nmodel = "m"\nprofiles = []\nactive = ""\n',
                            encoding="utf-8")
        am = AccountManager(self.dir, glob_cfg, admin_email="master@e.org", admin_password="adminpass123")
        admin = am.find_by_email("master@e.org")
        w = am.web_for(admin)
        self.assertEqual(w._runner_config_path(), glob_cfg)
        argv_check = ["check"] + w._runner_config_args()
        self.assertEqual(w._runner_config_args(), ["--config", str(glob_cfg)])
        # поиск: argv содержит глобальный конфиг
        from server.state import build_search_argv
        argv, kind, title = build_search_argv({"mode": "manual", "topics": ["machine learning"]}, w.cfg(),
                                              w.known_sources(), Policy().forbidden_sources, w._runner_config_path())
        self.assertIn("--config", argv) and argv[argv.index("--config") + 1] == str(glob_cfg)
        self.assertEqual(w.cfg()["llm"]["provider"], "openai")      # в-process конфиг тоже глобальный
        self.assertEqual(argv_check, ["check", "--config", str(glob_cfg)])


class TestAdminOps(AcctTmp):
    def test_require_admin(self):
        u = self.reg()
        with self.assertRaises(ApiError) as cm:
            self.am.require_admin(u)
        self.assertEqual(cm.exception.code, 403)
        admin = self.am.find_by_email("admin@e.org")
        self.assertIs(self.am.require_admin(admin), admin)

    def test_list_and_reset_and_delete(self):
        u = self.reg()
        ids = [x["id"] for x in self.am.list_users()]
        self.assertIn(u["id"], ids)
        temp = self.am.reset_password(u["id"])
        self.assertGreaterEqual(len(temp), 8)
        self.assertIsNotNone(self.am.login("u@e.org", temp, ip="8.8.8.8"))
        self.am.delete_user(u["id"])
        self.assertFalse((self.am.user_dir(u["id"])).exists())
        with self.assertRaises(ApiError):
            self.am.delete_user(u["id"])

    def test_cannot_block_or_delete_admin(self):
        admin = self.am.find_by_email("admin@e.org")
        with self.assertRaises(ApiError):
            self.am.set_blocked(admin["id"], True)
        with self.assertRaises(ApiError):
            self.am.delete_user(admin["id"])


class TestJobsOwnership(AcctTmp):
    def setUp(self):
        super().setUp()
        self.jm = self.am.jobs
        self._run = self.jm._run
        self.jm._run = lambda job: None                          # не запускаем процесс; задача остаётся running

    def tearDown(self):
        self.jm._run = self._run
        super().tearDown()

    def test_one_per_user(self):
        self.jm.start("manual", ["x"], "t1", user_id="u1")
        with self.assertRaises(ApiError) as cm:
            self.jm.start("manual", ["x"], "t2", user_id="u1")
        self.assertEqual(cm.exception.code, 409)
        self.jm.start("manual", ["x"], "t3", user_id="u2")        # другой пользователь — можно

    def test_global_cap(self):
        self.jm.start("manual", ["x"], "t1", user_id="u1")
        self.jm.start("manual", ["x"], "t2", user_id="u2")
        with self.assertRaises(ApiError) as cm:
            self.jm.start("manual", ["x"], "t3", user_id="u3")    # max_jobs=2
        self.assertEqual(cm.exception.code, 409)

    def test_ownership_filter(self):
        j1 = self.jm.start("manual", ["x"], "t1", user_id="u1")
        self.jm.start("manual", ["x"], "t2", user_id="u2")
        self.assertEqual([j.id for j in self.jm.list_jobs("u1")], [j1.id])
        with self.assertRaises(ApiError) as cm:
            self.jm.get(j1.id, user_id="u2")                     # чужую задачу не видно
        self.assertEqual(cm.exception.code, 404)
        self.assertEqual(self.jm.get(j1.id, user_id="u1").id, j1.id)

    def test_legacy_single_job(self):
        jm = JobManager(self.dir, max_jobs=1)
        jm._run = lambda job: None
        jm.start("manual", ["x"], "t1")
        with self.assertRaises(ApiError) as cm:
            jm.start("manual", ["x"], "t2")
        self.assertEqual(cm.exception.code, 409)


class TestAccountsHttp(AcctTmp):
    """Малые JSON-ответы по настоящему HTTP (проходят в любой среде)."""

    def setUp(self):
        super().setUp()
        self.server = uvicorn.Server(uvicorn.Config(create_app(accounts=self.am), host="127.0.0.1", port=0,
                                                    log_level="warning", access_log=False, ws="none"))
        self.thread = threading.Thread(target=self.server.run, daemon=True)
        self.thread.start()
        t0 = time.monotonic()
        while not self.server.started and time.monotonic() - t0 < 10:
            time.sleep(0.02)
        self.port = self.server.servers[0].sockets[0].getsockname()[1]
        t0 = time.monotonic()
        while time.monotonic() - t0 < 10:
            try:
                with urllib.request.urlopen(self.url("/health"), timeout=2) as r:
                    if r.status == 200:
                        break
            except Exception:
                time.sleep(0.05)

    def tearDown(self):
        self.server.should_exit = True
        self.thread.join(timeout=5)
        super().tearDown()

    def url(self, p):
        return f"http://127.0.0.1:{self.port}{p}"

    def req(self, path, data=None, method=None, cookie=None, read_body=True):
        body = json.dumps(data).encode() if data is not None else None
        r = urllib.request.Request(self.url(path), data=body, method=method or ("POST" if body else "GET"),
                                   headers={"Content-Type": "application/json", **({"Cookie": cookie} if cookie else {})})
        try:
            with urllib.request.urlopen(r, timeout=10) as resp:
                return resp.status, (json.loads(resp.read()) if read_body else None), resp.headers.get("Set-Cookie")
        except urllib.error.HTTPError as e:
            return e.code, (json.loads(e.read()) if read_body else None), e.headers.get("Set-Cookie")

    def test_register_login_me_logout_flow(self):
        st, body, cookie = self.req("/api/auth/register", {"email": "h@e.org", "password": "password123"})
        self.assertEqual(st, 200)
        self.assertEqual(body["user"]["email"], "h@e.org")
        self.assertIn(COOKIE, cookie)
        sess = cookie.split(";")[0]
        st, me, _ = self.req("/api/auth/me", cookie=sess)
        self.assertEqual(st, 200)
        self.assertTrue(me["accounts"])
        self.assertEqual(me["user"]["email"], "h@e.org")
        # защищённый роут без cookie -> 401
        st, _, _ = self.req("/api/library")
        self.assertEqual(st, 401)
        # с cookie -> 200
        st, lib, _ = self.req("/api/library", cookie=sess)
        self.assertEqual(st, 200)
        self.assertIn("records", lib)
        # logout
        st, _, _ = self.req("/api/auth/logout", data={}, cookie=sess)
        self.assertEqual(st, 200)

    def test_public_modules_no_auth(self):
        st, _, _ = self.req("/api/modules", read_body=False)      # тело большое — проверяем только статус (не 401)
        self.assertEqual(st, 200)

    def test_admin_endpoint_forbidden_for_user(self):
        st, body, cookie = self.req("/api/auth/register", {"email": "h2@e.org", "password": "password123"})
        sess = cookie.split(";")[0]
        st, _, _ = self.req("/api/admin/users", cookie=sess)
        self.assertEqual(st, 403)

    def test_admin_can_list_users(self):
        st, body, cookie = self.req("/api/auth/login", {"email": "admin@e.org", "password": "adminpass123"})
        self.assertEqual(st, 200)
        sess = cookie.split(";")[0]
        st, users, _ = self.req("/api/admin/users", cookie=sess)
        self.assertEqual(st, 200)
        self.assertTrue(any(u["role"] == "admin" for u in users["users"]))

    def test_health_public(self):
        st, body, _ = self.req("/health")
        self.assertEqual(st, 200)
        self.assertEqual(body, {"status": "ok"})


if __name__ == "__main__":
    unittest.main()
