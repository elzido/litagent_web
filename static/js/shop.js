/* litagent web — магазин модулей: публикации аккаунтов с премодерацией админом,
   установка = копия к себе (потом правится в конструкторе), запуск в sandbox-iframe.
   Часть общего фронта: глобальные функции/переменные других файлов static/js доступны
   (порядок подключения задан в index.html). Правится руками, без сборщиков. */
/* ---------- магазин модулей ---------- */
async function renderShop() {
  const box = $("#shop-list");
  if (!box) return;
  const isAdmin = !!(ME && ME.role === "admin");
  try {
    const d = await api("/api/shop");
    box.innerHTML = d.items.map(i => {
      const mine = ME && i.owner === ME.id;
      const st = i.status === "approved" ? '<span class="st ok">в магазине</span>'
        : i.status === "pending" ? '<span class="st info">на модерации</span>'
        : '<span class="st bad">отклонён</span>';
      return `<div class="card">
        <div class="mod-head"><span class="mod-ico">${MOD_ICONS.tool}</span>
          <div><div class="ct">${esc(i.title)}</div><div class="mod-cat">${esc(i.author || "аноним")} · v${i.version} · установок: ${i.installs || 0}</div></div></div>
        <div class="cm">${esc(i.description || "")}</div>
        <div class="mod-feats">${st}</div>
        <div class="actions" style="margin-top:auto;padding-top:12px">
          ${i.status === "approved" ? `<button class="btn small primary" data-shop-install="${esc(i.id)}">Установить себе</button>
            <button class="btn small" data-shop-open="${esc(i.id)}">Открыть</button>` : ""}
          ${isAdmin && i.status === "pending" ? `<button class="btn small" data-shop-ok="${esc(i.id)}">Одобрить</button>
            <button class="btn small danger" data-shop-no="${esc(i.id)}">Отклонить</button>` : ""}
          ${mine || isAdmin ? `<button class="btn small ghost" data-shop-del="${esc(i.id)}">Снять</button>` : ""}
        </div></div>`;
    }).join("") || '<div class="empty" style="grid-column:1/-1">Публикаций пока нет. Опубликуйте свой модуль из редактора конструктора.</div>';
    $$("[data-shop-install]", box).forEach(b => b.onclick = async () => {
      try { await api("/api/shop/" + b.dataset.shopInstall + "/install", {method: "POST", body: "{}"});
        toast("Модуль установлен — он в «Мои модули», можно править.", "ok"); renderMine(); renderShop(); }
      catch (e) { toast(e.message, "bad"); }
    });
    $$("[data-shop-open]", box).forEach(b => b.onclick = () => openUserModule("s_" + b.dataset.shopOpen, "/api/shop/" + b.dataset.shopOpen + "/page", "магазин"));
    $$("[data-shop-ok]", box).forEach(b => b.onclick = () => shopModerate(b.dataset.shopOk, "approve"));
    $$("[data-shop-no]", box).forEach(b => b.onclick = () => shopModerate(b.dataset.shopNo, "reject"));
    $$("[data-shop-del]", box).forEach(b => b.onclick = async () => {
      if (!await confirmBox("Снять публикацию?", "Модуль исчезнет из магазина; установленные копии останутся.")) return;
      try { await api("/api/shop/" + b.dataset.shopDel, {method: "DELETE"}); renderShop(); toast("Публикация снята.", "ok"); }
      catch (e) { toast(e.message, "bad"); }
    });
  } catch (e) { box.innerHTML = `<div class="empty" style="grid-column:1/-1">${esc(e.message)}</div>`; }
}
async function shopModerate(sid, action) {
  try { await api("/api/shop/" + sid + "/moderate", {method: "POST", body: JSON.stringify({action})});
    toast(action === "approve" ? "Одобрено." : "Отклонено.", "ok"); renderShop(); }
  catch (e) { toast(e.message, "bad"); }
}
$("#shop-refresh").onclick = renderShop;
/* ---------- запуск пользовательского модуля: sandbox + мост данных ---------- */
function openUserModule(key, src, label) {
  modReturn = ($("#mod-area-view").style.display !== "none" && curArea) ? {area: curArea.id} : {catalog: true};
  $("#modules-catalog").style.display = "none";
  $("#mod-areas").style.display = "none";
  $("#mod-area-view").style.display = "none";
  $("#module-view").style.display = "";
  $("#mod-view-title").textContent = label + " · " + key;
  $("#mod-newtab").href = src;
  const fr = $("#mod-frame");
  fr.setAttribute("sandbox", "allow-scripts allow-forms allow-modals allow-downloads");
  frameGo(src);
  const sp=pagePath("modules",key);
  if(location.pathname!==sp)history.replaceState(null,"",sp);
}
/* мост: sandbox-iframe не имеет доступа к cookie/API — данные отдаёт родитель постфактум */
const BRIDGE_KINDS = {
  library: () => api("/api/library?sort=year").then(d => (d.records || []).map(r => ({
    pk: r.pk, title: r.title, authors: r.authors, year: r.year, doi: r.doi, sources: r.sources,
    keywords: r.keywords, tags: r.tags, abstract: r.abstract}))),
  topics: () => api("/api/library/graph").then(d => ({topics: d.topics || [], links: d.links || []})),
  state: () => api("/api/state").then(d => ({sources: d.sources, llm: d.llm})),
  group: () => { if (!window.ACTIVE_GROUP) throw new Error("группа не выбрана"); return window.ACTIVE_GROUP; },
  "ai.screen": () => api("/api/groups/" + window.ACTIVE_GROUP.id + "/ai/screen", {method: "POST", body: "{}"}),
  "ai.topics": () => api("/api/groups/" + window.ACTIVE_GROUP.id + "/ai/topics", {method: "POST", body: "{}"}),
  "ai.summary": () => api("/api/groups/" + window.ACTIVE_GROUP.id + "/ai/summary", {method: "POST", body: "{}"}),
  log: p => api("/api/groups/" + window.ACTIVE_GROUP.id + "/apply", {method: "POST", body: JSON.stringify({module: (p && p.module) || "", result: p && p.result})})
};
window.addEventListener("message", async e => {
  const d = e.data;
  if (!d || d.ns !== "litagent-call") return;
  const frames = [$("#mod-frame"), $("#b-frame")].filter(f => f && f.contentWindow === e.source);
  if (!frames.length) return;                      // принимаем только от своих sandbox-iframe
  const fn = BRIDGE_KINDS[d.kind];
  const reply = (ok, data, error) => e.source.postMessage({ns: "litagent-reply", id: d.id, ok, data, error}, "*");
  if (!fn) { reply(false, null, "неизвестный запрос моста"); return; }
  try { reply(true, await fn(d.payload), null); }
  catch (err) { reply(false, null, err.message); }
});
