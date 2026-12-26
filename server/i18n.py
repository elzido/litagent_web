"""Серверный перевод разметки на EN: /eng и страницы модулей (?lang=en) отдаются сразу
на английском, без «мигания» русским до загрузки клиентского переводчика.

Переводится только статическая разметка (текстовые узлы и placeholder/title/aria-label);
inline <script>/<style> не трогаются. Динамические строки догоняет клиентский lang.js.
"""
from __future__ import annotations

import re
from pathlib import Path

STATIC = Path(__file__).resolve().parent.parent / "static"
_CYR = re.compile(r"[А-Яа-яЁё]")
_WORD = r"[0-9A-Za-zА-Яа-яЁё]"
_SPLIT = re.compile(r"(<script[\s\S]*?</script>|<style[\s\S]*?</style>)", re.I)
_TEXT = re.compile(r">([^<>]+)<")
_ATTR = re.compile(r'(placeholder|title|aria-label)="([^"]*)"')

_pairs: list[tuple[str, str]] | None = None
_exact: dict[str, str] | None = None


def _dict() -> list[tuple[str, str]]:
    global _pairs, _exact
    if _pairs is None:
        src = (STATIC / "lang-dict.js").read_text(encoding="utf-8")
        body = src[src.index("`") + 1:src.rindex("`")]
        ps = []
        for ln in body.split("\n"):
            if " ↔ " in ln:
                ru, en = ln.split(" ↔ ", 1)
                ps.append((ru.strip(), en.strip()))
        ps.sort(key=lambda p: -len(p[0]))
        _pairs = ps
        _exact = {ru: en for ru, en in ps}
    return _pairs


def _tr_text(t: str) -> str:
    if not _CYR.search(t):
        return t
    stripped = t.strip()
    if stripped in _exact:
        return t.replace(stripped, _exact[stripped])
    out = t
    for ru, en in _dict():
        if ru not in out:
            continue
        # однословные короткие ключи не подставляем внутрь фразы (иначе смесь RU/EN)
        if " " not in ru and len(ru) < 12:
            continue
        lft = f"(?<!{_WORD})" if re.match(_WORD, ru[0]) else ""
        rgt = f"(?!{_WORD})" if re.match(_WORD, ru[-1]) else ""
        out = re.sub(lft + re.escape(ru) + rgt, lambda m: en, out)
    return out


def translate_html(html: str) -> str:
    _dict()
    parts = _SPLIT.split(html)
    for i, part in enumerate(parts):
        if part.lower().startswith(("<script", "<style")):
            continue
        part = _ATTR.sub(lambda m: f'{m.group(1)}="{_tr_text(m.group(2))}"', part)
        part = _TEXT.sub(lambda m: ">" + _tr_text(m.group(1)) + "<", part)
        parts[i] = part
    return "".join(parts)


_index_cache: tuple[float, str] | None = None


def en_index() -> str:
    global _index_cache
    p = STATIC / "index.html"
    mt = p.stat().st_mtime
    if _index_cache is None or _index_cache[0] != mt:
        _index_cache = (mt, translate_html(p.read_text(encoding="utf-8")))
    return _index_cache[1]


_mod_cache: dict[str, tuple[float, str]] = {}


def en_module(mid: str, html: str, mt: float) -> str:
    c = _mod_cache.get(mid)
    if c is None or c[0] != mt:
        c = (mt, translate_html(html))
        _mod_cache[mid] = c
    return c[1]
