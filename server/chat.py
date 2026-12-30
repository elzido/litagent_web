"""Диалог поиска: архив тредов у аккаунта, один запрос = цель + параметры, отчёты сообщениями."""
from __future__ import annotations

import json
import os
import re
import time
from pathlib import Path

from .jobs import ApiError

CHAT_MAX = 400          # сообщений в треде (хвост)
THREADS_MAX = 50        # тредов в архиве
YEAR_RE = re.compile(r"\b(19|20)\d{2}\b")
SOURCE_ALIASES = {"semantic_scholar": "semanticscholar", "semantic scholar": "semanticscholar",
                  "s2": "semanticscholar", "europe_pmc": "europepmc", "europe pmc": "europepmc",
                  "open_alex": "openalex", "pub_med": "pubmed"}


def _heuristic_params(text: str) -> dict:
    """Параметры из текста без LLM: годы, OA, число PDF, «только найти»."""
    p: dict = {}
    t = text.lower()
    years = [int(y) for y in YEAR_RE.findall(text)]
    rng = re.search(r"\b((?:19|20)\d{2})\s*[-–—]\s*((?:19|20)\d{2})\b", text)
    if rng:
        p["year_from"], p["year_to"] = int(rng.group(1)), int(rng.group(2))
    elif len(years) == 1:
        p["year_from"] = p["year_to"] = years[0]
    if re.search(r"только\s+oa|open\s+access|открыт\w*\s+доступ", t):
        p["oa_only"] = True
    if re.search(r"только\s+найти|без\s+скачивания|ничего\s+не\s+скачивай", t):
        p["no_download"] = True
    # количество: «скачай/найди N …» или «N PDF/статей/…» → ровно N (count) и потолок N
    m = re.search(r"(?:скачай|скачать|загрузи|найди|найти|подбери|собери|нужно|надо)\s*(?:ровно\s*)?(\d+)", t)
    if not m:
        m = re.search(r"(\d+)\s*(?:pdf|пдф|статей|статьи|статью|публикаций|работ|papers)", t)
    if m:
        n = int(m.group(1))
        if 0 < n <= 500:
            p["count"] = n
            p["max_downloads"] = n
    return p


class ChatDomain:
    """Миксин WebApp: диалог поиска (архив тредов, запросы, фиксация отчётов)."""

    def _chat_file(self):
        return self.cwd / "chat.json"

    def _load_doc(self) -> dict:
        try:
            d = json.loads(self._chat_file().read_text(encoding="utf-8"))
        except (OSError, ValueError):
            d = None
        if not isinstance(d, dict) or not isinstance(d.get("threads"), list):
            # совместимость со старым форматом (плоский список сообщений)
            old = d if isinstance(d, list) else []
            d = {"threads": ([{"id": "t0", "title": "Диалог", "created": int(time.time()),
                               "updated": int(time.time()), "messages": old}] if old else []),
                 "active": "t0" if old else None}
        # фантомы: пустые неактивные треды в архив не попадают
        d["threads"] = [t for t in d["threads"] if t.get("messages") or t["id"] == d.get("active")]
        return d

    def _save_doc(self, doc: dict) -> None:
        doc["threads"] = [t for t in doc["threads"] if t.get("messages") or t["id"] == doc.get("active")]
        doc["threads"] = doc["threads"][-THREADS_MAX:]
        for t in doc["threads"]:
            t["messages"] = t.get("messages", [])[-CHAT_MAX:]
        tmp = self._chat_file().with_suffix(".tmp")
        tmp.write_text(json.dumps(doc, ensure_ascii=False, indent=1), encoding="utf-8")
        os.replace(tmp, self._chat_file())

    def _threads_summary(self, doc: dict) -> list:
        return [{"id": t["id"], "title": t.get("title", ""), "created": t.get("created", 0),
                 "updated": t.get("updated", 0), "count": len(t.get("messages", []))}
                for t in doc["threads"]]

    def _active(self, doc: dict, create_title: str | None = None) -> dict | None:
        th = next((t for t in doc["threads"] if t["id"] == doc.get("active")), None)
        if th is None and create_title is not None:
            th = {"id": "t" + os.urandom(4).hex(), "title": create_title[:60] or "Диалог",
                  "created": int(time.time()), "updated": int(time.time()), "messages": []}
            doc["threads"].append(th)
            doc["active"] = th["id"]
        return th

    def _append(self, doc: dict, th: dict, msg: dict) -> dict:
        msg = {"id": f"m{int(time.time() * 1000)}{len(th['messages'])}", "ts": int(time.time()), **msg}
        th["messages"].append(msg)
        th["updated"] = int(time.time())
        self._save_doc(doc)
        return msg

    def _settle_stale_progress(self, doc: dict) -> None:
        """Прогресс-сообщения задач, которые уже не идут (в т.ч. после рестарта сервера),
        в ленте не остаются: есть результат запуска — становится отчётом, пустая — удаляется."""
        changed = False
        uid = self._uid()
        for th in doc["threads"]:
            keep, touched = [], False
            for m in th["messages"]:
                if m.get("kind") == "progress" and m.get("job"):
                    try:
                        j = self.jobs.get(m["job"], uid)
                    except ApiError:
                        j = None
                    if j is None or j.state != "running":
                        touched = changed = True
                        if j is not None and getattr(j, "run_dir", None):
                            m["kind"] = "report"       # запуск состоялся — показываем отчёт
                            m["run"] = Path(j.run_dir).name
                            m["text"] = "Задача завершена."
                            m.pop("job", None)
                            keep.append(m)
                        continue                        # пустая «задача…» — убрать из ленты
                keep.append(m)
            if touched:
                th["messages"] = keep
                th["updated"] = int(time.time())
        if changed:
            self._save_doc(doc)

    def get_chat(self) -> dict:
        doc = self._load_doc()
        self._settle_stale_progress(doc)
        th = self._active(doc)
        return {"messages": th["messages"] if th else [], "threads": self._threads_summary(doc),
                "active": doc.get("active")}

    def post_chat_new(self) -> dict:
        doc = self._load_doc()
        cur = self._active(doc)
        if cur is not None and not cur["messages"]:
            return {"thread": cur["id"], "messages": [], "threads": self._threads_summary(doc), "active": cur["id"]}
        th = {"id": "t" + os.urandom(4).hex(), "title": "Новый диалог",
              "created": int(time.time()), "updated": int(time.time()), "messages": []}
        doc["threads"].append(th)
        doc["active"] = th["id"]
        self._save_doc(doc)
        return {"thread": th["id"], "messages": [], "threads": self._threads_summary(doc), "active": th["id"]}

    def post_chat_delete(self, data: dict) -> dict:
        doc = self._load_doc()
        tid = data.get("id")
        th = next((t for t in doc["threads"] if t["id"] == tid), None)
        if not th:
            raise ApiError(404, "Нет такого диалога в архиве.")
        doc["threads"] = [t for t in doc["threads"] if t["id"] != tid]
        if doc.get("active") == tid:
            doc["active"] = doc["threads"][-1]["id"] if doc["threads"] else None
        self._save_doc(doc)
        act = self._active(doc)
        return {"threads": self._threads_summary(doc), "active": doc.get("active"),
                "messages": act["messages"] if act else []}

    def post_chat_switch(self, data: dict) -> dict:
        doc = self._load_doc()
        tid = data.get("id")
        th = next((t for t in doc["threads"] if t["id"] == tid), None)
        if not th:
            raise ApiError(404, "Нет такого диалога в архиве.")
        doc["active"] = tid
        self._save_doc(doc)
        self._settle_stale_progress(doc)
        return {"active": tid, "messages": th["messages"], "threads": self._threads_summary(doc)}

    def post_chat_clear(self) -> dict:
        doc = self._load_doc()
        th = self._active(doc)
        if th:
            th["messages"] = []
            th["updated"] = int(time.time())
            self._save_doc(doc)
        return {"messages": [], "threads": self._threads_summary(doc), "active": doc.get("active")}

    def post_chat_append(self, data: dict) -> dict:
        """Сообщение ассистента без запуска поиска: прогресс задачи скачивания, заметки."""
        kind = data.get("kind") or "note"
        if kind not in ("progress", "note", "error"):
            raise ApiError(400, "kind: progress|note|error.")
        doc = self._load_doc()
        th = self._active(doc, create_title="Диалог")
        return {"message": self._append(doc, th, {"role": "assistant", "kind": kind,
                                                 "text": str(data.get("text") or "")[:500],
                                                 "job": data.get("job"), "run": data.get("run")})}

    def post_chat_finish(self, data: dict) -> dict:
        """Задача дошла до конца: прогресс-сообщение становится отчётом (или ошибкой)."""
        jid = data.get("job")
        doc = self._load_doc()
        for th in doc["threads"]:
            for m in th["messages"]:
                if m.get("job") == jid and m.get("kind") == "progress":
                    m["kind"] = "report" if data.get("run") else "error"
                    m["run"] = data.get("run")
                    m["text"] = str(data.get("text") or "")[:500]
                    steps = data.get("steps")
                    if isinstance(steps, list):
                        m["steps"] = [str(s)[:300] for s in steps[:80] if isinstance(s, str)]
                    th["updated"] = int(time.time())
                    self._save_doc(doc)
                    return {"message": m}
        raise ApiError(404, "Нет сообщения прогресса с такой задачей.")

    def _extract_params(self, text: str) -> dict:
        """Авто-режим: LLM вытаскивает цель и явно названные параметры; без LLM — эвристика."""
        params = _heuristic_params(text)
        c = self.cfg()["llm"]
        if c["provider"] == "none":
            return params
        try:
            llm = self._llm_client()
            d = llm.chat_json(
                "You convert a literature-search request into ONE JSON object: "
                '{"goal": "...", "year_from": n, "year_to": n, "limit": n, "count": n, "max_downloads": n, '
                '"oa_only": bool, "pdf_only": bool, "no_download": bool, "sources": ["pubmed", ...]}. '
                "Include ONLY fields the user explicitly stated; goal = concise search topic. "
                "If the user asks for N papers/articles/PDFs (find or download), set count=N AND max_downloads=N "
                "(count = exact number of PDFs to download). limit is a per-source fetch cap, not a total. "
                "sources only from: pubmed, europepmc, arxiv, openalex, crossref, semanticscholar, core, doaj.",
                text)
        except Exception:  # noqa: BLE001 — LLM не ответил: работаем с эвристикой и умолчаниями
            return params
        if not isinstance(d, dict):
            return params
        for k in ("year_from", "year_to", "limit", "count", "max_downloads"):
            if isinstance(d.get(k), int):
                params[k] = d[k]
        for k in ("oa_only", "pdf_only", "no_download"):
            if isinstance(d.get(k), bool):
                params[k] = d[k]
        if isinstance(d.get("sources"), list) and d["sources"]:
            params["sources"] = [str(s) for s in d["sources"]][:12]
        if isinstance(d.get("goal"), str) and d["goal"].strip():
            params["goal"] = d["goal"].strip()[:500]
        return params

    def _norm_sources(self, srcs: list) -> list:
        """Алиасы имён → канонические; неизвестные имена молча отбрасываем (не 400)."""
        known = set(self.known_sources())
        out = []
        for s in srcs:
            s = SOURCE_ALIASES.get(str(s).lower().strip(), str(s).lower().strip())
            if s in known and s not in out:
                out.append(s)
        return out

    def post_chat_message(self, data: dict) -> dict:
        text = str(data.get("text") or "").strip()
        if not text:
            raise ApiError(400, "Пустой запрос.")
        mode = data.get("mode") if data.get("mode") in ("auto", "manual") else "auto"
        params = data.get("params") if isinstance(data.get("params"), dict) else {}
        over = self._extract_params(text) if mode == "auto" else _heuristic_params(text)
        payload = {**params, **over}
        # источники: канонические имена, неизвестные — отбросить; выбор панели главнее LLM
        panel_srcs = self._norm_sources(params.get("sources") or [])
        llm_srcs = self._norm_sources(over.get("sources") or [])
        if llm_srcs and panel_srcs:
            llm_srcs = [s for s in llm_srcs if s in panel_srcs]
        srcs = llm_srcs or panel_srcs
        if srcs:
            payload["sources"] = srcs
        else:
            payload.pop("sources", None)
        if mode == "auto":
            payload["mode"] = "auto"
            payload["goal"] = over.get("goal") or text
        else:
            payload["mode"] = "manual"
            payload["topics"] = [ln.strip() for ln in text.split("\n") if ln.strip()]
        doc = self._load_doc()
        th = self._active(doc, create_title=text)
        if th.get("title") in ("", "Новый диалог", "Диалог"):
            th["title"] = text[:60]
        user = self._append(doc, th, {"role": "user", "kind": "request", "text": text[:2000], "mode": mode,
                                      "params": {k: v for k, v in payload.items()
                                                 if k not in ("mode", "goal", "topics") and v not in (None, "", [], {})}})
        job = self.post_search(payload)["job"]
        prog = self._append(doc, th, {"role": "assistant", "kind": "progress", "job": job["id"],
                                      "text": "Ищу статьи…" if mode == "auto" else "Ищу по темам…"})
        return {"messages": [user, prog], "job": job, "active": doc["active"],
                "threads": self._threads_summary(doc)}
