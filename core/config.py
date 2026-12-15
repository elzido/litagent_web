"""Конфигурация движка: умолчания, переменные окружения, чтение litagent.toml."""
from __future__ import annotations

import copy
import os
import sys
import tomllib
from pathlib import Path

from .customsites import DEFAULT_FILE
from . import presets
from .sources import DEFAULT_SOURCES

DEFAULT_CFG = {
    "email": "", "tool": "litagent", "out": "library", "sources": DEFAULT_SOURCES,
    "limit_per_source": 50, "max_downloads": 20, "cache_ttl": 86400, "custom_sites": DEFAULT_FILE, "pubmed_pmc": True, "pdf_only": False,
    "supplements": False, "auto_tags": False, "auto_supp_check": True,
    "deepen_rounds": 5, "deepen_limit_cap": 1000, "folders_by_source": True, "presets_file": presets.DEFAULT_FILE,
    "download_workers": 10, "download_timeout": 25, "download_retries": 2,
    "keys": {"ncbi": "", "openalex": "", "s2": "", "core": "", "gigachat": "",
             "gigachat_client_id": "", "gigachat_client_secret": ""},
    "llm": {"provider": "none", "base_url": "", "model": "", "temperature": 0.2, "timeout": 300, "api_key": "", "num_ctx": 8192,
            "scope": "GIGACHAT_API_PERS", "ca_bundle": "", "oauth_url": "",
            "profiles": [], "active": ""},
    "auto": {"rounds": 2, "min_results": 10, "llm_filter": False, "min_score": 6.0, "notes": []},
    "web": {"host": "127.0.0.1", "port": 8765, "open_browser": True},
}
ENV_KEYS = {"ncbi": "NCBI_API_KEY", "openalex": "OPENALEX_API_KEY", "s2": "S2_API_KEY", "core": "CORE_API_KEY",
            "gigachat": "GIGACHAT_CREDENTIALS",
            "gigachat_client_id": "GIGACHAT_CLIENT_ID", "gigachat_client_secret": "GIGACHAT_CLIENT_SECRET"}


def _resolve_ca_bundle(cb: str, config_path: Path | None) -> str:
    """Абсолютный путь к сертификату Минцифры: ищем рядом с конфигом, в cwd и в sys.path
    (runner запускается с другим cwd; certs/ обычно лежит в корне приложения на PYTHONPATH)."""
    base = config_path.parent if config_path and config_path.exists() else Path.cwd()
    name = Path(cb).name
    dirs = [base, Path.cwd()] + [Path(p) for p in sys.path if p]
    for d in dirs:
        for cand in (d / cb, d / "certs" / name):
            if cand.is_file():
                return str(cand)
    return cb


def load_config(path: str | None) -> dict:
    cfg = copy.deepcopy(DEFAULT_CFG)
    p = Path(path) if path else Path("litagent.toml")
    if p.exists():
        with open(p, "rb") as f:
            data = tomllib.load(f)
        for k, v in data.items():
            if isinstance(v, dict) and isinstance(cfg.get(k), dict):
                cfg[k].update(v)
            else:
                cfg[k] = v
    elif path:
        raise SystemExit(f"Конфиг не найден: {path}")
    if os.environ.get("LITAGENT_EMAIL"):
        cfg["email"] = os.environ["LITAGENT_EMAIL"]
    for k, env in ENV_KEYS.items():
        if os.environ.get(env):
            cfg["keys"][k] = os.environ[env]
    # ca_bundle: относительный путь резолвим от каталога конфига (runner запускается с другим cwd)
    cb = cfg.get("llm", {}).get("ca_bundle") if isinstance(cfg.get("llm"), dict) else None
    if cb:
        resolved = _resolve_ca_bundle(cb, p if p.exists() else None)
        cfg["llm"]["ca_bundle"] = resolved
    return cfg
