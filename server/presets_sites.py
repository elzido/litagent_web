"""пресеты и свои сайты."""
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


class PresetsSitesDomain:
    """Миксин WebApp: пресеты и свои сайты."""

    # --- пресеты
    def get_presets(self) -> dict:
        try:
            allp = presets.load(self._presets_file())
        except SystemExit as e:
            raise ApiError(409, str(e)) from None
        out = []
        for name in sorted(allp):
            e = allp[name] if isinstance(allp[name], dict) else {}
            args = presets.clean_args(e.get("args", {}))
            out.append({"name": name, "description": e.get("description", ""), "saved": e.get("saved", ""),
                        "args": args, "cli": presets.to_cli(args)})
        return {"file": str(self._presets_file()), "presets": out}

    def post_preset(self, data: dict) -> dict:
        name = (data.get("name") or "").strip()
        args = data.get("args") or {}
        if not isinstance(args, dict):
            raise ApiError(400, "args должен быть объектом.")
        try:
            presets.save(self._presets_file(), name, args, str(data.get("description") or ""))
        except SystemExit as e:
            raise ApiError(400, str(e)) from None
        return {"saved": name}

    def delete_preset(self, name: str) -> dict:
        try:
            presets.remove(self._presets_file(), name)
        except SystemExit as e:
            raise ApiError(404, str(e)) from None
        return {"removed": name}

    # --- свои сайты
    def get_sites(self) -> dict:
        reg = self._sites_registry()
        pol = Policy()
        return {"file": str(reg.path), "error": reg.error, "builtin": DEFAULT_SOURCES,
                "forbidden": pol.forbidden_sources,
                "custom": [{**s.to_dict(), "host": s.host, "valid": not s.validate(pol)} for s in reg.sites]}

    def post_site(self, name: str, data: dict) -> dict:
        reg = self._sites_registry()
        if reg.error:
            raise ApiError(409, reg.error)
        site = reg.get(name)
        if not site:
            raise ApiError(404, f"Нет сайта «{name}».")
        if "enabled" in data:
            site.enabled = bool(data["enabled"])
        reg.put(site)
        reg.save()
        return {"name": site.name, "enabled": site.enabled}

    def delete_site(self, name: str) -> dict:
        reg = self._sites_registry()
        if reg.error:
            raise ApiError(409, reg.error)
        if not reg.remove(name):
            raise ApiError(404, f"Нет сайта «{name}».")
        reg.save()
        return {"removed": name}

    def post_site_create(self, data: dict) -> dict:
        reg = self._sites_registry()
        if reg.error:
            raise ApiError(409, reg.error)
        pol = Policy()
        site = Site.from_dict(data)
        errs = []
        ne = name_error(site.name, reg, pol)
        if ne:
            errs.append(f"имя: {ne}")
        errs += site.validate(pol)
        if errs:
            raise ApiError(400, json.dumps(errs, ensure_ascii=False))
        reg.put(site)
        reg.save()
        return {"site": {**site.to_dict(), "host": site.host}, "llm_details": site.llm_details()}

    def _site_ctx(self, site: Site) -> Ctx:
        cfg = self.cfg()
        pol = Policy()
        pol.intervals[site.host] = max(pol.intervals.get(site.host, 0.0), float(site.min_interval or 1.0))
        client = PoliteClient(pol, f"litagent/1.0 (mailto:{cfg.get('email') or 'unknown'})", cache_dir=None, retries=2)
        return Ctx(client, cfg.get("email", ""), cfg.get("keys", {}), "litagent", lambda m: None)

    def post_site_probe(self, data: dict) -> dict:
        """Пробный запрос «machine learning» и подсказки путей в JSON — как в опроснике sites add."""
        if not self.cfg().get("email"):
            raise ApiError(400, "Нужен e-mail в конфиге: он уходит в User-Agent пробного запроса.")
        site = Site.from_dict(data)
        pol = Policy()
        if not site.search_url:
            raise ApiError(400, "Укажите адрес поискового API (search_url).")
        ok, why = pol.url_allowed(site.search_url)
        if not ok:
            raise ApiError(400, why)
        src = CustomSource(self._site_ctx(site), site)
        ok, why = src.available()
        if not ok:
            raise ApiError(400, why)
        try:
            raw = src.fetch_json(parse_topic("machine learning"), 3)
        except Exception as e:  # noqa: BLE001 — сетевая ошибка должна вернуться текстом, а не 500
            raise ApiError(502, f"Пробный запрос не удался: {type(e).__name__}: {str(e)[:200]}") from None
        g = guess_mapping(raw)
        return {"top": list(raw)[:15] if isinstance(raw, dict) else [],
                "results_path": g["results_path"], "total_path": g["total_path"],
                "fields": g["fields"], "sample": g["sample"]}

    def post_site_test(self, data: dict) -> dict:
        """Проверка описания сайта (можно несохранённого): реальный запрос и разбор полей."""
        if not self.cfg().get("email"):
            raise ApiError(400, "Нужен e-mail в конфиге: он уходит в User-Agent пробного запроса.")
        site = Site.from_dict(data)
        pol = Policy()
        errs = site.validate(pol)
        if errs:
            raise ApiError(400, json.dumps(errs, ensure_ascii=False))
        src = CustomSource(self._site_ctx(site), site)
        ok, why = src.available()
        if not ok:
            raise ApiError(400, why)
        spec = parse_topic(data.get("query") or "machine learning")
        try:
            recs, info = src.search(spec, 3)
        except Exception as e:  # noqa: BLE001
            raise ApiError(502, f"{type(e).__name__}: {str(e)[:300]}") from None
        warnings = [f"поле «{k}» пустое у всех записей — проверьте путь"
                    for k in ("authors", "year", "doi", "abstract", "pdf_urls")
                    if recs and not any(getattr(r, k) for r in recs)]
        return {"query": info.get("query", ""), "found": info.get("found"),
                "records": [{**r.to_dict(), "abstract": (r.abstract or "")[:300]} for r in recs],
                "warnings": warnings}
