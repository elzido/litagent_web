"""библиотека: записи, теги, файлы, доп. материалы, цитирования, кэш."""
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


class LibraryDomain:
    """Миксин WebApp: библиотека: записи, теги, файлы, доп. материалы, цитирования, кэш."""

    # --- библиотека
    def get_library(self, sort: str = "year") -> dict:
        root = self.library_root()
        lib = Library(root)
        if not self.job_running():
            lib.purge_parts()                              # недокачанные .part не должны висеть в интерфейсе
            lib.adopt_orphans()                            # PDF на диске без записи в индексе — вернуть в библиотеку
        records = []
        for pk, e in lib.records.items():
            f = e.get("file")
            records.append({**e, "pk": pk, "tags": lib.tags.get(pk, []),
                            "supp": e.get("supp") or [], "keywords": e.get("keywords") or [],
                            "has_supp": e.get("has_supp"),
                            "has_file": bool(f and (root / f).is_file())})
        if sort == "cited":
            records.sort(key=lambda r: (-(r.get("cited_by") if isinstance(r.get("cited_by"), int) else -1),
                                        -(r.get("year") or 0), (r.get("title") or "").casefold()))
        elif sort == "old":
            records.sort(key=lambda r: ((r.get("year") or 0), (r.get("title") or "").casefold()))
        elif sort == "score":
            records.sort(key=lambda r: (-(r.get("score") or 0), -(r.get("cited_by") or 0), -(r.get("year") or 0)))
        elif sort == "title":
            records.sort(key=lambda r: (r.get("title") or "").casefold())
        else:
            records.sort(key=lambda r: (-(r.get("year") or 0), (r.get("title") or "").casefold()))
        stats = lib.stats()
        stats["orphans"] = len(lib.orphan_files())         # файлы на диске без записей в индексе
        return {"root": str(root), "stats": stats, "records": records, "all_tags": lib.all_tags()}

    def post_tags(self, data: dict) -> dict:
        pk = data.get("pk")
        tags = data.get("tags")
        if not isinstance(pk, str) or not isinstance(tags, list) or not all(isinstance(t, str) for t in tags):
            raise ApiError(400, "Ожидается {pk: строка, tags: список строк}.")
        lib = Library(self.library_root())
        try:
            clean = lib.set_tags(pk, tags)
        except KeyError:
            raise ApiError(404, f"Нет записи {pk} в библиотеке.") from None
        lib.save()
        return {"pk": pk, "tags": clean, "all_tags": lib.all_tags()}

    def post_tags_auto(self, data: dict) -> dict:
        """Теги по ключевым словам: одной записи (pk) или всех без тегов (all=true)."""
        lib = Library(self.library_root())
        if data.get("all"):
            touched = 0
            for pk, e in list(lib.records.items()):
                if lib.tags.get(pk):
                    continue
                lib.auto_tag(Record.from_dict(e), force=bool(data.get("force")))
                touched += 1
            lib.save()
            return {"tagged": touched, "all_tags": lib.all_tags()}
        pk = data.get("pk")
        if not isinstance(pk, str):
            raise ApiError(400, "Ожидается {pk: строка} или {all: true}.")
        e = lib.records.get(pk)
        if e is None:
            raise ApiError(404, f"Нет записи {pk} в библиотеке.")
        tags = lib.auto_tag(Record.from_dict(e), force=bool(data.get("force")))
        lib.save()
        return {"pk": pk, "tags": tags, "all_tags": lib.all_tags()}

    def post_library_delete(self, data: dict) -> dict:
        if self.job_running():
            raise ApiError(409, "Идёт запуск: удаление статей во время скачивания отключено.")
        keys = data.get("keys")
        if not isinstance(keys, list) or not keys or not all(isinstance(k, str) for k in keys):
            raise ApiError(400, "Ожидается {keys: непустой список идентификаторов записей}.")
        return Library(self.library_root()).delete(keys)

    def get_file(self, rel: str):
        """(content_type, bytes, имя файла) — только файлы внутри библиотеки."""
        root = self.library_root()
        target = (root / rel).resolve()
        if not target.is_relative_to(root) or not target.is_file():
            raise ApiError(404, "Файл не найден в библиотеке.")
        if target.suffix.lower() == ".part":
            raise ApiError(404, "Это временный недокачанный файл.")
        is_supp = target.is_relative_to((root / "supp").resolve())
        if not is_supp and target.suffix.lower() not in (".pdf", ".xml", ".tgz"):
            raise ApiError(403, "Отдаю только PDF/XML из библиотеки.")
        ctype = "application/pdf" if target.suffix.lower() == ".pdf" else \
                "application/xml" if target.suffix.lower() in (".xml", ".nxml") else \
                "application/octet-stream"
        return ctype, target.read_bytes(), target.name

    # --- дополнительные материалы
    def _library_record(self, pk: str):
        lib = Library(self.library_root())
        e = lib.records.get(pk)
        if e is None:
            raise ApiError(404, f"Нет записи {pk} в библиотеке.")
        return lib, Record.from_dict(e)

    def post_supp_fetch(self, data: dict) -> dict:
        """Автоматически докачать доп. материалы статьи (PMC-пакет и Europe PMC)."""
        pk = data.get("pk")
        if not isinstance(pk, str):
            raise ApiError(400, "Ожидается {pk: строка}.")
        self._check_quota()
        lib, rec = self._library_record(pk)
        if not rec.file:
            raise ApiError(409, "У статьи ещё нет скачанного файла — доп. материалы искать негде.")
        cfg = self.cfg()
        pol = Policy()
        client = PoliteClient(pol, f"litagent/1.0 (mailto:{cfg.get('email') or 'unknown'})",
                              cache_dir=lib.cache_dir, retries=2,
                              download_timeout=int(cfg.get("download_timeout", 25)),
                              download_retries=int(cfg.get("download_retries", 2)))
        ctx = Ctx(client, cfg.get("email", ""), cfg.get("keys", {}), "litagent", lambda m: None,
                  pmc=bool(cfg.get("pubmed_pmc", True)))
        dl = Downloader(ctx, lib, pol, quota_bytes=self._quota_total())
        try:
            added = dl.fetch_supplements(rec)
        except Exception as e:  # noqa: BLE001 — сетевая ошибка должна вернуться текстом, а не 500
            raise ApiError(502, f"{type(e).__name__}: {str(e)[:200]}") from None
        if added:
            rec.has_supp = True
        lib.register(rec)      # сохраняем и найденный по DOI PMCID, даже если файлов не добавилось
        lib.save()
        return {"pk": pk, "added": added, "has_supp": rec.has_supp, "supp": lib.supp_list(pk)}

    def post_supp_check(self, data: dict) -> dict:
        """Есть ли у статьи доп. материалы (дешёвый lite-запрос Europe PMC, кэшируется)."""
        pk = data.get("pk")
        if not isinstance(pk, str):
            raise ApiError(400, "Ожидается {pk: строка}.")
        lib, rec = self._library_record(pk)
        found = self._supp_downloader(lib).check_supplements(rec)
        lib.register(rec)
        lib.save()
        return {"pk": pk, "has_supp": found}

    def _supp_downloader(self, lib: Library) -> Downloader:
        cfg = self.cfg()
        pol = Policy()
        client = PoliteClient(pol, f"litagent/1.0 (mailto:{cfg.get('email') or 'unknown'})",
                              cache_dir=lib.cache_dir, retries=2,
                              download_timeout=int(cfg.get("download_timeout", 25)),
                              download_retries=int(cfg.get("download_retries", 2)))
        return Downloader(Ctx(client, cfg.get("email", ""), cfg.get("keys", {}), "litagent", lambda m: None,
                              pmc=bool(cfg.get("pubmed_pmc", True))), lib, pol, quota_bytes=self._quota_total())

    def post_supp_scan(self, data: dict) -> dict:
        """Автопроверка «есть ли доп. материалы» у статей, где статус неизвестен (Europe PMC lite, кэш).
        {limit: N} — сколько записей проверить за вызов."""
        try:
            limit = int(data.get("limit") or 30)
        except (TypeError, ValueError):
            limit = 30
        limit = max(1, min(limit, 200))
        lib = Library(self.library_root())
        todo = [(pk, e) for pk, e in lib.records.items()
                if e.get("file") and e.get("has_supp") is None and (e.get("pmcid") or e.get("supp_urls"))]
        dl = self._supp_downloader(lib)
        checked, changed = 0, {}
        for pk, e in todo:
            if len(changed) >= limit:
                break
            try:
                res = dl.check_supplements(Record.from_dict(e))
            except Exception:  # noqa: BLE001 — сбой одной проверки не валит весь скан
                continue
            checked += 1
            if res is not None:
                e["has_supp"] = bool(res)
                changed[pk] = bool(res)
        if changed:
            lib.save()
        return {"checked": checked, "supp": changed, "more": len(todo) > checked}

    def post_citations(self, data: dict) -> dict:
        """Подтянуть число цитирований (поле cited_by) записям, у которых оно пустое:
        пакетный запрос OpenAlex по DOI. Иначе сортировка «по цитированиям» бессмысленна —
        PubMed-источник цитирований не отдаёт."""
        try:
            limit = int(data.get("limit") or 50)
        except (TypeError, ValueError):
            limit = 50
        limit = max(1, min(limit, 500))
        if self.job_running():
            return {"updated": 0, "more": True}
        lib = Library(self.library_root())
        cfg = self.cfg()
        todo = [(pk, norm_doi(e.get("doi"))) for pk, e in lib.records.items()
                if e.get("file") and norm_doi(e.get("doi")) and e.get("cited_by") is None]
        if not todo:
            return {"updated": 0, "more": False}
        ua = f"litagent/1.0 (mailto:{cfg.get('email') or 'unknown'})"
        client = PoliteClient(Policy(), ua, cache_dir=None, retries=2)
        params = {"mailto": cfg.get("email") or ""}
        key = (cfg.get("keys") or {}).get("openalex") or ""
        updated = 0
        for i in range(0, min(len(todo), limit), 25):              # OpenAlex: до 50 DOI в одном фильтре
            chunk = todo[i:i + 25]
            p = {**params, "filter": "doi:" + "|".join(d for _, d in chunk),
                 "per-page": str(len(chunk)), "select": "doi,cited_by_count"}
            if key:
                p["api_key"] = key
            try:
                r = client.get("https://api.openalex.org/works", p)
                hits = {norm_doi(w.get("doi")): w.get("cited_by_count") for w in r.json().get("results", [])}
            except Exception:  # noqa: BLE001 — сеть/формат: останавливаемся, то, что обновили, сохраняем
                break
            if r.status != 200:
                break
            changed = False
            for pk, doi in chunk:
                if doi in hits and hits[doi] is not None:
                    lib.records[pk]["cited_by"] = int(hits[doi])
                    updated += 1
                    changed = True
            if changed:
                lib.save()
        return {"updated": updated, "more": len(todo) > updated and len(todo) > limit}

    def post_supp_url(self, data: dict) -> dict:
        """Вручную добавить файл доп. материалов по URL."""
        pk, url = data.get("pk"), (data.get("url") or "").strip()
        if not isinstance(pk, str) or not url:
            raise ApiError(400, "Ожидается {pk: строка, url: строка}.")
        self._check_quota()
        lib, rec = self._library_record(pk)
        cfg = self.cfg()
        pol = Policy()
        client = PoliteClient(pol, f"litagent/1.0 (mailto:{cfg.get('email') or 'unknown'})",
                              cache_dir=None, retries=2,
                              download_timeout=int(cfg.get("download_timeout", 25)),
                              download_retries=int(cfg.get("download_retries", 2)))
        ctx = Ctx(client, cfg.get("email", ""), cfg.get("keys", {}), "litagent", lambda m: None)
        try:
            entry = Downloader(ctx, lib, pol, quota_bytes=self._quota_total()).fetch_supp_url(rec, url)
        except HttpError as e:
            raise ApiError(502, str(e)[:300]) from None
        except Blocked as e:
            raise ApiError(400, str(e)[:300]) from None
        except Exception as e:  # noqa: BLE001
            raise ApiError(502, f"{type(e).__name__}: {str(e)[:200]}") from None
        lib.register(rec)
        lib.save()
        return {"pk": pk, "supp": entry, "all": lib.supp_list(pk)}

    def post_supp_delete(self, data: dict) -> dict:
        pk, rel = data.get("pk"), data.get("file")
        if not isinstance(pk, str) or not isinstance(rel, str):
            raise ApiError(400, "Ожидается {pk: строка, file: строка}.")
        lib = Library(self.library_root())
        try:
            res = lib.delete_supp(pk, rel)
        except KeyError as e:
            raise ApiError(404, f"Нет записи/файла: {e}") from None
        return {"pk": pk, "removed": res["removed"], "supp": lib.supp_list(pk)}

    def post_cache_clear(self) -> dict:
        return Library(self.library_root()).clear_cache()
