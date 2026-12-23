"""Диалог поиска: история у аккаунта, один запрос = цель + параметры, отчёты сообщениями."""
from __future__ import annotations

import json
import os
import re
import time

from .jobs import ApiError

CHAT_MAX = 400          # сообщений в истории (хвост)
YEAR_RE = re.compile(r"\b(19|20)\d{2}\b")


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
    m = re.search(r"(\d+)\s*(?:pdf|пдф)", t)
    if m:
        p["max_downloads"] = int(m.group(1))
    return p


class ChatDomain:
    """Миксин WebApp: диалог поиска (история, запросы, фиксация отчётов)."""

    def _chat_file(self):
        return self.cwd / "chat.json"

    def _load_chat(self) -> list:
        try:
            d = json.loads(self._chat_file().read_text(encoding="utf-8"))
            return d if isinstance(d, list) else []
        except (OSError, ValueError):
            return []

    def _save_chat(self, msgs: list) -> None:
        msgs = msgs[-CHAT_MAX:]
        tmp = self._chat_file().with_suffix(".tmp")
        tmp.write_text(json.dumps(msgs, ensure_ascii=False, indent=1), encoding="utf-8")
        os.replace(tmp, self._chat_file())

    def _chat_append(self, msg: dict) -> dict:
        msgs = self._load_chat()
        msg = {"id": f"m{int(time.time() * 1000)}{len(msgs)}", "ts": int(time.time()), **msg}
        msgs.append(msg)
        self._save_chat(msgs)
        return msg

    def get_chat(self) -> dict:
        return {"messages": self._load_chat()}

    def post_chat_clear(self) -> dict:
        self._save_chat([])
        return {"messages": []}

    def post_chat_append(self, data: dict) -> dict:
        """Сообщение ассистента без запуска поиска: прогресс задачи скачивания, заметки."""
        kind = data.get("kind") or "note"
        if kind not in ("progress", "note", "error"):
            raise ApiError(400, "kind: progress|note|error.")
        return {"message": self._chat_append({"role": "assistant", "kind": kind,
                                              "text": str(data.get("text") or "")[:500],
                                              "job": data.get("job"), "run": data.get("run")})}

    def post_chat_finish(self, data: dict) -> dict:
        """Задача дошла до конца: прогресс-сообщение становится отчётом (или ошибкой)."""
        jid = data.get("job")
        msgs = self._load_chat()
        for m in msgs:
            if m.get("job") == jid and m.get("kind") == "progress":
                m["kind"] = "report" if data.get("run") else "error"
                m["run"] = data.get("run")
                m["text"] = str(data.get("text") or "")[:500]
                self._save_chat(msgs)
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
                "sources only from: pubmed, europepmc, arxiv, openalex, crossref, semantic_scholar, core, doaj.",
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

    def post_chat_message(self, data: dict) -> dict:
        text = str(data.get("text") or "").strip()
        if not text:
            raise ApiError(400, "Пустой запрос.")
        mode = data.get("mode") if data.get("mode") in ("auto", "manual") else "auto"
        params = data.get("params") if isinstance(data.get("params"), dict) else {}
        over = self._extract_params(text) if mode == "auto" else _heuristic_params(text)
        payload = {**params, **over}
        if mode == "auto":
            payload["mode"] = "auto"
            payload["goal"] = over.get("goal") or text
        else:
            payload["mode"] = "manual"
            payload["topics"] = [ln.strip() for ln in text.split("\n") if ln.strip()]
        user = self._chat_append({"role": "user", "kind": "request", "text": text[:2000], "mode": mode,
                                  "params": {k: v for k, v in payload.items()
                                             if k not in ("mode", "goal", "topics") and v not in (None, "", [], {})}})
        job = self.post_search(payload)["job"]
        prog = self._chat_append({"role": "assistant", "kind": "progress", "job": job["id"],
                                  "text": "Ищу статьи…" if mode == "auto" else "Ищу по темам…"})
        return {"messages": [user, prog], "job": job}
