/* litagent web — конструктор модулей: форма → сгенерированный код, редактор с версиями,
   предпросмотр в sandbox-iframe, публикация в магазин.
   Часть общего фронта: глобальные функции/переменные других файлов static/js доступны
   (порядок подключения задан в index.html). Правится руками, без сборщиков. */
/* ---------- конструктор модулей ---------- */
let B = null;   // текущий редактируемый модуль {id, manifest, meta, html}
const B_DEFAULT_CODE = "// v — объект входов; верните объект результатов.\n// Данные сайта (мост, только чтение): const lib = await LA.library();\nreturn {sum: Object.values(v).reduce((a, b) => a + (+b || 0), 0)};";
function bInputsSpec() {
  return $$("#b-inputs .b-in").map(row => ({
    name: $(".b-name", row).value.trim() || "x",
    label: $(".b-label", row).value.trim() || $(".b-name", row).value.trim() || "x",
    type: $(".b-type", row).value,
    default: $(".b-def", row).value
  }));
}
function bAddInput(spec) {
  const s = spec || {name: "x" + ($$("#b-inputs .b-in").length + 1), label: "", type: "number", default: "0"};
  const row = document.createElement("div");
  row.className = "b-in grid g4";
  row.style.marginBottom = "8px";
  row.innerHTML = `<input class="b-name" type="text" placeholder="имя (латиница)" value="${esc(s.name)}">
    <input class="b-label" type="text" placeholder="подпись" value="${esc(s.label)}">
    <select class="b-type"><option value="number"${s.type === "number" ? " selected" : ""}>число</option><option value="text"${s.type === "text" ? " selected" : ""}>текст</option></select>
    <input class="b-def" type="text" placeholder="умолчание" value="${esc(s.default)}">`;
  $("#b-inputs").append(row);
}
function initBuilder() {
  const sel = $("#b-cat");
  sel.innerHTML = ((modData && modData.categories) || []).map(c => `<option value="${esc(c.id)}">${esc(c.title)}</option>`).join("");
  if (!$("#b-inputs").children.length) { bAddInput({name: "a", label: "A", type: "number", default: "2"}); bAddInput({name: "b", label: "B", type: "number", default: "3"}); }
  if (!$("#b-code").value) $("#b-code").value = B_DEFAULT_CODE;
}
$("#b-add-input").onclick = () => bAddInput();
$("#b-create").onclick = async () => {
  const title = $("#b-title").value.trim();
  if (!title) { toast("Введите название модуля.", "bad"); return; }
  $("#b-create").disabled = true;
  try {
    const r = await api("/api/my/modules", {method: "POST", body: JSON.stringify({
      manifest: {title, description: $("#b-desc").value.trim(), category: $("#b-cat").value,
                 icon: "tool", version: "1.0", features: ["конструктор"], user: true},
      inputs: bInputsSpec(), code: $("#b-code").value})});
    toast("Модуль создан — откройте редактор, чтобы править код.", "ok");
    bOpenEditor(r);
    renderMine();
  } catch (e) { toast(e.message, "bad"); }
  finally { $("#b-create").disabled = false; }
};
function bOpenEditor(r) {
  B = r;
  $("#b-editor").style.display = "";
  $("#b-ed-title").textContent = r.manifest.title;
  $("#b-ed-ver").textContent = "версия " + r.meta.version;
  $("#b-html").value = r.html;
  const vs = $("#b-versions");
  vs.innerHTML = (r.meta.versions || []).map(v => `<option value="${v.v}">v${v.v} · ${new Date(v.ts * 1000).toLocaleString("ru")}</option>`).join("");
  vs.value = String(r.meta.version);
  $("#b-frame").style.display = "none";
  $("#b-editor").scrollIntoView({behavior: "smooth", block: "start"});
}
$("#b-save").onclick = async () => {
  if (!B) return;
  try {
    const r = await api("/api/my/modules/" + B.id, {method: "POST", body: JSON.stringify({html: $("#b-html").value})});
    bOpenEditor(r); toast("Версия " + r.meta.version + " сохранена.", "ok"); renderMine();
  } catch (e) { toast(e.message, "bad"); }
};
$("#b-rollback").onclick = async () => {
  if (!B) return;
  const v = +$("#b-versions").value;
  if (!await confirmBox("Откатиться?", "Текущий код станет новой версией, выбранная — содержимым редактора.")) return;
  try { bOpenEditor(await api("/api/my/modules/" + B.id + "/rollback", {method: "POST", body: JSON.stringify({version: v})})); toast("Откат выполнен (новая версия).", "ok"); }
  catch (e) { toast(e.message, "bad"); }
};
$("#b-prev").onclick = () => {
  const fr = $("#b-frame");
  fr.style.display = "";
  fr.srcdoc = $("#b-html").value;
};
$("#b-publish").onclick = async () => {
  if (!B) return;
  try {
    const r = await api("/api/shop/publish/" + B.id, {method: "POST", body: "{}"});
    toast(r.item.status === "approved" ? "Опубликовано в магазине." : "Отправлено на модерацию админу.", "ok");
    renderShop();
  } catch (e) { toast(e.message, "bad"); }
};
$("#b-delete").onclick = async () => {
  if (!B) return;
  if (!await confirmBox("Удалить модуль?", "Модуль и его версии будут удалены у вашего аккаунта.")) return;
  try { await api("/api/my/modules/" + B.id, {method: "DELETE"}); B = null; $("#b-editor").style.display = "none"; renderMine(); toast("Модуль удалён.", "ok"); }
  catch (e) { toast(e.message, "bad"); }
};
$("#b-close").onclick = () => { B = null; $("#b-editor").style.display = "none"; };
/* ---------- мои модули ---------- */
async function renderMine() {
  const box = $("#mine-list");
  if (!box) return;
  try {
    const d = await api("/api/my/modules");
    box.innerHTML = d.modules.map(m => `<div class="card">
      <div class="mod-head"><span class="mod-ico">${MOD_ICONS[m.manifest.icon] || MOD_ICONS.tool}</span>
        <div><div class="ct">${esc(m.manifest.title)}</div><div class="mod-cat">мой модуль · v${m.version}${m.origin ? " · от " + esc(m.origin) : ""}</div></div></div>
      <div class="cm">${esc(m.manifest.description || "")}</div>
      <div class="actions" style="margin-top:auto;padding-top:12px">
        <button class="btn small primary" data-mine-open="${esc(m.id)}">Открыть</button>
        <button class="btn small" data-mine-edit="${esc(m.id)}">Редактор</button>
      </div></div>`).join("") || '<div class="empty" style="grid-column:1/-1">Своих модулей пока нет — создайте в конструкторе или установите из магазина.</div>';
    $$("[data-mine-open]", box).forEach(b => b.onclick = () => openUserModule(b.dataset.mineOpen, "/api/my/modules/" + b.dataset.mineOpen + "/page", "мой модуль"));
    $$("[data-mine-edit]", box).forEach(b => b.onclick = async () => {
      try { bOpenEditor(await api("/api/my/modules/" + b.dataset.mineEdit)); setModArea("builder"); }
      catch (e) { toast(e.message, "bad"); }
    });
  } catch (e) { box.innerHTML = `<div class="empty" style="grid-column:1/-1">${esc(e.message)}</div>`; }
}
