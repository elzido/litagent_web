"""Области обзоров: персональные добавления модулей из общего каталога внутрь области."""
from __future__ import annotations

import json
import os

import modules
from .jobs import ApiError


class AreasDomain:
    """Миксин WebApp: области обзоров + добавленные аккаунтом модули."""

    def _areas_file(self):
        return self.cwd / "areas.json"

    def _load_added(self) -> dict:
        try:
            d = json.loads(self._areas_file().read_text(encoding="utf-8"))
            return d if isinstance(d, dict) else {}
        except (OSError, ValueError):
            return {}

    def _save_added(self, d: dict) -> None:
        tmp = self._areas_file().with_suffix(".tmp")
        tmp.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
        os.replace(tmp, self._areas_file())

    def get_areas(self, lang: str = "ru") -> dict:
        return {"areas": modules.api.areas_payload(self._load_added(), lang)}

    def post_area_add(self, area: str, data: dict) -> dict:
        from modules.areas import AREAS
        if area not in AREAS:
            raise ApiError(404, "Нет такой области.")
        mid = str(data.get("module") or "")
        catalog = {m["id"] for m in modules.api.list_modules()}
        if mid not in catalog:
            raise ApiError(400, "Модуль не из общего каталога (эксклюзивы областей не добавляются).")
        added = self._load_added()
        lst = added.setdefault(area, [])
        if mid not in lst:
            lst.append(mid)
            self._save_added(added)
        return self.get_areas()

    def post_area_remove(self, area: str, data: dict) -> dict:
        mid = str(data.get("module") or "")
        added = self._load_added()
        lst = added.get(area) or []
        if mid in lst:
            lst.remove(mid)
            added[area] = lst
            self._save_added(added)
        return self.get_areas()
