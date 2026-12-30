"""FastAPI-приложение: маршруты и JSON-контракт прежнего веб-интерфейса, один в один.

Вся логика эндпоинтов — в server.state.WebApp; здесь только HTTP-слой: роуты, разбор
тела запроса, формат ошибок {"error": ...}, статика. В режиме аккаунтов
(LITAGENT_ACCOUNTS=on) добавляются авторизация по cookie, личные каталоги пользователей,
квоты хранилища и админ-панель; без аккаунтов поведение прежнее (один общий каталог).
Эндпоинты синхронные: FastAPI выполняет их в пуле потоков, событийный цикл не блокируется.
"""
from __future__ import annotations

import asyncio
import json
import traceback
from pathlib import Path
from urllib.parse import quote

from fastapi import Depends, FastAPI, Request
from fastapi.responses import JSONResponse, RedirectResponse, Response
from starlette.datastructures import MutableHeaders
from starlette.exceptions import HTTPException as StarletteHTTPException

from .jobs import ApiError
from .state import MAX_BODY, WebApp

WEBUI_HTML = Path(__file__).resolve().parent.parent / "static" / "index.html"
STATIC_DIR = Path(__file__).resolve().parent.parent / "static"
COOKIE = "litagent_session"
SESSION_TTL = 30 * 24 * 3600


class Utf8JsonResponse(JSONResponse):
    """JSON как у прежнего сервера: кириллица не экранируется, charset в Content-Type."""
    media_type = "application/json; charset=utf-8"

    def render(self, content) -> bytes:
        return json.dumps(content, ensure_ascii=False).encode("utf-8")


async def json_body(request: Request) -> dict:
    """Тело POST как раньше: пустое -> {}, не JSON -> 400, не объект -> 400, больше 2 МБ -> 413."""
    try:
        n = int(request.headers.get("content-length") or 0)
    except ValueError:
        n = 0
    if n > MAX_BODY:
        raise ApiError(413, "Слишком большой запрос.")
    raw = await request.body()
    if len(raw) > MAX_BODY:
        raise ApiError(413, "Слишком большой запрос.")
    if not raw:
        return {}
    try:
        data = json.loads(raw.decode("utf-8"))
    except (ValueError, UnicodeDecodeError):
        raise ApiError(400, "Тело запроса — не JSON.") from None
    if not isinstance(data, dict):
        raise ApiError(400, "Ожидается JSON-объект.")
    return data


def _is_public(path: str) -> bool:
    """Доступно без входа в режиме аккаунтов: статика, каталог модулей, сами модули, auth, HTML-оболочка."""
    if path.startswith("/api/"):
        return path in ("/api/modules", "/api/areas") or path.startswith("/api/auth/")
    if path.startswith("/files/"):
        return False
    return True


def _secure(request: Request) -> bool:
    return request.url.scheme == "https" or request.headers.get("x-forwarded-proto", "") == "https"


def _set_session(request: Request, resp: Response, token: str) -> None:
    resp.set_cookie(COOKIE, token, max_age=SESSION_TTL, httponly=True, samesite="lax",
                    secure=_secure(request), path="/")


class PrepareMiddleware:
    """Чистая ASGI-прослойка: резолв пользователя/личного WebApp + заголовок no-store.

    Не BaseHTTPMiddleware (тот в Starlette 1.x подвешивает ответы больше ~64 КБ).
    Состояние кладём в scope['state'] — его читает request.state в роутах.
    """

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            return await self.app(scope, receive, send)
        request = Request(scope, receive)
        am = scope["app"].state.accounts
        st = scope.setdefault("state", {})
        st["user"] = None
        st["web"] = scope["app"].state.web
        if am is not None:
            user = am.user_from_token(request.cookies.get(COOKIE))
            st["user"] = user
            if not _is_public(request.url.path):
                if user is None:
                    return await Utf8JsonResponse({"error": "Требуется вход."}, status_code=401)(scope, receive, send)
                st["web"] = am.web_for(user)

        async def send_wrapper(message):
            if message["type"] == "http.response.start":
                MutableHeaders(scope=message)["Cache-Control"] = "no-store"
                await send(message)
            elif message["type"] == "http.response.body":
                body = message.get("body", b"")
                more = message.get("more_body", False)
                # дробим крупные записи тела: некоторые среды (песочницы/прокси) не пропускают
                # одиночные большие TCP-записи; content-length при этом не меняется
                if len(body) > 4096:
                    for i in range(0, len(body), 4096):
                        last = i + 4096 >= len(body)
                        if i:
                            await asyncio.sleep(0.002)   # пейсинг: некоторые среды не принимают чанки подряд без паузы
                        await send({"type": "http.response.body", "body": body[i:i + 4096],
                                    "more_body": True if not last else more})
                else:
                    await send(message)
            else:
                await send(message)

        await self.app(scope, receive, send_wrapper)


def create_app(app: WebApp | None = None, accounts=None) -> FastAPI:
    """Приложение поверх готового WebApp (тесты подставляют свой cwd и конфиг).
    accounts: AccountManager | None — режим аккаунтов."""
    web = accounts.global_web if accounts is not None else (app if app is not None else WebApp())
    api = FastAPI(title="litagent", version="1.0",
                  description="Агент поиска и легального скачивания научных статей: веб-API.",
                  default_response_class=Utf8JsonResponse)
    api.state.web = web
    api.state.accounts = accounts

    # --- ошибки: тот же формат {"error": ...} и те же коды, что у прежнего сервера
    @api.exception_handler(ApiError)
    async def api_error(request: Request, exc: ApiError):
        detail = exc.message
        try:                                   # ошибки валидации конфига приходят JSON-строкой
            detail = json.loads(exc.message)
        except (ValueError, TypeError):
            pass
        return Utf8JsonResponse({"error": detail}, status_code=exc.code)

    @api.exception_handler(StarletteHTTPException)
    async def http_error(request: Request, exc: StarletteHTTPException):
        msg = {404: "Нет такого адреса.", 405: "Метод не поддерживается."}.get(exc.status_code, str(exc.detail))
        return Utf8JsonResponse({"error": msg}, status_code=exc.status_code)

    @api.exception_handler(Exception)
    async def unhandled_error(request: Request, exc: Exception):
        traceback.print_exc()                  # одна ошибка не должна ронять сервер
        return Utf8JsonResponse({"error": f"{type(exc).__name__}: {exc}"}, status_code=500)

    # --- единая ASGI-прослойка: авторизация (режим аккаунтов) + Cache-Control: no-store.
    # Чистый ASGI (не BaseHTTPMiddleware): последний в Starlette 1.x дедлочит большие тела.
    api.add_middleware(PrepareMiddleware)

    def W(request: Request) -> WebApp:
        return request.state.web

    def admin(request: Request):
        am = request.app.state.accounts
        if am is None:
            raise ApiError(404, "Нет такого адреса.")
        return am.require_admin(request.state.user)

    # --- статика: главная страница, файлы библиотеки, страницы модулей
    # Чистая ссылка «/» — английская версия; русская — под префиксом /ru.
    @api.get("/", include_in_schema=False)
    @api.get("/index.html", include_in_schema=False)
    def index():
        from .i18n import en_index
        return Response(en_index().encode("utf-8"), media_type="text/html; charset=utf-8")

    @api.get("/ru", include_in_schema=False)
    @api.get("/ru/", include_in_schema=False)
    def index_ru():
        return Response(WEBUI_HTML.read_bytes(), media_type="text/html; charset=utf-8")

    @api.get("/eng", include_in_schema=False)
    @api.get("/eng/", include_in_schema=False)
    @api.get("/en", include_in_schema=False)
    @api.get("/en/", include_in_schema=False)
    def index_en_alias():
        return RedirectResponse("/", status_code=302)

    @api.get("/lang.js", include_in_schema=False)
    def lang_js():
        return Response((STATIC_DIR / "lang.js").read_bytes(), media_type="application/javascript; charset=utf-8")

    @api.get("/lang-dict.js", include_in_schema=False)
    def lang_dict_js():
        return Response((STATIC_DIR / "lang-dict.js").read_bytes(), media_type="application/javascript; charset=utf-8")

    @api.get("/module-mobile.css", include_in_schema=False)
    def module_mobile_css():
        return Response((STATIC_DIR / "module-mobile.css").read_bytes(), media_type="text/css; charset=utf-8")

    @api.get("/static/{rel:path}", include_in_schema=False)
    def static_files(rel: str):
        """Ассеты фронта (css/js по секциям) — публичные, без входа."""
        p = (STATIC_DIR / rel).resolve()
        if not p.is_file() or STATIC_DIR.resolve() not in p.parents:
            raise ApiError(404, "Нет такого файла.")
        ctype = {".css": "text/css", ".js": "application/javascript", ".svg": "image/svg+xml",
                 ".png": "image/png", ".woff2": "font/woff2"}.get(p.suffix, "application/octet-stream")
        if ctype.startswith(("text/", "application/javascript")):
            ctype += "; charset=utf-8"
        return Response(p.read_bytes(), media_type=ctype)

    @api.get("/files/{rel:path}", include_in_schema=False)
    def files(rel: str, request: Request):
        ctype, data, name = W(request).get_file(rel)
        disp = f'inline; filename="{name}"' if name.isascii() else f"inline; filename*=UTF-8''{quote(name)}"
        return Response(data, media_type=ctype, headers={"Content-Disposition": disp})

    @api.get("/modules/{module_id}/embed", include_in_schema=False)
    @api.get("/modules/{module_id}/embed/", include_in_schema=False)
    @api.get("/ru/modules/{module_id}/embed", include_in_schema=False)
    @api.get("/ru/modules/{module_id}/embed/", include_in_schema=False)
    def module_page(module_id: str, request: Request):
        page = request.app.state.web.get_module_page(module_id)   # каталог модулей публичный
        # общая мобильная адаптация вёрстки модуля
        if b"</head>" in page:
            page = page.replace(b"</head>", b'<link rel="stylesheet" href="/module-mobile.css"></head>', 1)
        langq = request.query_params.get("lang")
        is_en = langq == "en" or (langq is None and not request.url.path.startswith("/ru"))
        if is_en:       # EN: серверный перевод разметки + переводчик runtime/экспорта
            from .i18n import en_module
            from modules import api as mapi
            page = en_module(module_id, page.decode("utf-8"),
                             (mapi.MODULES_DIR / module_id / "index.html").stat().st_mtime).encode("utf-8")
            # заголовок/описание модуля из манифеста — на EN (RU-строки в <title>/<h1>/<p>)
            try:
                info = mapi.get_module(module_id)
                if info.get("title_en") and info.get("title"):
                    page = page.replace(info["title"].encode(), info["title_en"].encode())
                if info.get("description_en") and info.get("description"):
                    page = page.replace(info["description"].encode(), info["description_en"].encode())
            except Exception:  # noqa: BLE001
                pass
            # в <head>: переводчик определяется ДО inline-скрипта модуля → превью сразу на EN
            page = page.replace(b"</head>", b'<script src="/lang-dict.js"></script><script src="/lang.js"></script>'
                                           b'<script src="/static/js/module-i18n.js"></script></head>', 1)
        return Response(page, media_type="text/html; charset=utf-8")

    # --- служебное
    @api.get("/health", include_in_schema=False)
    def health():
        """Проверка живости для балансировщиков и хостингов."""
        return {"status": "ok"}

    # --- аккаунты: регистрация / вход / сессия
    @api.post("/api/auth/register")
    def auth_register(request: Request, data: dict = Depends(json_body)):
        am = request.app.state.accounts
        if am is None:
            raise ApiError(404, "Нет такого адреса.")
        ip = request.client.host if request.client else ""
        user = am.register(data.get("email", ""), data.get("password", ""), data.get("name", ""), ip)
        resp = Utf8JsonResponse({"user": am.public_user(user)})
        _set_session(request, resp, am.make_token(user))
        return resp

    @api.post("/api/auth/login")
    def auth_login(request: Request, data: dict = Depends(json_body)):
        am = request.app.state.accounts
        if am is None:
            raise ApiError(404, "Нет такого адреса.")
        ip = request.client.host if request.client else ""
        user = am.login(data.get("email", ""), data.get("password", ""), ip)
        resp = Utf8JsonResponse({"user": am.public_user(user)})
        _set_session(request, resp, am.make_token(user))
        return resp

    @api.post("/api/auth/logout")
    def auth_logout(request: Request):
        resp = Utf8JsonResponse({"ok": True})
        resp.delete_cookie(COOKIE, path="/")
        return resp

    @api.get("/api/auth/me")
    def auth_me(request: Request):
        am = request.app.state.accounts
        if am is None:
            return {"accounts": False, "user": None}
        u = request.state.user
        return {"accounts": True, "user": am.public_user(u) if u else None,
                "default_quota_mb": am.default_quota_mb, "max_jobs": am.max_jobs}

    @api.post("/api/auth/password")
    def auth_password(request: Request, data: dict = Depends(json_body)):
        am = request.app.state.accounts
        if am is None or request.state.user is None:
            raise ApiError(401, "Требуется вход.")
        am.change_password(request.state.user, data.get("old", ""), data.get("new", ""))
        resp = Utf8JsonResponse({"ok": True})
        _set_session(request, resp, am.make_token(request.state.user))   # новая версия пароля в токене
        return resp

    # --- админ-панель
    @api.get("/api/admin/users")
    def admin_users(request: Request):
        am = request.app.state.accounts
        admin(request)
        return {"users": am.list_users()}

    @api.post("/api/admin/users/{uid}/quota")
    def admin_quota(uid: str, request: Request, data: dict = Depends(json_body)):
        am = request.app.state.accounts
        admin(request)
        return {"user": am.set_quota(uid, data.get("quota_mb", 0))}

    @api.post("/api/admin/users/{uid}/block")
    def admin_block(uid: str, request: Request, data: dict = Depends(json_body)):
        am = request.app.state.accounts
        admin(request)
        return {"user": am.set_blocked(uid, bool(data.get("blocked")))}

    @api.post("/api/admin/users/{uid}/reset_password")
    def admin_reset(uid: str, request: Request):
        am = request.app.state.accounts
        admin(request)
        return {"password": am.reset_password(uid)}

    @api.delete("/api/admin/users/{uid}")
    def admin_delete(uid: str, request: Request):
        am = request.app.state.accounts
        admin(request)
        return am.delete_user(uid)

    @api.get("/api/admin/config")
    def admin_config_get(request: Request):
        admin(request)
        return request.app.state.web.get_config()        # глобальный конфиг (ключи/LLM/web)

    @api.post("/api/admin/config")
    def admin_config_post(request: Request, data: dict = Depends(json_body)):
        admin(request)
        return request.app.state.web.post_config(data)

    # --- состояние и конфиг (личный кабинет пользователя)
    @api.get("/api/state")
    def state(request: Request):
        return W(request).get_state()

    @api.get("/api/config")
    def config_get(request: Request):
        return W(request).get_config()

    @api.post("/api/config")
    def config_post(request: Request, data: dict = Depends(json_body)):
        return W(request).post_config(data)

    # --- поиск и проверка (фоновые задачи)
    @api.post("/api/search")
    def search(request: Request, data: dict = Depends(json_body)):
        return W(request).post_search(data)

    @api.post("/api/check")
    def check(request: Request, data: dict = Depends(json_body)):
        return W(request).post_check()

    @api.get("/api/jobs")
    def jobs(request: Request):
        d = W(request).get_jobs()
        if request.query_params.get("lang") == "en":
            from .i18n import tr_fragment
            for j in d.get("jobs", []):
                j["title"] = tr_fragment(j.get("title") or "")
        return d

    @api.get("/api/jobs/{jid}")
    def job(jid: str, request: Request, since: str = "0"):
        try:
            n = int(since)
        except ValueError:
            n = 0
        snap = W(request).get_job(jid, n)
        if request.query_params.get("lang") == "en":
            from .i18n import tr_fragment
            snap["lines"] = [tr_fragment(l) for l in snap.get("lines", [])]
            if snap.get("title"):
                snap["title"] = tr_fragment(snap["title"])
        return snap

    @api.post("/api/jobs/{jid}/cancel")
    def cancel(jid: str, request: Request, data: dict = Depends(json_body)):
        return W(request).post_cancel(jid)

    # --- библиотека
    @api.get("/api/library")
    def library(request: Request, sort: str = "year"):
        return W(request).get_library(sort)

    @api.post("/api/library/tags")
    def tags(request: Request, data: dict = Depends(json_body)):
        return W(request).post_tags(data)

    @api.post("/api/library/tags/auto")
    def tags_auto(request: Request, data: dict = Depends(json_body)):
        return W(request).post_tags_auto(data)

    @api.post("/api/library/delete")
    def library_delete(request: Request, data: dict = Depends(json_body)):
        return W(request).post_library_delete(data)

    # --- граф статей
    @api.get("/api/library/graph")
    def graph_get(request: Request):
        return W(request).get_graph()

    @api.post("/api/library/graph/link")
    def graph_link(request: Request, data: dict = Depends(json_body)):
        return W(request).post_graph_link(data)

    @api.delete("/api/library/graph/link")
    def graph_unlink(request: Request, data: dict = Depends(json_body)):
        return W(request).delete_graph_link(data)

    @api.post("/api/library/graph/suggest")
    def graph_suggest(request: Request, data: dict = Depends(json_body)):
        return W(request).post_graph_suggest()

    @api.post("/api/library/graph/topics")
    def graph_topics(request: Request, data: dict = Depends(json_body)):
        return W(request).post_graph_topics(data)

    @api.post("/api/library/graph/topics/suggest")
    def graph_topics_suggest(request: Request, data: dict = Depends(json_body)):
        return W(request).post_graph_topics_suggest()

    # --- диалог поиска
    @api.get("/api/chat")
    def chat_get(request: Request):
        return W(request).get_chat()

    @api.post("/api/chat/message")
    def chat_message(request: Request, data: dict = Depends(json_body)):
        return W(request).post_chat_message(data)

    @api.post("/api/chat/append")
    def chat_append(request: Request, data: dict = Depends(json_body)):
        return W(request).post_chat_append(data)

    @api.post("/api/chat/finish")
    def chat_finish(request: Request, data: dict = Depends(json_body)):
        return W(request).post_chat_finish(data)

    @api.post("/api/chat/clear")
    def chat_clear(request: Request, data: dict = Depends(json_body)):
        return W(request).post_chat_clear()

    @api.post("/api/chat/new")
    def chat_new(request: Request, data: dict = Depends(json_body)):
        return W(request).post_chat_new()

    @api.post("/api/chat/switch")
    def chat_switch(request: Request, data: dict = Depends(json_body)):
        return W(request).post_chat_switch(data)

    @api.post("/api/chat/delete")
    def chat_delete(request: Request, data: dict = Depends(json_body)):
        return W(request).post_chat_delete(data)

    # --- пользовательские модули: конструктор и магазин
    def _who(request: Request):
        u = getattr(request.state, "user", None)
        return (u or {}).get("id", ""), (u or {}).get("email", ""), (u or {}).get("role") == "admin"

    @api.get("/api/my/modules")
    def my_modules(request: Request):
        return W(request).get_my_modules()

    @api.post("/api/my/modules")
    def my_module_create(request: Request, data: dict = Depends(json_body)):
        uid, email, _ = _who(request)
        return W(request).post_my_module(data, author=email)

    @api.get("/api/my/modules/{mid}")
    def my_module_get(request: Request, mid: str):
        return W(request).get_my_module(mid)

    @api.post("/api/my/modules/{mid}")
    def my_module_save(request: Request, mid: str, data: dict = Depends(json_body)):
        return W(request).post_my_module_save(mid, data)

    @api.post("/api/my/modules/{mid}/rollback")
    def my_module_rollback(request: Request, mid: str, data: dict = Depends(json_body)):
        return W(request).post_my_module_rollback(mid, data)

    @api.delete("/api/my/modules/{mid}")
    def my_module_delete(request: Request, mid: str):
        return W(request).delete_my_module(mid)

    @api.get("/api/my/modules/{mid}/page", include_in_schema=False)
    def my_module_page(request: Request, mid: str):
        return Response(W(request).get_my_module_page(mid), media_type="text/html; charset=utf-8")

    @api.get("/api/shop")
    def shop_get(request: Request):
        uid, _, is_admin = _who(request)
        return W(request).get_shop(uid, is_admin)

    @api.post("/api/shop/publish/{mid}")
    def shop_publish(request: Request, mid: str):
        uid, email, _ = _who(request)
        r = W(request).post_shop_publish(mid, uid, author=email)
        if request.app.state.accounts is None:      # без аккаунтов модерации нет — публикуем сразу
            W(request).post_shop_moderate(r["item"]["id"], {"action": "approve"})
            r["item"]["status"] = "approved"
        return r

    @api.post("/api/shop/{sid}/moderate")
    def shop_moderate(request: Request, sid: str, data: dict = Depends(json_body), admin=Depends(admin)):
        return W(request).post_shop_moderate(sid, data)

    @api.post("/api/shop/{sid}/install")
    def shop_install(request: Request, sid: str):
        uid, email, _ = _who(request)
        return W(request).post_shop_install(sid, uid, author=email)

    @api.delete("/api/shop/{sid}")
    def shop_unpublish(request: Request, sid: str):
        uid, _, is_admin = _who(request)
        return W(request).post_shop_unpublish(sid, uid, is_admin)

    @api.get("/api/shop/{sid}/page", include_in_schema=False)
    def shop_page(request: Request, sid: str):
        uid, _, is_admin = _who(request)
        return Response(W(request).get_shop_page(sid, uid, is_admin), media_type="text/html; charset=utf-8")

    # --- области систематических обзоров
    @api.get("/api/areas")
    def areas_get(request: Request):
        return W(request).get_areas("en" if request.query_params.get("lang") == "en" else "ru")

    @api.post("/api/areas/{area}/add")
    def area_add(request: Request, area: str, data: dict = Depends(json_body)):
        return W(request).post_area_add(area, data)

    @api.post("/api/areas/{area}/remove")
    def area_remove(request: Request, area: str, data: dict = Depends(json_body)):
        return W(request).post_area_remove(area, data)

    @api.post("/api/library/citations")
    def citations(request: Request, data: dict = Depends(json_body)):
        return W(request).post_citations(data)

    @api.post("/api/library/supplements/fetch")
    def supp_fetch(request: Request, data: dict = Depends(json_body)):
        return W(request).post_supp_fetch(data)

    @api.post("/api/library/supplements/check")
    def supp_check(request: Request, data: dict = Depends(json_body)):
        return W(request).post_supp_check(data)

    @api.post("/api/library/supplements/scan")
    def supp_scan(request: Request, data: dict = Depends(json_body)):
        return W(request).post_supp_scan(data)

    @api.post("/api/library/supplements/url")
    def supp_url(request: Request, data: dict = Depends(json_body)):
        return W(request).post_supp_url(data)

    @api.post("/api/library/supplements/delete")
    def supp_delete(request: Request, data: dict = Depends(json_body)):
        return W(request).post_supp_delete(data)

    @api.post("/api/cache/clear")
    def cache_clear(request: Request, data: dict = Depends(json_body)):
        return W(request).post_cache_clear()

    # --- запуски
    @api.get("/api/runs")
    def runs(request: Request):
        return W(request).get_runs()

    @api.post("/api/runs/delete")
    def runs_delete(request: Request, data: dict = Depends(json_body)):
        return W(request).post_runs_delete(data)

    @api.get("/api/runs/{run_id:path}")
    def run_detail(run_id: str, request: Request):
        return W(request).get_run(run_id)

    @api.post("/api/runs/{run_id}/download")
    def run_download(run_id: str, request: Request, data: dict = Depends(json_body)):
        return W(request).post_run_download(run_id, data)

    # --- модули (каталог инструментов, публичный)
    @api.get("/api/modules")
    def modules_get(request: Request):
        return request.app.state.web.get_modules("en" if request.query_params.get("lang") == "en" else "ru")

    # --- пресеты
    @api.get("/api/presets")
    def presets_get(request: Request):
        return W(request).get_presets()

    @api.post("/api/presets")
    def preset_post(request: Request, data: dict = Depends(json_body)):
        return W(request).post_preset(data)

    @api.delete("/api/presets/{name}")
    def preset_delete(name: str, request: Request):
        return W(request).delete_preset(name)

    # --- свои сайты (probe/test объявлены раньше {name}, иначе роут их перехватит)
    @api.get("/api/sites")
    def sites_get(request: Request):
        return W(request).get_sites()

    @api.post("/api/sites")
    def site_create(request: Request, data: dict = Depends(json_body)):
        return W(request).post_site_create(data)

    @api.post("/api/sites/probe")
    def site_probe(request: Request, data: dict = Depends(json_body)):
        return W(request).post_site_probe(data)

    @api.post("/api/sites/test")
    def site_test(request: Request, data: dict = Depends(json_body)):
        return W(request).post_site_test(data)

    @api.post("/api/sites/{name}")
    def site_post(name: str, request: Request, data: dict = Depends(json_body)):
        return W(request).post_site(name, data)

    @api.delete("/api/sites/{name}")
    def site_delete(name: str, request: Request):
        return W(request).delete_site(name)

    # --- группы статей: состав, журнал, применение модулей, ИИ
    @api.get("/api/groups")
    def groups_get(request: Request):
        return W(request).get_groups()

    @api.post("/api/groups")
    def group_create(request: Request, data: dict = Depends(json_body)):
        return W(request).post_group(data)

    @api.get("/api/groups/{gid}")
    def group_get(gid: str, request: Request):
        return W(request).get_group(gid)

    @api.post("/api/groups/{gid}/members")
    def group_members(gid: str, request: Request, data: dict = Depends(json_body)):
        return W(request).post_group_members(gid, data)

    @api.post("/api/groups/{gid}/apply")
    def group_apply(gid: str, request: Request, data: dict = Depends(json_body)):
        return W(request).post_group_apply(gid, data)

    @api.delete("/api/groups/{gid}")
    def group_delete(gid: str, request: Request):
        return W(request).delete_group(gid)

    @api.get("/api/groups/{gid}/journal")
    def group_journal(gid: str, request: Request):
        j = W(request).group_journal(gid)
        return Response(json.dumps(j, ensure_ascii=False, indent=1).encode("utf-8"),
                        media_type="application/json; charset=utf-8",
                        headers={"Content-Disposition": f'attachment; filename="group-{gid}.json"'})

    @api.post("/api/groups/{gid}/ai/screen")
    def group_ai_screen(gid: str, request: Request):
        return W(request).post_group_ai_screen(gid)

    @api.post("/api/groups/{gid}/ai/topics")
    def group_ai_topics(gid: str, request: Request):
        return W(request).post_group_ai_topics(gid)

    @api.post("/api/groups/{gid}/ai/summary")
    def group_ai_summary(gid: str, request: Request):
        return W(request).post_group_ai_summary(gid)

    # SPA-оболочка для всех путей страниц (роутинг на клиенте, без #): /, /ru, /library, /modules/<id>, …
    @api.get("/{full_path:path}", include_in_schema=False)
    def spa(full_path: str, request: Request):
        p = request.url.path
        if p.startswith("/api/") or p.startswith("/files/"):
            raise ApiError(404, "Нет такого адреса.")
        from .i18n import en_index
        if p.startswith("/ru"):
            return Response(WEBUI_HTML.read_bytes(), media_type="text/html; charset=utf-8")
        return Response(en_index().encode("utf-8"), media_type="text/html; charset=utf-8")

    return api
