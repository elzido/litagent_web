"""Шаблон модуля конструктора: самодостаточная страница с полями ввода, функцией compute(v)
и мостом LA.* к данным сайта (родитель отвечает postMessage; сам модуль в sandbox-iframe)."""
from __future__ import annotations

import json

DEFAULT_CODE = "return {sum: Object.values(v).reduce((a, b) => a + (+b || 0), 0)};"

SHIM = """
/* мост к данным сайта: модуль в sandbox-iframe, запросы идут родителю postMessage */
const LA = (() => {
  let n = 0; const pend = {};
  window.addEventListener("message", e => {
    const d = e.data;
    if (d && d.ns === "litagent-reply" && pend[d.id]) { pend[d.id](d); delete pend[d.id]; }
  });
  const call = kind => new Promise(res => { const id = ++n; pend[id] = res; parent.postMessage({ns: "litagent-call", id, kind}, "*"); });
  const unwrap = p => p.then(r => { if (!r.ok) throw new Error(r.error || "мост недоступен"); return r.data; });
  return {library: () => unwrap(call("library")), topics: () => unwrap(call("topics")), state: () => unwrap(call("state"))};
})();
"""


def build_module_html(manifest: dict, inputs: list, code: str) -> str:
    title = str(manifest.get("title") or "Модуль")
    desc = str(manifest.get("description") or "")
    fields = []
    for i in inputs[:12]:
        if not isinstance(i, dict):
            continue
        name = str(i.get("name") or f"x{len(fields)}").replace('"', "")[:24]
        label = str(i.get("label") or name)[:60]
        typ = "number" if i.get("type") == "number" else "text"
        default = str(i.get("default") if i.get("default") is not None else "")[:60]
        fields.append({"name": name, "label": label, "type": typ, "default": default})
    code = code.strip() or DEFAULT_CODE
    return f"""<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} — litagent</title>
<style>
:root{{--bg:#12151b;--panel:#191e26;--panel2:#202733;--line:#2b3341;--line2:#384254;--text:#dce3ec;--muted:#8b96a8;--accent:#e0a437;--ok:#59c26e;--bad:#e25b5b;--mono:Consolas,"DejaVu Sans Mono",monospace}}
*{{box-sizing:border-box}}body{{margin:0;background:var(--bg);color:var(--text);font:14px/1.5 "Segoe UI",system-ui,sans-serif}}
header{{padding:12px 18px;background:var(--panel);border-bottom:1px solid var(--line)}}
header h1{{margin:0;font-size:16px}}header p{{margin:4px 0 0;color:var(--muted);font-size:12.5px}}
main{{max-width:860px;margin:0 auto;padding:18px}}
.card{{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:16px 18px;margin-bottom:14px}}
label.f{{display:block;font-size:12.5px;color:var(--muted);margin:10px 0 3px}}
input{{width:100%;background:var(--panel2);border:1px solid var(--line2);border-radius:8px;color:var(--text);font:13.5px var(--mono);padding:8px 10px}}
input:focus{{outline:none;border-color:var(--accent)}}
button{{font:inherit;cursor:pointer;border-radius:7px;border:1px solid var(--accent);background:var(--accent);color:#1a1508;font-weight:650;padding:8px 16px;margin-top:12px}}
.big{{display:flex;gap:12px;flex-wrap:wrap}}
.res{{background:var(--panel2);border:1px solid var(--line2);border-radius:9px;padding:12px 18px;min-width:150px}}
.res b{{display:block;font-size:20px;font-family:var(--mono);color:var(--accent)}}
.res span{{font-size:12px;color:var(--muted)}}
pre{{background:var(--panel2);border:1px solid var(--line2);border-radius:8px;padding:10px;font:12px var(--mono);overflow:auto}}
.err{{color:var(--bad)}}.hint{{color:var(--muted);font-size:12px}}
</style>
</head>
<body>
<header><h1>{title}</h1><p>{desc}</p></header>
<main>
  <div class="card"><h3 style="margin:0 0 6px;font-size:14px">Входы</h3><div id="fields"></div>
    <button id="run">Вычислить</button></div>
  <div class="card"><h3 style="margin:0 0 10px;font-size:14px">Результат</h3><div id="out" class="hint">Нажмите «Вычислить».</div></div>
  <p class="hint">Данные сайта доступны через мост: LA.library(), LA.topics(), LA.state() — асинхронно, только чтение.</p>
</main>
<script>
'use strict';
const FIELDS = {json.dumps(fields, ensure_ascii=False)};
{SHIM}
async function compute(v) {{
{code}
}}
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({{"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}}[c]));
$("#fields").innerHTML = FIELDS.map(f =>
  `<label class="f">${{esc(f.label)}}</label><input data-f="${{esc(f.name)}}" type="${{f.type}}" value="${{esc(f.default)}}">`).join("");
$("#run").onclick = async () => {{
  const v = {{}};
  document.querySelectorAll("[data-f]").forEach(i => v[i.dataset.f] = i.type === "number" ? +i.value : i.value);
  const out = $("#out");
  try {{
    const r = await compute(v);
    if (r && typeof r === "object") {{
      out.innerHTML = '<div class="big">' + Object.entries(r).map(([k, val]) =>
        `<div class="res"><b>${{esc(typeof val === "number" ? +val.toFixed(4) : val)}}</b><span>${{esc(k)}}</span></div>`).join("") + "</div>";
    }} else out.innerHTML = "<pre>" + esc(JSON.stringify(r, null, 1)) + "</pre>";
  }} catch (e) {{ out.innerHTML = '<p class="err">' + esc(e.message) + "</p>"; }}
}};
</script>
</body>
</html>
"""
