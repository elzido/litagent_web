"""запуски: отчёты и выборочное скачивание."""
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

def _read_json(path: Path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None


RUN_ID_RE = re.compile(r"^\d{8}-\d{6}$")
from .argv import _int_opt


class RunsDomain:
    """Миксин WebApp: запуски: отчёты и выборочное скачивание."""

    # --- запуски
    def get_runs(self) -> dict:
        d = self.library_root() / "runs"
        out = []
        if d.is_dir():
            for p in sorted(d.iterdir(), reverse=True):
                if not p.is_dir() or not RUN_ID_RE.match(p.name):
                    continue
                meta = _read_json(p / "run.json") or {}
                out.append({"id": p.name, "mode": meta.get("mode", "?"), "started": meta.get("started", ""),
                            "status": meta.get("status", ""),
                            "total_unique": meta.get("total_unique"), "downloads": meta.get("downloads"),
                            "goal": meta.get("goal", ""), "target": meta.get("target"),
                            "topics": meta.get("topics") or [s.get("label", "") for s in meta.get("specs", [])][:5]})
                if len(out) >= 200:
                    break
        return {"runs": out}

    def get_run(self, run_id: str) -> dict:
        if not RUN_ID_RE.match(run_id):
            raise ApiError(400, "Неверный идентификатор запуска.")
        d = self.library_root() / "runs" / run_id
        meta = _read_json(d / "run.json")
        if meta is None:
            raise ApiError(404, f"Нет запуска {run_id}.")
        results = []
        csv_path = d / "results.csv"
        if csv_path.exists():
            with open(csv_path, newline="", encoding="utf-8-sig") as f:
                results = list(csv.DictReader(f))
        out = {"id": run_id, "meta": meta, "results": results}
        cand = _read_json(d / "candidates.json")
        if isinstance(cand, list):                      # полный список найденных — для выборочного скачивания
            out["candidates"] = cand
        return out

    def post_run_download(self, run_id: str, data: dict) -> dict:
        """Скачать выбранные статьи из списка запуска (candidates.json) — фоновая задача CLI download."""
        if not RUN_ID_RE.match(run_id):
            raise ApiError(400, "Неверный идентификатор запуска.")
        d = self.library_root() / "runs" / run_id
        cand = _read_json(d / "candidates.json")
        if not isinstance(cand, list) or not cand:
            raise ApiError(404, f"У запуска {run_id} нет списка найденных статей (candidates.json). "
                                "Повторите поиск новой версией litagent.")
        argv = ["download", "--run", run_id, "--out", str(self.library_root())]
        argv += self._runner_config_args()
        if data.get("all"):
            argv.append("--all")
        else:
            nums = data.get("select")
            if not isinstance(nums, list) or not nums or not all(
                    isinstance(n, int) and not isinstance(n, bool) and 1 <= n <= len(cand) for n in nums):
                raise ApiError(400, f"«select» — непустой список номеров статей от 1 до {len(cand)} (или all: true).")
            argv += ["--select", ",".join(str(n) for n in sorted(set(nums)))]
        for key, flag in (("oa_only", "--oa-only"), ("pdf_only", "--pdf-only"), ("supplements", "--supplements")):
            if data.get(key):
                argv.append(flag)
        n = _int_opt(data, "workers")
        if n is not None:
            if n < 1:
                raise ApiError(400, "«workers» должно быть положительным.")
            argv += ["--workers", str(n)]
        title = f"Скачивание из запуска {run_id}: " + ("все статьи" if data.get("all") else f"{len(set(nums))} выбрано")
        self._check_quota()
        job = self._start("download", [sys.executable, "-m", "server.runner", *argv], title,
                          {"mode": "download", "run": run_id, "select": "all" if data.get("all") else sorted(set(nums))})
        return {"job": job.summary()}

    def post_runs_delete(self, data: dict) -> dict:
        ids = data.get("ids")
        if not isinstance(ids, list) or not ids or not all(isinstance(i, str) for i in ids):
            raise ApiError(400, "Ожидается {ids: непустой список идентификаторов запусков}.")
        base = (self.library_root() / "runs").resolve()
        res = {"deleted": 0, "errors": []}
        for rid in ids:
            if not RUN_ID_RE.match(rid):
                res["errors"].append(f"{rid}: неверный идентификатор")
                continue
            d = (base / rid).resolve()
            if not d.is_relative_to(base) or not d.is_dir():
                continue
            try:
                shutil.rmtree(d)
                res["deleted"] += 1
            except OSError as e:
                res["errors"].append(f"{rid}: {e}")
        return res
