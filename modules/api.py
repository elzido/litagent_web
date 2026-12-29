"""Реестр модулей: сканирует папки с manifest.json, отдаёт каталог и страницы инструментов."""
from __future__ import annotations

import json
import re
from pathlib import Path

MODULES_DIR = Path(__file__).resolve().parent
ID_RE = re.compile(r"^[a-z][a-z0-9_]{1,40}$")

# категории каталога: id -> название для людей (порядок = порядок секций в каталоге)
CATEGORIES = {
    "prisma": "PRISMA и отбор исследований",
    "search": "Поиск и запросы",
    "quality": "Качество и риск смещений",
    "meta": "Мета-анализ",
    "tests": "Статистические тесты",
    "epi": "Эпидемиология и таблицы 2×2",
    "assoc": "Корреляции, регрессия, надёжность",
    "desc": "Описательная статистика и ДИ",
    "power": "Мощность и размер выборки",
    "pval": "P-значения и множественные сравнения",
    "plots": "Графики и визуализация",
    "protocol": "Протоколы и отчётность",
    "bio": "Биоинформатика",
    "other": "Прочее",
}

CATEGORIES_EN = {
    "prisma": "PRISMA & study selection",
    "search": "Search & queries",
    "quality": "Quality & risk of bias",
    "meta": "Meta-analysis",
    "tests": "Statistical tests",
    "epi": "Epidemiology & 2×2 tables",
    "assoc": "Correlation, regression, reliability",
    "desc": "Descriptive statistics & CI",
    "power": "Power & sample size",
    "pval": "p-values & multiple comparisons",
    "plots": "Plots & visualization",
    "protocol": "Protocols & reporting",
    "bio": "Bioinformatics",
    "other": "Other",
}


class ModuleError(Exception):
    """Модуль не найден или недоступен."""


def _read_manifest(d: Path) -> dict | None:
    try:
        m = json.loads((d / "manifest.json").read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None
    if not isinstance(m, dict):
        return None
    mid = str(m.get("id") or d.name)
    if not ID_RE.match(mid) or not m.get("title") or not (d / "index.html").is_file():
        return None
    cat = m.get("category") if m.get("category") in CATEGORIES else "other"
    return {
        "id": mid,
        "title": str(m["title"])[:120],
        "description": str(m.get("description") or "")[:500],
        "category": cat,
        "category_title": CATEGORIES[cat],
        "features": [str(f)[:80] for f in (m.get("features") or []) if isinstance(f, str)][:8],
        "icon": str(m.get("icon") or "tool")[:20],
        "version": str(m.get("version") or "1.0")[:12],
        # расширяемость: модуль может задать свой цвет-индикатор и тэги для группировки в «сотах»
        "color": str(m.get("color") or "")[:24],
        "tags": [str(t)[:40] for t in (m.get("tags") or []) if isinstance(t, str)][:8],
        "title_en": str(m.get("title_en") or "")[:120],
        "description_en": str(m.get("description_en") or "")[:500],
        # эксклюзив области: в общий каталог не попадает, виден только внутри своей области
        "exclusive": bool(m.get("exclusive")),
        "group": bool(m.get("group")),
        "areas": [str(a)[:40] for a in (m.get("areas") or []) if isinstance(a, str)][:4],
        "free": True,
    }


def _localize(m: dict, lang: str) -> dict:
    """Для lang=en подставляем английские название/описание/рубрику (если заданы)."""
    if lang != "en":
        return m
    out = dict(m)
    if out.get("title_en"):
        out["title"] = out["title_en"]
    if out.get("description_en"):
        out["description"] = out["description_en"]
    out["category_title"] = CATEGORIES_EN.get(out.get("category"), out.get("category_title"))
    return out


def list_modules(lang: str = "ru") -> list[dict]:
    """Каталог: все не-эксклюзивные модули с корректным манифестом, в порядке категорий, внутри — по названию."""
    order = {c: i for i, c in enumerate(CATEGORIES)}
    out = []
    for d in sorted(MODULES_DIR.iterdir()):
        if not d.is_dir() or d.name.startswith((".", "_")):
            continue
        m = _read_manifest(d)
        if m and not m["exclusive"]:
            out.append(_localize(m, lang))
    out.sort(key=lambda m: (order[m["category"]], m["title"].casefold()))
    return out


def all_modules() -> list[dict]:
    """Все модули включая эксклюзивы областей (для резолва областей)."""
    out = []
    for d in sorted(MODULES_DIR.iterdir()):
        if not d.is_dir() or d.name.startswith((".", "_")):
            continue
        m = _read_manifest(d)
        if m:
            out.append(m)
    return out


def categories(lang: str = "ru") -> list[dict]:
    """Категории с числом модулей — для чипов-счётчиков каталога."""
    mods = list_modules(lang)
    names = CATEGORIES_EN if lang == "en" else CATEGORIES
    return [{"id": c, "title": names[c], "count": sum(1 for m in mods if m["category"] == c)}
            for c in CATEGORIES]


def areas_payload(added: dict | None = None, lang: str = "ru") -> list[dict]:
    """Области обзоров: упорядоченный поднабор модулей + эксклюзивы + добавленные аккаунтом."""
    from .areas import AREAS
    by_id = {m["id"]: m for m in all_modules()}
    added = added or {}
    out = []
    for aid, a in AREAS.items():
        excl = [m["id"] for m in by_id.values() if m["exclusive"] and aid in m["areas"]]
        default = [i for i in a["modules"] if i in by_id]
        extra = [i for i in (added.get(aid) or []) if i in by_id and i not in default and i not in excl]
        ids = excl + default + extra   # эксклюзивы области — первыми
        title = a.get("title_en") if lang == "en" and a.get("title_en") else a["title"]
        desc = a.get("description_en") if lang == "en" and a.get("description_en") else a["description"]
        out.append({"id": aid, "title": title, "description": desc,
                    "icon": a["icon"], "color": a["color"],
                    "modules": [_localize(by_id[i], lang) for i in ids],
                    "default": default, "exclusive": excl, "added": extra})
    return out


def get_module(module_id: str) -> dict:
    if not ID_RE.match(module_id or ""):
        raise ModuleError(f"Неверный идентификатор модуля: {module_id!r}")
    m = _read_manifest(MODULES_DIR / module_id)
    if m is None or m["id"] != module_id:
        raise ModuleError(f"Нет модуля «{module_id}».")
    return m


def module_page(module_id: str) -> bytes:
    """HTML-страница инструмента (самодостаточный index.html из папки модуля)."""
    m = get_module(module_id)
    return (MODULES_DIR / m["id"] / "index.html").read_bytes()
