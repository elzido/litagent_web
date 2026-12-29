"""Группы статей: состав, применение модулей, JSON-журнал и ИИ-функции над группой."""
from __future__ import annotations

import json
import os
import time

from .jobs import ApiError

GROUPS_MAX = 100
EVENTS_MAX = 500


class GroupsDomain:
    """Миксин WebApp: группы статей, журнал применений, ИИ-скрининг/тематизация/сводка."""

    def _groups_file(self):
        return self.cwd / "groups.json"

    def _load_groups(self) -> list:
        try:
            d = json.loads(self._groups_file().read_text(encoding="utf-8"))
            return d if isinstance(d, list) else []
        except (OSError, ValueError):
            return []

    def _save_groups(self, gs: list) -> None:
        tmp = self._groups_file().with_suffix(".tmp")
        tmp.write_text(json.dumps(gs[-GROUPS_MAX:], ensure_ascii=False, indent=1), encoding="utf-8")
        os.replace(tmp, self._groups_file())

    def _find(self, gs: list, gid: str) -> dict:
        g = next((x for x in gs if x.get("id") == gid), None)
        if not g:
            raise ApiError(404, "Нет такой группы.")
        return g

    def _event(self, g: dict, typ: str, detail=None, module=None) -> None:
        ev = {"ts": int(time.time()), "type": typ}
        if module:
            ev["module"] = module
        if detail is not None:
            ev["detail"] = detail
        g.setdefault("events", []).append(ev)
        g["events"] = g["events"][-EVENTS_MAX:]
        g["updated"] = int(time.time())

    def get_groups(self) -> dict:
        gs = self._load_groups()
        return {"groups": [{"id": g["id"], "title": g.get("title", ""), "members": g.get("members", []),
                            "created": g.get("created"), "updated": g.get("updated"),
                            "applications": len(g.get("applications", []))} for g in gs]}

    def post_group(self, data: dict) -> dict:
        members = [str(m) for m in (data.get("members") or []) if isinstance(m, str)]
        if not members:
            raise ApiError(400, "Группа пуста — выберите статьи.")
        gs = self._load_groups()
        g = {"id": "g" + os.urandom(5).hex(), "title": str(data.get("title") or "Группа")[:80],
             "members": members, "created": int(time.time()), "updated": int(time.time()),
             "events": [], "applications": []}
        self._event(g, "created", {"count": len(members)})
        gs.append(g)
        self._save_groups(gs)
        return {"group": g}

    def get_group(self, gid: str) -> dict:
        return {"group": self._find(self._load_groups(), gid)}

    def post_group_members(self, gid: str, data: dict) -> dict:
        gs = self._load_groups()
        g = self._find(gs, gid)
        add = [str(m) for m in (data.get("add") or []) if isinstance(m, str)]
        rem = set(str(m) for m in (data.get("remove") or []) if isinstance(m, str))
        before = len(g["members"])
        g["members"] = [m for m in g["members"] if m not in rem]
        for m in add:
            if m not in g["members"]:
                g["members"].append(m)
        self._event(g, "members", {"added": len(add), "removed": len(rem), "before": before, "after": len(g["members"])})
        self._save_groups(gs)
        return {"group": g}

    def post_group_apply(self, gid: str, data: dict) -> dict:
        gs = self._load_groups()
        g = self._find(gs, gid)
        app = {"ts": int(time.time()), "module": str(data.get("module") or "")[:60]}
        if isinstance(data.get("params"), dict):
            app["params"] = data["params"]
        if data.get("result") is not None:
            app["result"] = data["result"]
        g.setdefault("applications", []).append(app)
        self._event(g, "apply", {"module": app["module"]}, module=app["module"])
        self._save_groups(gs)
        return {"group": g}

    def delete_group(self, gid: str) -> dict:
        gs = self._load_groups()
        self._find(gs, gid)
        self._save_groups([g for g in gs if g.get("id") != gid])
        return {"ok": True}

    def group_journal(self, gid: str) -> dict:
        g = self._find(self._load_groups(), gid)
        return {"group": g["id"], "title": g.get("title", ""), "members": g.get("members", []),
                "created": g.get("created"), "updated": g.get("updated"),
                "applications": g.get("applications", []), "events": g.get("events", [])}

    # ---------- ИИ над группой ----------
    def _group_records(self, gid: str) -> list:
        from core.store import Library
        g = self._find(self._load_groups(), gid)
        lib = Library(self.library_root())
        return [(pk, lib.records[pk]) for pk in g["members"] if pk in lib.records]

    def _ai(self, gid: str, system: str, payload: str) -> dict:
        llm = self._llm_client()
        try:
            return llm.chat_json(system, payload)
        except Exception as e:  # noqa: BLE001
            raise ApiError(502, f"LLM не ответил: {type(e).__name__}: {str(e)[:160]}") from None

    def post_group_ai_screen(self, gid: str) -> dict:
        recs = self._group_records(gid)
        if not recs:
            raise ApiError(400, "В группе нет статей с записями в библиотеке.")
        listing = "\n".join(f"{i}. {e.get('title','')} | {(e.get('abstract') or '')[:300]}" for i, (pk, e) in enumerate(recs))
        d = self._ai(gid,
                     "You screen papers for a systematic review. Reply ONE JSON object: "
                     '{"decisions":[{"i":<index>,"decision":"include"|"exclude","reason":"short"}]}. '
                     "Judge relevance from title/abstract.", listing)
        out = []
        for x in d.get("decisions", []) if isinstance(d, dict) else []:
            try:
                i = int(x["i"])
            except (KeyError, TypeError, ValueError):
                continue
            if 0 <= i < len(recs):
                out.append({"pk": recs[i][0], "decision": str(x.get("decision", ""))[:10], "reason": str(x.get("reason", ""))[:200]})
        return {"decisions": out}

    def post_group_ai_topics(self, gid: str) -> dict:
        recs = self._group_records(gid)
        if not recs:
            raise ApiError(400, "В группе нет статей с записями в библиотеке.")
        listing = "\n".join(f"{i}. {e.get('title','')} | keywords: {', '.join((e.get('keywords') or [])[:6])}" for i, (pk, e) in enumerate(recs))
        d = self._ai(gid,
                     "You cluster papers by topic. Reply ONE JSON object: "
                     '{"topics":[{"name":"short topic","members":[<index>,...]}]}. 2-6 topics.', listing)
        out = []
        for t in d.get("topics", []) if isinstance(d, dict) else []:
            name = str(t.get("name", ""))[:60]
            if not name:
                continue
            mem = []
            for m in t.get("members", []):
                try:
                    i = int(m)
                except (TypeError, ValueError):
                    continue
                if 0 <= i < len(recs):
                    mem.append(recs[i][0])
            out.append({"name": name, "members": mem})
        return {"topics": out}

    def post_group_ai_summary(self, gid: str) -> dict:
        recs = self._group_records(gid)
        if not recs:
            raise ApiError(400, "В группе нет статей с записями в библиотеке.")
        listing = "\n".join(f"- {e.get('title','')} | {(e.get('abstract') or '')[:250]}" for pk, e in recs)
        d = self._ai(gid,
                     "You summarize a group of papers for a review. Reply ONE JSON object: "
                     '{"summary":"concise paragraph: common themes, methods, findings, gaps"}.', listing)
        return {"summary": str(d.get("summary", ""))[:4000] if isinstance(d, dict) else ""}
