"""Состояние и логика веб-API: библиотека, запуски, пресеты, сайты, конфиг, доп. материалы."""
from __future__ import annotations

import copy
import csv
import json
import os
import re
import shlex
import shutil
import sys
import tomllib
from pathlib import Path

import modules
from core import presets
from core.config import DEFAULT_CFG, ENV_KEYS, load_config
from core.customsites import (DEFAULT_FILE as SITES_DEFAULT, CustomSource, Site, SiteRegistry,
                              guess_mapping, name_error)
from core.http import Blocked, HttpError, PoliteClient
from core.llm import GIGACHAT_SCOPES
from core.models import Record, norm_doi, parse_topic
from core.policy import Policy
from core.resolve import Downloader
from core.sources import DEFAULT_SOURCES, SOURCE_CLASSES, Ctx
from core.store import Library
from .config import _merge_file, dump_toml, validate_config
from .jobs import ApiError, JobManager

RUN_ID_RE = re.compile(r"^\d{8}-\d{6}$")
MAX_BODY = 2 * 1024 * 1024

from .argv import build_search_argv, web_search_params
from .areas import AreasDomain
from .chat import ChatDomain
from .config_web import ConfigDomain, _env_defaults, _user_cfg
from .graph import GraphDomain
from .groups import GroupsDomain
from .library import LibraryDomain
from .presets_sites import PresetsSitesDomain
from .runs import RunsDomain
from .usermodules import UserModulesDomain


class WebApp(AreasDomain, ChatDomain, GraphDomain, GroupsDomain, LibraryDomain, RunsDomain, PresetsSitesDomain, ConfigDomain, UserModulesDomain):
    """Состояние и логика веб-API: ядро (конфиг, задачи, квоты) + доменные миксины."""
    def __init__(self, config_path: str | Path | None = None, cwd: str | Path | None = None,
                 base_config_path: str | Path | None = None):
        self.cwd = Path(cwd).resolve() if cwd else Path.cwd()
        self.config_path = Path(config_path) if config_path else self.cwd / "litagent.toml"
        if not self.config_path.is_absolute():
            self.config_path = self.cwd / self.config_path
        # base_config_path: глобальный конфиг (ключи/LLM/web), поверх которого ложится личный конфиг пользователя
        self.base_config_path = Path(base_config_path) if base_config_path else None
        self.jobs = JobManager(self.cwd)
        self.account_user: dict | None = None        # заполняется AccountManager'ом в режиме аккаунтов
        self.account_manager = None

    # --- помощники
    def cfg(self) -> dict:
        if self.base_config_path is not None:
            cfg = _user_cfg(self.base_config_path, self.config_path)
            if self.account_user and not os.environ.get("LITAGENT_EMAIL"):
                cfg["email"] = self.account_user["email"]      # личный e-mail для вежливого User-Agent
            return cfg
        return load_config(str(self.config_path)) if self.config_path.exists() else _env_defaults()

    def known_sources(self) -> list[str]:
        reg = self._sites_registry()
        return list(SOURCE_CLASSES) + [n for n in reg.names() if n not in SOURCE_CLASSES]

    def library_root(self) -> Path:
        return (self.cwd / (self.cfg().get("out") or "library")).resolve()

    def _presets_file(self) -> Path:
        return self.cwd / (self.cfg().get("presets_file") or presets.DEFAULT_FILE)

    def _sites_registry(self) -> SiteRegistry:
        return SiteRegistry.load(self.cwd / (self.cfg().get("custom_sites") or SITES_DEFAULT))

    def job_running(self) -> bool:
        if self.account_user is not None:
            uid = self.account_user["id"]
            return any(j.state == "running" and j.user_id == uid for j in self.jobs.list_jobs(uid))
        return bool(self.jobs.current and self.jobs.current.state == "running")

    # --- помощники запуска задач (владелец + квота в режиме аккаунтов)
    def _uid(self) -> str | None:
        return self.account_user["id"] if self.account_user else None

    def _quota_total(self) -> int | None:
        if self.account_manager and self.account_user:
            return self.account_manager.quota_bytes(self.account_user)
        return None

    def _start(self, kind: str, argv: list[str], title: str, params: dict | None = None):
        email = self.account_user["email"] if self.account_user else None
        return self.jobs.start(kind, argv, title, params, user_id=self._uid(),
                               cwd=self.cwd, quota_bytes=self._quota_total(), email=email)

    def _runner_config_args(self) -> list[str]:
        """Аргументы конфига для runner'а. В режиме аккаунтов runner работает от глобального
        конфига (в личном файле нет keys/llm — их правит только админ), иначе от своего."""
        p = self._runner_config_path()
        return ["--config", str(p)] if p.exists() else []

    def _runner_config_path(self) -> Path:
        return self.base_config_path if self.base_config_path is not None else self.config_path

    # --- аккаунты / квота (режим LITAGENT_ACCOUNTS=on)
    @property
    def is_account_user(self) -> bool:
        return bool(self.account_user) and self.account_user.get("role") != "admin"

    def quota_remaining(self) -> int | None:
        """Сколько байт ещё можно скачать (None — без лимита)."""
        if not self.account_manager or not self.account_user:
            return None
        qb = self.account_manager.quota_bytes(self.account_user)
        if qb is None:
            return None
        return max(0, qb - self.account_manager.usage_bytes(self.account_user))

    def _check_quota(self) -> None:
        rem = self.quota_remaining()
        if rem is not None and rem <= 0:
            raise ApiError(409, "Квота хранилища исчерпана — удалите статьи или обратитесь к администратору.")

    # --- состояние и конфиг
    def get_state(self) -> dict:
        cfg = self.cfg()
        reg = self._sites_registry()
        pol = Policy()
        try:
            allp = presets.load(self._presets_file())
        except SystemExit:
            allp = {}
        lib = Library(self.library_root(), by_source=bool(cfg.get("folders_by_source", True)))
        return {
            "config_path": str(self.config_path), "config_exists": self.config_path.exists(),
            "email": cfg.get("email") or "", "out": str(self.library_root()),
            "llm": self._llm_info(cfg),
            "sources": {"builtin": DEFAULT_SOURCES,
                        "custom": [{"name": s.name, "title": s.title, "enabled": s.enabled, "host": s.host} for s in reg.sites],
                        "forbidden": pol.forbidden_sources, "selected": cfg.get("sources") or []},
            "presets": [{"name": n, "description": (e.get("description", "") if isinstance(e, dict) else "")}
                        for n, e in sorted(allp.items())],
            "library": lib.stats(), "web": cfg.get("web", {}),
            "job": self._user_job_summary(),
            "account": self.account_manager.public_user(self.account_user) if self.account_manager and self.account_user else None,
        }

    def _llm_client(self):
        """LLM-клиент из конфига (общий для графа и диалога поиска)."""
        from core.llm import LLM, gigachat_key
        cfg = self.cfg()
        c = cfg["llm"]
        if c["provider"] == "none":
            raise ApiError(409, "LLM не настроен — включите провайдера (openai/gigachat/ollama) в конфиге.")
        api_key = c.get("api_key") or None
        if c["provider"] == "gigachat":
            k = cfg.get("keys", {})
            if k.get("gigachat_client_id") and k.get("gigachat_client_secret"):
                api_key = gigachat_key(k["gigachat_client_id"], k["gigachat_client_secret"])
            else:
                api_key = k.get("gigachat") or api_key
        return LLM(c["provider"], c["base_url"] or None, c["model"] or None, api_key=api_key,
                   scope=c.get("scope") or "GIGACHAT_API_PERS", ca_bundle=c.get("ca_bundle") or None)

    def _llm_info(self, cfg: dict) -> dict:
        c = cfg.get("llm", {})
        info = {k: c.get(k) for k in ("provider", "model", "base_url")}
        act = c.get("active") or ""
        prof = next((p for p in c.get("profiles", []) if p.get("name") == act), None)
        if prof:
            info = {"provider": prof.get("provider"), "model": prof.get("model"), "base_url": prof.get("base_url")}
        info["active"] = act if prof else ""
        return info

    def _user_job_summary(self):
        if self.account_user is not None:
            run = [j for j in self.jobs.list_jobs(self._uid()) if j.state == "running"]
            return run[0].summary() if run else None
        return self.jobs.current.summary() if self.jobs.current else None

    # --- поиск и проверка
    def post_search(self, p: dict) -> dict:
        cfg = self.cfg()
        pol = Policy()
        argv, kind, title = build_search_argv(p, cfg, self.known_sources(), pol.forbidden_sources, self._runner_config_path())
        job = self._start(kind, [sys.executable, "-m", "server.runner", *argv], title, web_search_params(p, argv))
        return {"job": job.summary()}

    def post_check(self) -> dict:
        argv = ["check"] + self._runner_config_args()
        job = self._start("check", [sys.executable, "-m", "server.runner", *argv], "Проверка источников и LLM")
        return {"job": job.summary()}

    def get_jobs(self) -> dict:
        return {"jobs": [j.summary() for j in self.jobs.list_jobs(self._uid())]}

    def get_job(self, jid: str, since: int = 0) -> dict:
        return self.jobs.snapshot(self.jobs.get(jid, self._uid()), max(0, since))

    def post_cancel(self, jid: str) -> dict:
        return {"job": self.jobs.cancel(jid, self._uid()).summary()}

    # --- модули (каталог инструментов)
    def get_modules(self, lang: str = "ru") -> dict:
        out = {"modules": modules.list_modules(lang), "categories": modules.categories(lang)}
        if lang == "en":
            from .i18n import tr_fragment          # фичи-чипы карточек: остаточный RU → EN
            for m in out["modules"]:
                m["features"] = [tr_fragment(f) for f in m.get("features") or []]
        return out

    def get_module_page(self, module_id: str) -> bytes:
        try:
            return modules.module_page(module_id)
        except modules.api.ModuleError as e:
            raise ApiError(404, str(e)) from None
