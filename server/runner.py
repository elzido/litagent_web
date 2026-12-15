"""Внутренний драйвер движка:manual | auto | check | download.

Не пользовательская команда: запускается веб-бэкендом (server.jobs) в подпроцессе
для фоновых задач. Принимает те же флаги, что строит server.state.build_search_argv.
Лог идёт в stdout — его стримит JobManager; отмена — SIGINT (скачанное сохраняется).
"""
from __future__ import annotations

import argparse
import copy
import dataclasses
import json
import os
import re
import shlex
import sys
import time
from pathlib import Path

from core import presets
from core.agent import Agent
from core.config import DEFAULT_CFG, ENV_KEYS, load_config
from core.customsites import DEFAULT_FILE, SiteRegistry
from core.llm import GIGACHAT_SCOPES, LLM, gigachat_key
from core.models import Record, SearchSpec, parse_topic
from core.notes import Notes
from core.planner import auto_search, heuristic_plan, llm_filter, request_plan
from core.policy import Policy
from core.sources import DEFAULT_SOURCES, SOURCE_CLASSES


def log(msg: str = "") -> None:
    print(msg, flush=True)


def _resolve_single_site(cfg: dict, a) -> str | None:
    """--site NAME -> имя единственного сайта; иначе None."""
    site = (getattr(a, "site", None) or "").strip().lower()
    if not site:
        return None
    if getattr(a, "sources", None):
        raise SystemExit("Используйте что-то одно: --site или --sources.")
    reg = SiteRegistry.load(cfg.get("custom_sites") or DEFAULT_FILE)
    mine = [n for n in reg.names() if n not in SOURCE_CLASSES]
    names = list(SOURCE_CLASSES) + mine
    if site not in names:
        why = Policy().forbidden_sources.get(site)
        raise SystemExit(f"Сайт «{site}» недоступен агенту: {why}" if why else
                         f"Нет сайта «{site}». Доступны: {', '.join(names)}")
    return site


def apply_overrides(cfg: dict, a) -> dict:
    for k in ("out", "email"):
        if getattr(a, k, None):
            cfg[k] = getattr(a, k)
    if getattr(a, "sites_file", None):
        cfg["custom_sites"] = a.sites_file
    if getattr(a, "workers", None):
        cfg["download_workers"] = max(1, a.workers)
    if getattr(a, "flat", False):
        cfg["folders_by_source"] = False
    if getattr(a, "no_pmc", False):
        cfg["pubmed_pmc"] = False
    if getattr(a, "count", None) is not None:
        if a.count < 1:
            raise SystemExit("--count должен быть положительным числом.")
        a.pdf_only = True                                 # «N статей» = N реально скачанных PDF
    if cfg.get("pdf_only") and hasattr(a, "pdf_only"):
        a.pdf_only = True
    if getattr(a, "pdf_only", False):
        if getattr(a, "no_download", False):
            raise SystemExit("--pdf-only проверяет наличие PDF скачиванием: уберите --no-download.")
        a.oa_only = True                                  # источники сразу сузят выдачу до открытого доступа
    one = _resolve_single_site(cfg, a)
    if one:
        cfg["sources"] = [one]
    elif getattr(a, "sources", None):
        cfg["sources"] = [s.strip() for s in a.sources.split(",") if s.strip()]
    else:                                   # свои включённые сайты подключаются сами, если источники не заданы явно
        reg = SiteRegistry.load(cfg.get("custom_sites") or DEFAULT_FILE)
        cfg["sources"] = list(cfg["sources"]) + [n for n in reg.enabled_names()
                                                 if n not in cfg["sources"] and n not in SOURCE_CLASSES]
    if getattr(a, "max_downloads", None) is not None:
        if a.max_downloads < 0:
            raise SystemExit("--max-downloads не может быть отрицательным (0 — без потолка).")
        cfg["max_downloads"] = a.max_downloads
    if getattr(a, "supplements", False):
        cfg["supplements"] = True
    if getattr(a, "auto_tags", False):
        cfg["auto_tags"] = True
    if getattr(a, "count", None) is not None:
        cfg["max_downloads"] = a.count
    if getattr(a, "deepen_rounds", None) is not None:
        cfg["deepen_rounds"] = max(0, a.deepen_rounds)
    qb = os.environ.get("LITAGENT_QUOTA_BYTES")
    if qb:
        try:
            cfg["quota_bytes"] = int(qb)               # потолок хранилища пользователя (режим аккаунтов)
        except ValueError:
            pass
    return cfg


def table(records, n=15) -> None:
    for i, r in enumerate(records[:n], 1):
        oa = {True: "OA", False: "--", None: "? "}[r.is_oa]
        sc = f" s={r.score:.0f}" if r.score is not None else ""
        log(f"  {i:>2}. {oa} [{','.join(r.sources)}]{sc} {r.short()}")
    if len(records) > n:
        log(f"  … ещё {len(records) - n}")


def need_email(cfg: dict) -> bool:
    if cfg.get("email"):
        return True
    log("Нужен контактный e-mail (litagent.toml или LITAGENT_EMAIL): "
        "его требуют Crossref/Unpaywall/NCBI, и он нужен для вежливого User-Agent.")
    return False


def run_params(a, cfg, specs, names, mode, goal=None) -> dict:
    """Параметры запуска для отчёта runs/<id>/run.json: темы, источники, годы, лимиты, режимы + команда целиком."""
    flags = {f: True for f in ("oa_only", "title_only", "strict", "pdf_only", "no_download", "no_pmc", "flat",
                               "supplements", "auto_tags") if getattr(a, f, False)}
    nums = {k: v for k, v in (("limit", getattr(a, "limit", None) or cfg.get("limit_per_source")),
                              ("year_from", getattr(a, "year_from", None)),
                              ("year_to", getattr(a, "year_to", None)),
                              ("count", getattr(a, "count", None)),
                              ("max_downloads", cfg.get("max_downloads")),
                              ("workers", cfg.get("download_workers")),
                              ("deepen_rounds", cfg.get("deepen_rounds"))) if v not in (None, "")}
    p = {"mode": mode, "sources": list(names), "flags": flags, "nums": nums,
         "topics": [sp.label for sp in specs if getattr(sp, "label", "")] or [sp.describe() for sp in specs],
         "cli": "litagent " + " ".join(shlex.quote(x) for x in sys.argv[1:])}
    if goal:
        p["goal"] = goal
    try:                                        # запуск из веб-морды: форма богаче, чем argv (--count, группы…)
        wp = json.loads(os.environ.get("LITAGENT_WEB_PARAMS") or "{}")
        if isinstance(wp, dict):
            wp["web"] = True
            p = {**wp, **p}
    except ValueError:
        pass
    return p


def finish_and_report(agent: Agent, mode: str, specs, records, args, cfg, extra=None, more=None) -> int:
    try:
        return _finish_and_report(agent, mode, specs, records, args, cfg, extra, more)
    except KeyboardInterrupt:
        # прерванный запуск тоже остаётся в отчёте: параметры, запросы и всё, что успело скачаться
        log(f"Отчёт прерванного запуска: {agent.write_partial_report(mode, specs, records)}")
        raise


def _finish_and_report(agent: Agent, mode: str, specs, records, args, cfg, extra=None, more=None) -> int:
    counts = None
    records = agent.rank(records)
    log(f"\nУникальных записей: {len(records)}")
    table(records)
    extra = dict(extra or {})
    pdf_only = getattr(args, "pdf_only", False)
    supplements = bool(cfg.get("supplements"))
    unlimited = int(cfg["max_downloads"]) <= 0
    if records and not args.no_download:
        log(f"\nСкачивание (" + ("без потолка — все найденные " if unlimited else f"до {cfg['max_downloads']} ")
            + ("статей с полным PDF" if pdf_only else "файлов")
            + (", с доп. материалами" if supplements else "") + ", только легальные OA-копии):")
        t0, st0 = time.monotonic(), dict(agent.client.stats)
        if getattr(args, "count", None) is not None or unlimited:   # докачка: углублять поиск, пока не наберётся N PDF (0 — пока не кончатся)
            counts, records = agent.download_until(records, cfg["max_downloads"], args.oa_only,
                                                   True if getattr(args, "count", None) is not None else pdf_only,
                                                   more, int(cfg.get("deepen_rounds", 5)), supplements)
            if getattr(args, "count", None) is not None:
                extra["target"] = {"requested": args.count, "reached": counts["pdf"] + counts["exists"], "candidates": len(records)}
                if extra["target"]["reached"] < args.count:
                    log(f"⚠ Набрано {extra['target']['reached']} из {args.count} PDF: доступные источники исчерпаны или достигнут "
                        f"предел углубления. Добавьте источники, расширьте тему/годы или увеличьте --deepen-rounds.")
            else:
                extra["unlimited"] = {"downloaded": counts["pdf"] + counts["exists"], "candidates": len(records)}
        else:
            counts = agent.download(records, cfg["max_downloads"], args.oa_only, pdf_only, supplements)
        st1 = agent.client.stats
        log(f"\nИтог скачивания: {counts}")
        if counts.get("supp"):
            log(f"Доп. материалы: {counts['supp']} файлов в supp/")
        log(f"Скачивание заняло {time.monotonic() - t0:.0f} с (потоков: {agent.workers}; запросов: "
            f"{st1['requests'] - st0['requests']}, повторов: {st1['retries'] - st0['retries']})")
        if agent.lib.by_source:
            per = agent.lib.by_source_counts()
            if per:
                log("PDF в библиотеке по источникам: " + ", ".join(f"{k}: {v}" for k, v in per.items()))
        if pdf_only:                                       # в результате остаются только статьи с PDF
            keep = [r for r in records if r.status in ("pdf", "exists")]
            ids = {id(r) for r in keep}
            dropped = [r for r in records if id(r) not in ids]
            extra["pdf_only"] = {"with_pdf": len(keep), "dropped": len(dropped),
                                 "no_pdf": counts["no_pdf"] + counts["failed"], "not_checked": sum(1 for r in dropped if not r.status),
                                 "dropped_titles": [f"{r.status or 'not_checked'}: {r.title[:100]}" for r in dropped][:200]}
            log(f"С доступным PDF: {len(keep)} из {len(records)} найденных (без PDF/ошибка: {extra['pdf_only']['no_pdf']}, "
                f"не проверялось: {extra['pdf_only']['not_checked']}; остальные отброшены как не-OA).")
            records = keep
    run_dir = agent.finish(mode, specs, records, {"downloads": counts, **extra})
    log(f"Библиотека: {agent.lib.root}  |  отчёт запуска: {run_dir}")
    if records and args.no_download:
        log("Список сохранён. Скачать выбранные статьи можно в веб-интерфейсе: Запуски → «Найденные статьи».")
    return 0


def make_deepener(agent: Agent, specs, names, limit: int, cfg: dict, post=None):
    """more(round): повторяет поиск с лимитом на источник ×2 на каждом раунде (не выше deepen_limit_cap)."""
    cap = max(limit, int(cfg.get("deepen_limit_cap", 1000)))
    prev = [limit]

    def more(rnd: int):
        new_limit = min(limit * 2 ** rnd, cap)
        if new_limit <= prev[0]:
            return []                                      # глубже источники не отдадут
        prev[0] = new_limit
        log(f"  лимит на источник: {new_limit}")
        recs = agent.rank(agent.search(specs, names, new_limit))
        return post(recs) if post else recs
    return more


# ------------------------------------------------------------------ manual
def cmd_manual(a) -> int:
    cfg = load_config(a.config)
    pfile = a.presets_file or cfg.get("presets_file") or presets.DEFAULT_FILE
    if a.save_preset:
        presets.check_name(a.save_preset)                 # ошибку в имени лучше показать до поиска
    if a.preset:
        a = presets.apply(a, presets.get(pfile, a.preset))
        log(f"Пресет «{a.preset}» ({pfile}) применён; параметры из формы главнее.")
    snap = presets.snapshot(a) if a.save_preset else None        # до apply_overrides: он дописывает производные флаги
    cfg = apply_overrides(cfg, a)
    common = dict(year_from=a.year_from, year_to=a.year_to, open_access=a.oa_only,
                  title_only=a.title_only, strict=a.strict, arxiv_cats=a.arxiv_cat or [])
    raw = {}
    for item in a.raw or []:
        k, _, v = item.partition("=")
        if not v:
            raise SystemExit(f"--raw ожидает ИСТОЧНИК=ЗАПРОС, получено: {item}")
        raw[k.strip()] = v.strip()
    topics = list(a.query or [])
    if a.topics_file:
        topics += [ln.strip() for ln in Path(a.topics_file).read_text(encoding="utf-8").splitlines()
                   if ln.strip() and not ln.lstrip().startswith("#")]
    extra_groups = [g for g in (parse_topic(x).groups[0] if parse_topic(x).groups else None for x in (a.group or [])) if g]
    extra_excl = [t for x in (a.exclude or []) for t in parse_topic("-" + x).exclude]
    specs: list[SearchSpec] = []
    for t in topics or ([""] if extra_groups else []):
        s = parse_topic(t, **common)
        s.groups += copy.deepcopy(extra_groups)
        s.exclude += extra_excl
        s.raw = dict(raw)
        if s.groups:
            specs.append(s)
    if not specs:
        raise SystemExit("Не задан запрос: используйте -q \"термин1; термин2|синоним; -исключить\" или --group")
    if snap is not None:
        existed = presets.save(pfile, a.save_preset, snap, a.preset_desc or "")
        log(f"Пресет «{a.save_preset}» {'обновлён' if existed else 'сохранён'} в {pfile}.")
    agent = Agent(cfg, log)
    names = agent.check_sources(cfg["sources"])
    if a.dry_run:
        for q in agent.build_queries(specs, names):
            log(f"[{q['source']}] {q['spec']}\n    {q['query']}" + (f"\n    {q['extra']}" if q.get("extra") else ""))
        return 0
    if not need_email(cfg) or not names:
        return 2
    agent.begin_run("manual", specs, run_params(a, cfg, specs, names, "manual"))
    limit = a.limit or cfg["limit_per_source"]
    log(f"Ручной режим: {len(specs)} запрос(ов), источники: {', '.join(names)}, лимит {limit}/источник")
    try:
        records = agent.search(specs, names, limit)
        agent.track_found(records)                               # candidates.json — даже если скачивание прервут
    except KeyboardInterrupt:
        agent.write_partial_report("manual", specs, [])          # параметры и запросы сохранятся даже при отмене на поиске
        raise
    more = make_deepener(agent, specs, names, limit, cfg)
    return finish_and_report(agent, "manual", specs, records, a, cfg, more=more)


# ------------------------------------------------------------------ auto
def gigachat_auth(cfg: dict) -> str | None:
    """Ключ авторизации GigaChat: из пары Client ID + Client Secret или готовый ключ."""
    k, c = cfg["keys"], cfg["llm"]
    cid, sec = k.get("gigachat_client_id") or "", k.get("gigachat_client_secret") or ""
    if cid and sec:
        return gigachat_key(cid, sec)
    if cid or sec:
        raise SystemExit("GigaChat: заполните оба поля — gigachat_client_id и gigachat_client_secret "
                         "(или уберите их и задайте готовый ключ gigachat / GIGACHAT_CREDENTIALS).")
    return c.get("api_key") or k.get("gigachat") or None


def make_llm(cfg: dict, a) -> LLM | None:
    if a.no_llm:
        return None
    c = cfg["llm"]
    # активный профиль «своей нейросети» перекрывает встроенные поля
    prof = None
    if not a.llm_provider:
        act = c.get("active") or ""
        prof = next((p for p in c.get("profiles", []) if p.get("name") == act), None)
    provider = a.llm_provider or (prof["provider"] if prof else c["provider"])
    if provider == "none":                      # эвристика по умолчанию: локальную модель сервер не тянет
        return None
    base_url = a.llm_url or (prof.get("base_url") if prof else c["base_url"]) or None
    model = a.model or (prof.get("model") if prof else c["model"])
    api_key = (prof.get("api_key") if prof else None) or (gigachat_auth(cfg) if provider == "gigachat" else c.get("api_key") or None)
    llm = LLM(provider, base_url, model,
              float(c["temperature"]), int(c["timeout"]), api_key, int(c.get("num_ctx") or 8192),
              scope=getattr(a, "gigachat_scope", None) or c.get("scope") or "GIGACHAT_API_PERS",
              ca_bundle=getattr(a, "gigachat_ca_bundle", None) or c.get("ca_bundle") or None,
              oauth_url=c.get("oauth_url") or None)
    if not llm.ping():
        if provider == "gigachat":
            log("⚠ GigaChat недоступна. Проверьте ключ авторизации, scope, сеть и сертификат Минцифры "
                "([llm] ca_bundle). Продолжаю с эвристикой.")
        else:
            log(f"⚠ Локальная LLM не отвечает ({llm.provider} @ {llm.base_url}). "
                f"Проверьте адрес сервера модели в конфиге. Продолжаю с эвристикой.")
        return None
    return llm


def cmd_auto(a) -> int:
    cfg = apply_overrides(load_config(a.config), a)
    goal = a.goal or (Path(a.goal_file).read_text(encoding="utf-8").strip() if a.goal_file else "")
    if not goal:
        raise SystemExit("Укажите цель поиска.")
    note_paths = list(a.notes or cfg["auto"].get("notes") or [])
    for p in note_paths:
        if not Path(p).exists():
            raise SystemExit(f"Файл заметок не найден: {p}")
    notes = Notes.load(*note_paths)
    log(f"Заметки: файлов {len(note_paths)}, систем в карточках {len(notes.systems)}, "
        f"общих пометок {len(notes.global_notes)}, AGENT-строк {len(notes.agent_lines)}")
    agent = Agent(cfg, log)
    names = agent.check_sources(cfg["sources"])
    defaults = {"year_from": a.year_from, "year_to": a.year_to, "open_access": a.oa_only,
                "title_only": a.title_only, "strict": a.strict, "limit": a.limit}
    llm = make_llm(cfg, a)
    if a.dry_run:
        try:
            plan = request_plan(llm, agent.policy, notes, goal, names, defaults) if llm else heuristic_plan(goal, names, defaults)
        except Exception as e:  # noqa: BLE001
            log(f"LLM не дала план ({e}); эвристика")
            plan = heuristic_plan(goal, names, defaults)
        log(f"План [{plan.source}]: {plan.rationale}\n{json.dumps(plan.raw_plan, ensure_ascii=False, indent=2)}")
        for n in agent.check_sources(plan.sources):
            log(f"[{n}] {agent.sources[n].query_for(plan.spec)}")
        return 0
    if not need_email(cfg) or not names:
        return 2
    agent.begin_run("auto", [], run_params(a, cfg, [], names, "auto", goal))
    au = cfg["auto"]
    try:
        records, specs, plan_log = auto_search(agent, llm, notes, goal, names, defaults,
                                               rounds=a.rounds or au["rounds"], min_results=a.min_results or au["min_results"], log=log)
    except KeyboardInterrupt:
        agent.write_partial_report("auto", [], [])
        raise
    agent.track_found(records)                                   # кандидаты до фильтра LLM — все найденные статьи
    agent.update_run({"specs": [dataclasses.asdict(s) for s in specs], "rounds": plan_log,
                      "topics": [s.label for s in specs if s.label] or [s.describe() for s in specs]})
    if llm and (a.llm_filter or au.get("llm_filter")) and records:
        thr = a.min_score if a.min_score is not None else au["min_score"]
        log(f"\nФильтр релевантности LLM (порог {thr}) для {len(records)} записей…")
        before = len(records)
        records = llm_filter(llm, goal, records, float(thr), log=log)
        log(f"  оставлено {len(records)} из {before}")
    more = None
    if getattr(a, "count", None) is not None or int(cfg["max_downloads"]) <= 0:
        last = plan_log[-1]["round"] if plan_log else None            # углубляем то, что реально сработало в последнем раунде
        used = list(dict.fromkeys(e["source"] for e in agent.runlog
                                  if e.get("round") == last and "error" not in e and "skipped" not in e)) or names
        post = None
        if llm and (a.llm_filter or au.get("llm_filter")):
            thr = a.min_score if a.min_score is not None else au["min_score"]
            post = lambda recs: llm_filter(llm, goal, recs, float(thr), log=log)          # noqa: E731
        more = make_deepener(agent, specs[-1:], used, a.limit or cfg["limit_per_source"], cfg, post)
    return finish_and_report(agent, "auto", specs, records, a, cfg, {"goal": goal, "rounds": plan_log}, more=more)


# ------------------------------------------------------------------ check
def cmd_check(a) -> int:
    cfg = apply_overrides(load_config(a.config), a)
    if not need_email(cfg):
        return 2
    agent = Agent(cfg, log)
    spec = parse_topic("machine learning")
    bad = 0
    for n in agent.check_sources(cfg["sources"]):
        ok, why = agent.sources[n].available()
        if not ok:
            log(f"[{n:<16}] SKIP  {why}")
            continue
        try:
            recs, info = agent.sources[n].search(spec, 1)
            log(f"[{n:<16}] OK    найдено {info.get('found')}, первая: {recs[0].title[:60] if recs else '-'}")
        except Exception as e:  # noqa: BLE001
            bad += 1
            log(f"[{n:<16}] FAIL  {type(e).__name__}: {str(e)[:140]}")
    c = cfg["llm"]
    if c["provider"] == "none":
        log("[LLM none        ] эвристика (без модели)")
    else:
        api_key = gigachat_auth(cfg) if c["provider"] == "gigachat" else c.get("api_key") or None
        llm = LLM(c["provider"], c["base_url"] or None, c["model"], api_key=api_key,
                  scope=c.get("scope") or "GIGACHAT_API_PERS", ca_bundle=c.get("ca_bundle") or None,
                  oauth_url=c.get("oauth_url") or None)
        log(f"[LLM {llm.provider:<11}] {'OK' if llm.ping() else 'недоступна'} ({llm.base_url}, модель {llm.model})")
    return 1 if bad else 0


# ------------------------------------------------------------------ выборочное скачивание из запуска
def parse_selection(answer: str, n: int) -> tuple[list[int], list[str]]:
    """Разбор выбора статей: «все» — все; «нет»/0 — ничего; иначе номера (1,3) и диапазоны (2-4)."""
    a = answer.strip().lower()
    if a in ("", "все", "всё", "all", "*"):
        return list(range(n)), []
    if a in ("нет", "0", "none", "-"):
        return [], []
    idx, bad = set(), []
    for tok in re.split(r"[,\s;]+", a):
        if not tok:
            continue
        m = re.fullmatch(r"(\d+)-(\d+)", tok)
        nums = range(int(m.group(1)), int(m.group(2)) + 1) if m else ([int(tok)] if tok.isdigit() else None)
        if nums is None:
            bad.append(tok)
            continue
        for x in nums:
            (idx.add(x - 1) if 1 <= x <= n else bad.append(str(x)))
    return sorted(idx), bad


def load_run_candidates(root: Path, run_id: str) -> list[dict]:
    """candidates.json запуска: полный список найденных статей, включая не скачанные."""
    if not re.fullmatch(r"\d{8}-\d{6}", run_id or ""):
        raise SystemExit(f"Неверный идентификатор запуска: {run_id!r} (ожидается вид 20261122-120000).")
    d = root / "runs" / run_id
    f = d / "candidates.json"
    if not f.exists():
        raise SystemExit(f"У запуска {run_id} нет candidates.json. Повторите поиск, чтобы получить список.")
    try:
        data = json.loads(f.read_text(encoding="utf-8"))
    except ValueError as e:
        raise SystemExit(f"candidates.json запуска {run_id} повреждён: {e}") from None
    if not isinstance(data, list):
        raise SystemExit(f"candidates.json запуска {run_id}: ожидался список записей.")
    return data


def cmd_download(a) -> int:
    cfg = load_config(a.config)
    if a.out:
        cfg["out"] = a.out
    if a.workers:
        cfg["download_workers"] = max(1, a.workers)
    root = Path(cfg["out"])
    entries = load_run_candidates(root, a.run)
    records = [Record.from_dict(e) for e in entries]
    if not records:
        log(f"В запуске {a.run} нет найденных статей.")
        return 0
    if a.all:
        chosen = list(range(len(records)))
    elif a.select:
        chosen, bad = parse_selection(a.select, len(records))
        if bad:
            raise SystemExit(f"Не понял номера: {', '.join(bad)} (всего статей: {len(records)}).")
    else:
        raise SystemExit("Нужен выбор: --select 1,3,5-8 или --all.")
    if not chosen:
        log("Ничего не выбрано — ничего не скачиваю.")
        return 0
    picked = [records[i] for i in chosen]
    if not need_email(cfg):
        return 2
    agent = Agent(cfg, log)
    log(f"\nСкачиваю выбранные статьи ({len(picked)} из {len(records)}), только легальные OA-копии:")
    counts = agent.download(picked, 0, a.oa_only, a.pdf_only, a.supplements or bool(cfg.get("supplements")))
    log(f"\nИтог: {counts}")
    # обновляем статусы в отчёте запуска: список остаётся актуальным для повторного выбора
    for i in chosen:
        entries[i]["status"] = records[i].status
        entries[i]["file"] = records[i].file
    (root / "runs" / a.run / "candidates.json").write_text(
        json.dumps(entries, ensure_ascii=False, indent=1), encoding="utf-8")
    agent.lib.save()
    log(f"Библиотека: {agent.lib.root}  |  отчёт запуска: {root / 'runs' / a.run}")
    return 0


# ------------------------------------------------------------------ разбор аргументов (внутренний, без справки)
def _common(p: argparse.ArgumentParser) -> None:
    for flag in ("--config", "--out", "--sites-file", "--email", "--sources", "--site", "--topics-file",
                 "--goal-file", "--presets-file", "--llm-url", "--model", "--gigachat-ca-bundle"):
        p.add_argument(flag)
    for flag in ("--limit", "--year-from", "--year-to", "--workers", "--max-downloads",
                 "--deepen-rounds", "--rounds", "--min-results"):
        p.add_argument(flag, type=int)
    p.add_argument("-n", "--count", type=int)
    p.add_argument("--min-score", type=float)
    for flag in ("--no-pmc", "--oa-only", "--title-only", "--strict", "--no-download", "--pdf-only",
                 "--supplements", "--auto-tags", "--dry-run", "--flat", "--no-llm", "--llm-filter"):
        p.add_argument(flag, action="store_true")
    p.add_argument("--llm-provider", choices=["none", "ollama", "openai", "gigachat"])
    p.add_argument("--gigachat-scope", choices=list(GIGACHAT_SCOPES))


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(prog="server.runner", add_help=False)
    sub = p.add_subparsers(dest="cmd", required=True)
    m = sub.add_parser("manual", add_help=False)
    _common(m)
    m.add_argument("-q", "--query", action="append")
    m.add_argument("--group", action="append")
    m.add_argument("--exclude", action="append")
    m.add_argument("--raw", action="append")
    m.add_argument("--arxiv-cat", action="append")
    m.add_argument("--preset")
    m.add_argument("--save-preset")
    m.add_argument("--preset-desc")
    m.set_defaults(fn=cmd_manual)
    au = sub.add_parser("auto", add_help=False)
    _common(au)
    au.add_argument("goal", nargs="?")
    au.add_argument("--notes", action="append")
    au.set_defaults(fn=cmd_auto)
    c = sub.add_parser("check", add_help=False)
    _common(c)
    c.set_defaults(fn=cmd_check)
    dw = sub.add_parser("download", add_help=False)
    dw.add_argument("--run", required=True)
    dw.add_argument("--select")
    dw.add_argument("--all", action="store_true")
    dw.add_argument("--oa-only", action="store_true")
    dw.add_argument("--pdf-only", action="store_true")
    dw.add_argument("--supplements", action="store_true")
    dw.add_argument("--workers", type=int)
    dw.add_argument("--config")
    dw.add_argument("--out")
    dw.set_defaults(fn=cmd_download)
    return p


def main(argv=None) -> int:
    a = build_parser().parse_args(argv)
    try:
        return a.fn(a)
    except KeyboardInterrupt:
        log("\nПрервано. Скачанное сохранено; повторный запуск пропустит уже скачанное.")
        return 130


if __name__ == "__main__":
    sys.exit(main())
