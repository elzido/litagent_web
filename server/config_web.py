"""конфиг через веб: чтение и сохранение с валидацией."""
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

def _env_defaults() -> dict:
    cfg = copy.deepcopy(DEFAULT_CFG)
    if os.environ.get("LITAGENT_EMAIL"):
        cfg["email"] = os.environ["LITAGENT_EMAIL"]
    for k, env in ENV_KEYS.items():
        if os.environ.get(env):
            cfg["keys"][k] = os.environ[env]
    return cfg


# секции, которые в режиме аккаунтов правит только админ (глобальный конфиг)
GLOBAL_SECTIONS = ("keys", "llm", "web")



def _user_cfg(base_path: Path, user_path: Path) -> dict:
    """Эффективный конфиг пользователя: глобальный (ключи/LLM/web) + личный файл поверх.
    Личный файл не может переопределить keys/llm/web — они берутся из глобального."""
    cfg = load_config(str(base_path)) if base_path.exists() else _env_defaults()
    if user_path.exists():
        try:
            data = tomllib.loads(user_path.read_text(encoding="utf-8"))
        except (ValueError, OSError):
            data = {}
        for k, v in data.items():
            if k in GLOBAL_SECTIONS:
                continue
            if isinstance(v, dict) and isinstance(cfg.get(k), dict):
                cfg[k].update(v)
            else:
                cfg[k] = v
    return cfg




class ConfigDomain:
    """Миксин WebApp: конфиг через веб: чтение и сохранение с валидацией."""

    def get_config(self) -> dict:
        # админ в режиме аккаунтов правит глобальный конфиг (ключи/LLM/веб) — полный доступ.
        # почта в конфиге всегда = почта аккаунта (источник правды), а не устаревшее значение из файла.
        if self.base_config_path is not None and self.account_user and self.account_user.get("role") == "admin":
            out = self.account_manager.global_web.get_config()
            out["cfg"]["email"] = self.account_user["email"]
            return out
        env = []
        if os.environ.get("LITAGENT_EMAIL"):
            env.append({"field": "email", "env": "LITAGENT_EMAIL"})
        for k, name in ENV_KEYS.items():
            if os.environ.get(name):
                env.append({"field": f"keys.{k}", "env": name})
        if self.base_config_path is not None:
            cfg = self.cfg()
            cfg = copy.deepcopy(cfg)
            cfg["keys"] = {k: "" for k in cfg.get("keys", {})}   # значения ключей не показываем в личном конфиге
            return {"path": str(self.config_path), "exists": self.config_path.exists(),
                    "cfg": cfg, "env_overrides": env, "global_sections": list(GLOBAL_SECTIONS)}
        return {"path": str(self.config_path), "exists": self.config_path.exists(),
                "cfg": _merge_file(self.config_path), "env_overrides": env, "global_sections": []}

    def post_config(self, data: dict) -> dict:
        if not isinstance(data, dict):
            raise ApiError(400, "Ожидается объект с полями конфига.")
        if self.account_user:
            data["email"] = self.account_user["email"]   # в режиме аккаунтов почта берётся из аккаунта
        if self.base_config_path is not None and self.account_user and self.account_user.get("role") == "admin":
            return self.account_manager.global_web.post_config(data)
        base = self.cfg() if self.base_config_path is not None else _merge_file(self.config_path)
        cfg, errors = validate_config(data, self.known_sources(), base=base)
        if errors:
            raise ApiError(400, json.dumps(errors, ensure_ascii=False))
        if isinstance(cfg.get("llm"), dict) and cfg["llm"].get("ca_bundle"):
            # путь к сертификату Минцифры храним абсолютным (runner живёт в другом cwd)
            cb = Path(cfg["llm"]["ca_bundle"])
            if not cb.is_absolute() and self.config_path.exists():
                cand = self.config_path.parent / cb
                if cand.exists():
                    cfg["llm"]["ca_bundle"] = str(cand)
        if self.base_config_path is not None:
            cfg = {k: v for k, v in cfg.items() if k not in GLOBAL_SECTIONS}   # ключи/LLM/web — только в глобальном конфиге
        text = dump_toml(cfg)
        try:
            tomllib.loads(text)                      # страховка: файл обязан читаться тем же tomllib
        except ValueError as e:
            raise ApiError(500, f"Внутренняя ошибка сериализации TOML: {e}") from None
        tmp = self.config_path.with_suffix(".tmp")
        tmp.write_text(text, encoding="utf-8")
        os.replace(tmp, self.config_path)
        return {"saved": str(self.config_path), "cfg": cfg}
