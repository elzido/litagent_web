"""Аргументы CLI из формы поиска: сборка argv и обратный разбор параметров."""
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

# ---------------------------------------------------------------- аргументы CLI из формы поиска
FLAGS = {"oa_only": "--oa-only", "title_only": "--title-only", "strict": "--strict", "pdf_only": "--pdf-only",
         "no_download": "--no-download", "no_pmc": "--no-pmc", "flat": "--flat", "dry_run": "--dry-run",
         "supplements": "--supplements", "auto_tags": "--auto-tags"}
NUMS = {"year_from": "--year-from", "year_to": "--year-to", "limit": "--limit", "count": "--count",
        "max_downloads": "--max-downloads", "workers": "--workers", "deepen_rounds": "--deepen-rounds"}


def _int_opt(p: dict, key: str) -> int | None:
    v = p.get(key)
    if v in (None, ""):
        return None
    try:
        return int(v)
    except (TypeError, ValueError):
        raise ApiError(400, f"«{key}» должно быть целым числом.") from None


def _common_argv(p: dict, known: list[str], forbidden: dict) -> list[str]:
    argv: list[str] = []
    srcs = p.get("sources") or []
    if isinstance(srcs, str):
        srcs = [s.strip() for s in srcs.split(",") if s.strip()]
    if srcs:
        bad = [s for s in srcs if s in forbidden]
        if bad:
            raise ApiError(400, "; ".join(f"{s}: {forbidden[s]}" for s in bad))
        unknown = [s for s in srcs if s not in known]
        if unknown:
            raise ApiError(400, "Неизвестные источники: " + ", ".join(unknown))
        argv += ["--sources", ",".join(srcs)]
    for key, flag in NUMS.items():
        n = _int_opt(p, key)
        if n is not None:
            if key == "count" and n < 1:
                raise ApiError(400, "--count должен быть положительным числом.")
            if key in ("limit", "workers", "max_downloads", "deepen_rounds") and n < 0:
                raise ApiError(400, f"«{key}» не может быть отрицательным.")
            argv += [flag, str(n)]
    if p.get("unlimited"):
        if p.get("no_download"):
            raise ApiError(400, "«Скачать всё» противоречит «только найти».")
        if _int_opt(p, "max_downloads") is not None or _int_opt(p, "count") is not None:
            raise ApiError(400, "«Скачать всё» не сочетается с «Макс. скачиваний» или «Скачать ровно N PDF».")
        argv += ["--max-downloads", "0"]
    for key, flag in FLAGS.items():
        if p.get(key):
            argv.append(flag)
    if p.get("pdf_only") and p.get("no_download"):
        raise ApiError(400, "--pdf-only проверяет наличие PDF скачиванием: уберите «только найти».")
    return argv


def build_search_argv(p: dict, cfg: dict, known: list[str], forbidden: dict, config_path: Path) -> tuple[list[str], str, str]:
    """(argv для server.runner, kind, заголовок для UI)."""
    mode = p.get("mode") or "manual"
    common = _common_argv(p, known, forbidden)
    if config_path.exists():
        common += ["--config", str(config_path)]
    if mode == "manual":
        argv = ["manual"]
        topics = [t.strip() for t in (p.get("topics") or []) if isinstance(t, str) and t.strip()]
        preset = (p.get("preset") or "").strip()
        groups = [g.strip() for g in (p.get("group") or []) if isinstance(g, str) and g.strip()]
        if not topics and not preset and not groups:
            raise ApiError(400, "Задайте тему или выберите пресет.")
        if preset:
            argv += ["--preset", preset]
        for t in topics:
            argv += ["-q", t]
        for g in groups:
            argv += ["--group", g]
        for x in p.get("exclude") or []:
            if isinstance(x, str) and x.strip():
                argv += ["--exclude", x.strip()]
        for c in p.get("arxiv_cats") or []:
            if isinstance(c, str) and c.strip():
                argv += ["--arxiv-cat", c.strip()]
        for src, q in (p.get("raw") or {}).items():
            if isinstance(q, str) and q.strip():
                argv += ["--raw", f"{src}={q.strip()}"]
        save = (p.get("save_preset") or "").strip()
        if save:
            argv += ["--save-preset", save]
            if p.get("preset_desc"):
                argv += ["--preset-desc", str(p["preset_desc"])]
        title = preset and f"Пресет «{preset}»" or "; ".join(topics)[:90] or "Ручной поиск"
        return argv + common, "manual", title
    if mode == "auto":
        goal = (p.get("goal") or "").strip()
        if not goal:
            raise ApiError(400, "Опишите цель поиска.")
        argv = ["auto", goal]
        notes = p.get("notes")
        if notes is None:
            notes = cfg.get("auto", {}).get("notes") or []
        for n in notes:
            if isinstance(n, str) and n.strip():
                argv += ["--notes", n.strip()]
        if p.get("no_llm"):
            argv.append("--no-llm")
        if p.get("llm_filter"):
            argv.append("--llm-filter")
        if p.get("min_score") not in (None, ""):
            argv += ["--min-score", str(p["min_score"])]
        for key, flag in (("rounds", "--rounds"), ("min_results", "--min-results")):
            n = _int_opt(p, key)
            if n is not None:
                argv += [flag, str(n)]
        return argv + common, "auto", goal[:90]
    raise ApiError(400, f"Неизвестный режим: {mode}")


def web_search_params(p: dict, argv: list[str]) -> dict:
    """Параметры запуска из формы поиска — пишутся в run.json CLI-процесса (через окружение)."""
    out = {"mode": p.get("mode") or "manual", "cli": "litagent " + " ".join(shlex.quote(x) for x in argv)}
    for k in ("topics", "preset", "group", "exclude", "arxiv_cats", "sources", "goal", "min_score"):
        if p.get(k):
            out[k] = p[k]
    for k in ("year_from", "year_to", "limit", "count", "max_downloads", "workers", "rounds", "min_results"):
        if p.get(k) not in (None, ""):
            out[k] = p[k]
    out.update({k: True for k, v in p.items() if v is True and k not in out})
    return out


# ---------------------------------------------------------------- приложение (логика API)
