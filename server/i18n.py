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
_frag_re: re.Pattern | None = None
_frag_map: list[str] | None = None
_pats: list[tuple[re.Pattern, list[str]]] | None = None


def _build_patterns(ps: list[tuple[str, str]]) -> list[tuple[re.Pattern, list[str]]]:
    """Клиентские {}-шаблоны ({n}/{}): компилируем и на сервере (логи задач, фичи)."""
    out = []
    for ru, en in ps:
        if "{" not in ru:
            continue
        toks = re.split(r"(\{\}|\{n\})", ru)
        rx = ""
        for idx, t in enumerate(toks):
            last = idx == len(toks) - 1
            if t == "{}":
                rx += r"([^\n]+)" if last else "(.+?)"
            elif t == "{n}":
                rx += r"([0-9]+(?:[.,][0-9]+)?)"
            elif t:
                rx += re.escape(t)
        out.append((re.compile(rx, re.S), re.split(r"(\{\}|\{n\})", en), len(ru)))
    out.sort(key=lambda x: -x[2])
    return [(rx, ep) for rx, ep, _ in out]


def _dict() -> list[tuple[str, str]]:
    global _pairs, _exact, _frag_re, _frag_map, _pats
    if _pairs is None:
        src = (STATIC / "lang-dict.js").read_text(encoding="utf-8")
        body = src[src.index("`") + 1:src.rindex("`")]
        ps = []
        for ln in body.split("\n"):
            if " ↔ " in ln:
                ru, en = ln.split(" ↔ ", 1)
                # «⟷» — экранированная стрелка внутри ключа (как в клиентском lang.js)
                ru, en = ru.replace("\u27f7", "↔").strip(), en.replace("\u27f7", "↔").strip()
                ps.append((ru, en))
        ps.sort(key=lambda p: -len(p[0]))
        _pairs = ps
        _exact = {ru: en for ru, en in ps}
        # один проход альтернансами (длиннейшие раньше): последовательная замена
        # короткими фрагментами ломала совпадение более длинных ключей (смесь RU/EN)
        alts, en_by_idx = [], []
        for ru, en in ps:
            if " " not in ru and len(ru) < 12:  # короткие однословники — только точное совпадение
                continue
            if "{" in ru:
                continue  # клиентские шаблоны {n}/{} сервером не поддерживаются
            lft = f"(?<!{_WORD})" if re.match(_WORD, ru[0]) else ""
            rgt = f"(?!{_WORD})" if re.match(_WORD, ru[-1]) else ""
            alts.append("(" + lft + re.escape(ru) + rgt + ")")
            en_by_idx.append(en)
        _frag_re = re.compile("|".join(alts)) if alts else None
        _frag_map = en_by_idx
        _pats = _build_patterns(ps)
    return _pairs


def _tr_text(t: str) -> str:
    if not _CYR.search(t):
        return t
    stripped = t.strip()
    if stripped in _exact:
        return t.replace(stripped, _exact[stripped])

    def _repl(m: re.Match) -> str:
        for i, g in enumerate(m.groups()):
            if g is not None:
                return _frag_map[i]
        return m.group(0)

    out = _frag_re.sub(_repl, t)
    # {}-шаблоны (логи, тосты): длинные раньше, группы подставляем в перевод
    for rx, ep in _pats:
        def _sub(m: re.Match, ep=ep) -> str:
            s, gi = "", 0
            for part in ep:
                if part in ("{}", "{n}"):
                    gi += 1
                    s += m.group(gi)
                elif part:
                    s += part
            return s
        out = rx.sub(_sub, out)
    return out


def tr_fragment(t: str) -> str:
    """Перевод одной видимой строки (для JSON-API: фичи, названия) — тот же словарь, что и разметка."""
    _dict()
    return _tr_text(t)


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
