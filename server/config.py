"""Редактор конфига: чтение/запись TOML с комментариями, валидация полей."""
from __future__ import annotations

import copy
import datetime
import json
import os
import re
import tomllib
from pathlib import Path

from core.config import DEFAULT_CFG
from core.llm import GIGACHAT_SCOPES

# ---------------------------------------------------------------- конфиг: чтение и запись TOML
def _merge_file(path: Path) -> dict:
    """Значения из файла поверх дефолтов, БЕЗ переменных окружения (для редактора)."""
    cfg = copy.deepcopy(DEFAULT_CFG)
    if path.exists():
        data = tomllib.loads(path.read_text(encoding="utf-8"))
        for k, v in data.items():
            if isinstance(v, dict) and isinstance(cfg.get(k), dict):
                cfg[k].update(v)
            else:
                cfg[k] = v
    return cfg


def _toml_str(s: str) -> str:
    out = []
    for ch in str(s):
        if ch == "\\":
            out.append("\\\\")
        elif ch == '"':
            out.append('\\"')
        elif ch == "\n":
            out.append("\\n")
        elif ch == "\t":
            out.append("\\t")
        elif ch == "\r":
            out.append("\\r")
        elif ord(ch) < 32:
            out.append(f"\\u{ord(ch):04x}")
        else:
            out.append(ch)
    return '"' + "".join(out) + '"'


def _toml_val(v) -> str:
    if isinstance(v, bool):
        return "true" if v else "false"
    if isinstance(v, (int, float)):
        return str(v)
    if isinstance(v, dict):
        return "{ " + ", ".join(f"{k} = {_toml_val(x)}" for k, x in v.items()) + " }"
    if isinstance(v, list):
        return "[" + ", ".join(_toml_val(x) for x in v) + "]"
    return _toml_str(v)


COMMENTS = {
    "email": "обязателен: идёт в User-Agent, Crossref mailto, Unpaywall, NCBI",
    "out": "куда класть pdf/, xml/, index.json, runs/",
    "limit_per_source": "сколько записей брать с каждого источника",
    "download_workers": "параллельных скачиваний (1 — по одному); к одному хосту всё равно по одному соединению",
    "download_timeout": "сек на файл (простой сокета)",
    "download_retries": "попыток на файл (обычные запросы API: 5)",
    "pdf_only": "true: оставлять только статьи с реально скачанным PDF (как --pdf-only)",
    "supplements": "true: докачивать доп. материалы статей (приложения, данные) в supp/<статья>/ (как --supplements)",
    "auto_tags": "true: проставлять скачанным статьям теги по их ключевым словам (как --auto-tags; ручные теги не перетираются)",
    "auto_supp_check": "true: при скачивании автоматически определять наличие доп. материалов (пакетный Europe PMC hasSuppl) — по умолчанию включено",
    "pubmed_pmc": "PubMed ищет ещё и в PMC и качает оттуда OA-PDF (false — выключить)",
    "custom_sites": "свои сайты (создаётся командой `sites add`)",
    "max_downloads": "потолок успешных скачиваний за запуск (--max-downloads; 0 — без потолка: качать все найденные)",
    "folders_by_source": "раскладывать файлы по папкам источников: pdf/<источник>/",
    "presets_file": "пресеты ручного режима (manual --save-preset / --preset)",
    "deepen_rounds": "при --count N: сколько раз углублять поиск, если N PDF ещё не набрано",
    "deepen_limit_cap": "при углублении лимит на источник растёт ×2, но не выше этого значения",
    "cache_ttl": "сколько секунд живут ответы в HTTP-кэше",
    "keys.ncbi": "PubMed: 10 запр./с вместо 3",
    "keys.openalex": "ОБЯЗАТЕЛЕН для OpenAlex (бесплатный)",
    "keys.s2": "Semantic Scholar: без ключа часто 429",
    "keys.core": "ОБЯЗАТЕЛЕН для CORE (бесплатный)",
    "keys.gigachat_client_id": "GigaChat: Client ID из кабинета Sber Studio",
    "keys.gigachat_client_secret": "GigaChat: Client Secret оттуда же; Base64-ключ агент соберёт сам",
    "keys.gigachat": "запасной вариант: готовый ключ авторизации (лучше переменная GIGACHAT_CREDENTIALS)",
    "llm.provider": "none — эвристика без модели (по умолчанию); ollama, openai (LM Studio, llama.cpp server, vLLM) или gigachat (облако Сбера)",
    "llm.base_url": "пусто = адрес по умолчанию для провайдера",
    "llm.model": "для gigachat: GigaChat, GigaChat-Pro, GigaChat-Max, GigaChat-2, GigaChat-2-Pro, GigaChat-2-Max, GigaChat-3-Lightning",
    "llm.num_ctx": "окно контекста Ollama; без него Ollama режет длинный промпт (заметки из .tex)",
    "llm.api_key": "ключ для openai-совместимого сервера; для gigachat лучше пара client_id + client_secret",
    "llm.scope": "версия ключа GigaChat: GIGACHAT_API_PERS (физлица) | GIGACHAT_API_CORP | GIGACHAT_API_B2B (юрлица)",
    "llm.ca_bundle": "PEM сертификата Минцифры для GigaChat, если он не установлен в системе (абсолютный путь, или certs/<файл> относительно корня приложения)",
    "llm.oauth_url": "пусто = https://ngw.devices.sberbank.ru:9443/api/v2/oauth",
    "auto.rounds": "1 = без уточнения плана",
    "auto.llm_filter": "оценка релевантности каждой найденной статьи моделью",
    "auto.notes": "файл(ы) с пометками: .tex, .md, .txt",
    "web.host": "127.0.0.1 — только этот компьютер; другой адрес откроет конфиг и ключи сети",
    "web.port": "порт веб-интерфейса",
    "web.open_browser": "открывать браузер при запуске `litagent web`",
}
SECTION_TITLES = {"keys": "ключи API (необязательно; лучше через переменные окружения)",
                  "llm": "модель для авто-режима: локальная или облачная",
                  "auto": "авто-режим", "web": "веб-интерфейс"}


def dump_toml(cfg: dict) -> str:
    """Сериализует конфиг в TOML с комментариями-подсказками (стандартная библиотека не умеет писать TOML)."""
    now = datetime.datetime.now().isoformat(timespec="seconds")
    lines = [f"# litagent — конфигурация. Сохранено веб-интерфейсом {now}.",
             "# Ключи также можно задавать переменными окружения (NCBI_API_KEY, OPENALEX_API_KEY, S2_API_KEY,",
             "# CORE_API_KEY, GIGACHAT_CLIENT_ID, GIGACHAT_CLIENT_SECRET, GIGACHAT_CREDENTIALS, LITAGENT_EMAIL).", ""]

    def emit(key: str, val, full: str):
        c = COMMENTS.get(full, "")
        lines.append(f"{key} = {_toml_val(val)}" + (f"    # {c}" if c else ""))

    for k, v in cfg.items():
        if not isinstance(v, dict):
            emit(k, v, k)
    for sec in ("keys", "llm", "auto", "web"):
        if not isinstance(cfg.get(sec), dict):
            continue
        lines += ["", f"[{sec}]" + (f"    # {SECTION_TITLES[sec]}" if sec in SECTION_TITLES else "")]
        for k, v in cfg[sec].items():
            emit(k, v, f"{sec}.{k}")
    return "\n".join(lines) + "\n"


def validate_config(data: dict, known_sources: list[str], base: dict | None = None) -> tuple[dict, dict]:
    """Проверяет присланные поля, приводит типы. Неприсланные поля берутся из base (текущий файл) или дефолтов.
    Возвращает (итоговый конфиг, ошибки по полям)."""
    cfg = copy.deepcopy(base if base is not None else DEFAULT_CFG)
    errors: dict[str, str] = {}

    def num(field: str, v, lo, hi, integer=True):
        try:
            n = int(v) if integer else float(v)
        except (TypeError, ValueError):
            errors[field] = "должно быть числом"
            return None
        if not lo <= n <= hi:
            errors[field] = f"допустимо от {lo} до {hi}"
            return None
        return n

    def take(field: str, sec: str | None, key: str, kind):
        """kind — фабричный дефолт (задаёт ожидаемый тип); неприсланное поле сохраняет значение из base."""
        base_val = cfg[sec].get(key, kind) if sec else cfg.get(key, kind)
        src = data.get(sec) if sec else data
        if not isinstance(src, dict) or key not in src or src[key] is None:
            return base_val
        v = src[key]
        if isinstance(kind, bool):
            if isinstance(v, bool):
                return v
            errors[field] = "ожидается true/false"
            return base_val
        if isinstance(kind, (int, float)):
            if isinstance(v, bool):
                errors[field] = "ожидается число"
                return base_val
            n = num(field, v, -(10**9), 10**9, integer=isinstance(kind, int))
            return base_val if n is None else n
        if isinstance(kind, list):
            if isinstance(v, list) and all(isinstance(x, str) for x in v):
                return [x.strip() for x in v if x.strip()]
            errors[field] = "ожидается список строк"
            return base_val
        return str(v)

    for k, kind in DEFAULT_CFG.items():
        if isinstance(kind, dict):
            for sk, skind in kind.items():
                if k == "llm" and sk in ("profiles", "active"):
                    continue                       # профили своих нейросетей — отдельная валидация ниже
                cfg[k][sk] = take(f"{k}.{sk}", k, sk, skind)
        else:
            cfg[k] = take(k, None, k, kind)

    # профили своих нейросетей (OpenAI-совместимые/ollama/gigachat) + выбранный активный
    raw_profiles = (data.get("llm") or {}).get("profiles") if isinstance(data.get("llm"), dict) else None
    profiles = []
    if isinstance(raw_profiles, list):
        for i, pr in enumerate(raw_profiles[:12]):
            if not isinstance(pr, dict):
                errors[f"llm.profiles[{i}]"] = "ожидается объект"
                continue
            prov = str(pr.get("provider") or "openai")
            if prov not in ("ollama", "openai", "gigachat"):
                errors[f"llm.profiles[{i}].provider"] = "ollama, openai или gigachat"
                continue
            name = str(pr.get("name") or "").strip()[:40]
            if not name:
                errors[f"llm.profiles[{i}].name"] = "нужно имя"
                continue
            profiles.append({"name": name, "provider": prov,
                             "base_url": str(pr.get("base_url") or "")[:200],
                             "model": str(pr.get("model") or "")[:80],
                             "api_key": str(pr.get("api_key") or "")[:200]})
    cfg["llm"]["profiles"] = profiles
    active = str((data.get("llm") or {}).get("active") or "") if isinstance(data.get("llm"), dict) else ""
    cfg["llm"]["active"] = active if any(p["name"] == active for p in profiles) else ""

    if not isinstance(cfg["email"], str):
        errors["email"], cfg["email"] = "ожидается строка", ""
    elif cfg["email"] and not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", cfg["email"]):
        errors["email"] = "не похож на e-mail"
    if not isinstance(cfg["out"], str) or not cfg["out"].strip():
        errors["out"] = "папка библиотеки не может быть пустой"
    if not isinstance(cfg["sources"], list):
        errors["sources"], cfg["sources"] = "ожидается список строк", list(DEFAULT_CFG["sources"])
    if not isinstance(cfg["web"]["host"], str) or not cfg["web"]["host"].strip():
        errors["web.host"] = "адрес не может быть пустым"
    for f, lo, hi in (("limit_per_source", 1, 10000), ("max_downloads", 0, 10000), ("download_workers", 1, 64),
                      ("download_timeout", 1, 600), ("download_retries", 0, 10), ("cache_ttl", 0, 10**7),
                      ("deepen_rounds", 0, 100), ("deepen_limit_cap", 1, 100000)):
        if f in errors:
            continue
        if not isinstance(cfg[f], (int, float)) or isinstance(cfg[f], bool):
            errors[f] = "должно быть числом"
        elif not lo <= cfg[f] <= hi:
            errors[f] = f"допустимо от {lo} до {hi}"
    bad = [s for s in cfg["sources"] if s not in known_sources]
    if bad:
        errors["sources"] = "неизвестные источники: " + ", ".join(bad)
    if not cfg["sources"]:
        errors["sources"] = "выберите хотя бы один источник"
    if cfg["llm"]["provider"] not in ("none", "ollama", "openai", "gigachat"):
        errors["llm.provider"] = "none (эвристика), ollama, openai или gigachat"
    if cfg["llm"]["scope"] not in GIGACHAT_SCOPES:
        errors["llm.scope"] = " или ".join(GIGACHAT_SCOPES)
    for f, lo, hi in (("llm.temperature", 0, 2), ("llm.timeout", 1, 3600), ("llm.num_ctx", 512, 10**6),
                      ("auto.rounds", 1, 20), ("auto.min_results", 0, 10000), ("auto.min_score", 0, 10),
                      ("web.port", 1, 65535)):
        sec, key = f.split(".")
        if f in errors:
            continue
        if not isinstance(cfg[sec][key], (int, float)) or isinstance(cfg[sec][key], bool):
            errors[f] = "должно быть числом"
        elif not lo <= cfg[sec][key] <= hi:
            errors[f] = f"допустимо от {lo} до {hi}"
    return cfg, errors
