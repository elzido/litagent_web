"""граф статей: связи, тематические группы, предложения LLM."""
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


class GraphDomain:
    """Миксин WebApp: граф статей: связи, тематические группы, предложения LLM."""

    # --- граф статей: связи (ручные/LLM) хранятся в library/graph.json
    def _graph_file(self) -> Path:
        return self.library_root() / "graph.json"

    def _load_graph(self) -> dict:
        try:
            d = json.loads(self._graph_file().read_text(encoding="utf-8"))
            return d if isinstance(d, dict) else {}
        except (OSError, ValueError):
            return {}

    def _save_graph(self, g: dict) -> None:
        self._graph_file().parent.mkdir(parents=True, exist_ok=True)
        tmp = self._graph_file().with_suffix(".tmp")
        tmp.write_text(json.dumps(g, ensure_ascii=False, indent=1), encoding="utf-8")
        os.replace(tmp, self._graph_file())

    def get_graph(self) -> dict:
        g = self._load_graph()
        return {"links": [l for l in g.get("links", []) if isinstance(l, dict)],
                "topics": [t for t in g.get("topics", []) if isinstance(t, dict)]}

    def post_graph_link(self, data: dict) -> dict:
        a, b = data.get("a"), data.get("b")
        kind = data.get("kind") or "manual"
        if not isinstance(a, str) or not isinstance(b, str) or a == b:
            raise ApiError(400, "Ожидается {a, b} — разные идентификаторы статей.")
        lib = Library(self.library_root())
        if a not in lib.records or b not in lib.records:
            raise ApiError(404, "Обе статьи должны быть в библиотеке.")
        g = self._load_graph()
        links = g.setdefault("links", [])
        key = {a, b}
        if not any({l.get("a"), l.get("b")} == key for l in links):
            links.append({"a": a, "b": b, "kind": kind})
            self._save_graph(g)
        return {"links": links}

    def delete_graph_link(self, data: dict) -> dict:
        a, b = data.get("a"), data.get("b")
        g = self._load_graph()
        key = {a, b}
        g["links"] = [l for l in g.get("links", []) if {l.get("a"), l.get("b")} != key]
        self._save_graph(g)
        return {"links": g["links"]}

    def post_graph_topics(self, data: dict) -> dict:
        """Тематические группы графа: название, цвет, правила (terms), ручные include/exclude."""
        topics = data.get("topics")
        if not isinstance(topics, list) or len(topics) > 40:
            raise ApiError(400, "Ожидается {topics: [...]} — не более 40 групп.")

        def pk_list(v) -> list[str]:
            if not isinstance(v, list):
                return []
            return [str(x)[:200] for x in v[:5000] if isinstance(x, str) and x]

        clean = []
        for i, t in enumerate(topics):
            if not isinstance(t, dict):
                raise ApiError(400, "Группа должна быть объектом.")
            name = str(t.get("name") or "").strip()[:60]
            if not name:
                raise ApiError(400, "У каждой группы должно быть название.")
            tid = re.sub(r"[^a-zA-Z0-9_-]", "", str(t.get("id") or ""))[:40] or f"t{i + 1}"
            color = str(t.get("color") or "")
            if not re.fullmatch(r"#[0-9a-fA-F]{6}", color):
                color = ""
            terms = [str(s).strip()[:80] for s in (t.get("terms") or [])[:40] if isinstance(s, str) and s.strip()]
            clean.append({"id": tid, "name": name, "color": color, "terms": terms,
                          "include": pk_list(t.get("include")), "exclude": pk_list(t.get("exclude"))})
        g = self._load_graph()
        g["topics"] = clean
        self._save_graph(g)
        return {"topics": clean}

    def _graph_llm(self):
        """LLM и список статей для предложений графа (общее для связей и тем)."""
        from core.llm import LLM, gigachat_key
        cfg = self.cfg()
        c = cfg["llm"]
        if c["provider"] == "none":
            raise ApiError(409, "LLM не настроен — включите провайдера (openai/gigachat/ollama) в конфиге.")
        lib = Library(self.library_root())
        recs = [(pk, e) for pk, e in lib.records.items() if e.get("title")][:60]
        if len(recs) < 2:
            raise ApiError(400, "Мало статей для предложений (нужно хотя бы 2).")
        api_key = c.get("api_key") or None
        if c["provider"] == "gigachat":
            k = cfg.get("keys", {})
            if k.get("gigachat_client_id") and k.get("gigachat_client_secret"):
                api_key = gigachat_key(k["gigachat_client_id"], k["gigachat_client_secret"])
            else:
                api_key = k.get("gigachat") or api_key
        llm = LLM(c["provider"], c["base_url"] or None, c["model"] or None, api_key=api_key,
                  scope=c.get("scope") or "GIGACHAT_API_PERS", ca_bundle=c.get("ca_bundle") or None)
        listing = "\n".join(
            f"{i}. {e.get('title','')} | keywords: {', '.join((e.get('keywords') or [])[:8])} | {(e.get('abstract') or '')[:200]}"
            for i, (pk, e) in enumerate(recs))
        return llm, recs, listing

    def post_graph_suggest(self) -> dict:
        """Предложения связей и групп от LLM (только если провайдер настроен)."""
        llm, recs, listing = self._graph_llm()
        system = ("You link scientific papers into a knowledge graph. Reply with ONE JSON object: "
                  '{"links":[{"a":<index>,"b":<index>,"why":"short reason"}],'
                  '"clusters":[{"name":"topic","members":[<index>,...]}]}. '
                  "Link papers that share topic/method/dataset; 0-2 links per paper; clusters group by theme.")
        try:
            d = llm.chat_json(system, "Papers:\n" + listing)
        except Exception as e:  # noqa: BLE001
            raise ApiError(502, f"LLM не ответил: {type(e).__name__}: {str(e)[:160]}") from None
        links, clusters = [], {}
        for l in d.get("links", []) if isinstance(d, dict) else []:
            try:
                a, b = int(l["a"]), int(l["b"])
            except (KeyError, TypeError, ValueError):
                continue
            if 0 <= a < len(recs) and 0 <= b < len(recs) and a != b:
                links.append({"a": recs[a][0], "b": recs[b][0], "why": str(l.get("why", ""))[:120]})
        for cl in d.get("clusters", []) if isinstance(d, dict) else []:
            name = str(cl.get("name", ""))[:40]
            for m in cl.get("members", []):
                try:
                    i = int(m)
                except (TypeError, ValueError):
                    continue
                if 0 <= i < len(recs):
                    clusters[recs[i][0]] = name
        return {"links": links, "clusters": clusters}

    def post_graph_topics_suggest(self) -> dict:
        """Черновики тематических групп от LLM (не сохраняются — пользователь подтверждает)."""
        llm, recs, listing = self._graph_llm()
        system = ("You group scientific papers by topic for a knowledge graph. Reply with ONE JSON object: "
                  '{"topics":[{"name":"short topic name","terms":["keyword phrase",...],"members":[<index>,...]}]}. '
                  "3-8 groups; terms are lowercase phrases that match title/abstract/keywords; members are paper indexes.")
        try:
            d = llm.chat_json(system, "Papers:\n" + listing)
        except Exception as e:  # noqa: BLE001
            raise ApiError(502, f"LLM не ответил: {type(e).__name__}: {str(e)[:160]}") from None
        topics = []
        for t in d.get("topics", []) if isinstance(d, dict) else []:
            name = str(t.get("name", "")).strip()[:60]
            if not name:
                continue
            terms = [str(s).lower().strip()[:80] for s in (t.get("terms") or [])[:12] if isinstance(s, str) and s.strip()]
            include = []
            for m in t.get("members", []):
                try:
                    i = int(m)
                except (TypeError, ValueError):
                    continue
                if 0 <= i < len(recs):
                    include.append(recs[i][0])
            topics.append({"name": name, "terms": terms, "include": include})
        return {"topics": topics[:8]}
