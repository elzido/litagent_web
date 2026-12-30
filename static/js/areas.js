/* litagent web — области систематических обзоров: карточки первого уровня, упорядоченный
   поднабор модулей внутри области, эксклюзивы области и персональное добавление из каталога.
   Часть общего фронта: глобальные функции/переменные других файлов static/js доступны
   (порядок подключения задан в index.html). Правится руками, без сборщиков. */
/* ---------- области обзоров ---------- */
let curArea = null;
async function fetchAreas() {
  const d = await api("/api/areas" + (window.langQs ? langQs() : ""));
  window.AREAS_DATA = d.areas;
  return d.areas;
}
function renderAreas() {
  const areas = window.AREAS_DATA || [];
  const en = window.LITAGENT_LANG && LITAGENT_LANG() === "en";
  $("#areas-cards").innerHTML = areas.map(a => {
    // видимые «фишки» области: её эксклюзивные модулы иконкой и названием
    const ex = (a.modules || []).filter(m => (a.exclusive || []).includes(m.id));
    const chip = m => {
      const t = m.title || m.id;
      return `<span class="area-ex-chip" style="border-color:${a.color}55" title="${esc(t)}">${MOD_ICONS[m.icon] || MOD_ICONS.tool}<span>${esc(t.length > 24 ? t.slice(0, 23) + "…" : t)}</span></span>`;
    };
    const exHtml = ex.length ? `<div class="area-ex"><span class="area-ex-label">${en ? "Exclusive modules" : "Уникальные модули"}</span>${ex.slice(0, 4).map(chip).join("")}${ex.length > 4 ? `<span class="area-ex-more">+${ex.length - 4}</span>` : ""}</div>` : "";
    return `<div class="card area-card" data-area="${esc(a.id)}" style="cursor:pointer;border-top:3px solid ${a.color}">
    <div class="mod-head"><span class="mod-ico" style="color:${a.color}">${MOD_ICONS[a.icon] || MOD_ICONS.tool}</span>
      <div><div class="ct">${esc(a.title)}</div><div class="mod-cat">${a.modules.length} модулей · ${a.exclusive.length} эксклюзивных</div></div></div>
    <div class="cm">${esc(a.description)}</div>${exHtml}</div>`;
  }).join("");
  $$("#areas-cards [data-area]").forEach(c => c.onclick = () => openArea(c.dataset.area));
  bindAreasCarousel();
}
let areasCarouselBound = false;
function bindAreasCarousel() {
  const wrap = $("#areas-cards");
  const mark = () => {
    if (window.matchMedia("(max-width:820px)").matches === false) {
      $$("#areas-cards .area-card").forEach(c => c.classList.remove("center"));
      return;
    }
    const wr = wrap.getBoundingClientRect();
    const mid = wr.left + wr.width / 2;
    let best = null, bd = 1e9;
    $$("#areas-cards .area-card").forEach(c => {
      const cr = c.getBoundingClientRect();
      const d = Math.abs(cr.left + cr.width / 2 - mid);
      if (d < bd) { bd = d; best = c; }
    });
    $$("#areas-cards .area-card").forEach(c => c.classList.toggle("center", c === best));
  };
  if (!areasCarouselBound) {
    areasCarouselBound = true;
    let raf = 0;
    wrap.addEventListener("scroll", () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(mark); }, {passive: true});
    window.addEventListener("resize", mark);
  }
  requestAnimationFrame(mark);
}
async function openArea(id) {
  let areas;
  try { areas = await fetchAreas(); } catch (e) { toast(e.message, "bad"); return; }
  const a = areas.find(x => x.id === id);
  if (!a) { toast("Область не найдена.", "bad"); return; }
  curArea = a;
  ["#mod-areas", "#modules-catalog", "#mod-builder", "#mod-shop", "#mod-mine", "#module-view"].forEach(s => $(s).style.display = "none");
  $("#mod-area-view").style.display = "";
  $$("#mod-area-seg button").forEach(b => b.classList.toggle("active", b.dataset.modarea === "areas"));
  $("#area-title").textContent = a.title;
  $("#area-desc").textContent = a.description;
  $("#area-picker").style.display = "none";
  renderAreaModules(a);
  const ap=pagePath("modules","area:"+id);
  if(location.pathname!==ap)history.replaceState(null,"",ap);
}
function renderAreaModules(a) {
  if (areaView === "honey") {
    $("#area-modules").style.display = "none";
    $("#area-honey").style.display = "";
    $("#area-honey-legend").style.display = "";
    renderHoney(a.modules, "area");
    return;
  }
  $("#area-honey").style.display = "none";
  $("#area-honey-legend").style.display = "none";
  $("#area-modules").style.display = "";
  $("#area-modules").innerHTML = a.modules.map((m, i) => {
    const isEx = a.exclusive.includes(m.id), isAdd = a.added.includes(m.id);
    return `<div class="card" data-area-open="${esc(m.id)}" style="cursor:pointer">
      <div class="mod-head"><span class="mod-ico">${MOD_ICONS[m.icon] || MOD_ICONS.tool}</span>
        <div><div class="ct"><span class="ord">${i + 1}</span>${esc(m.title)}</div>
        <div class="mod-cat">${esc(m.category_title || "")}${isEx ? ' · <span class="st info">эксклюзив области</span>' : ""}${isAdd ? ' · <span class="st ok">добавлен вами</span>' : ""}</div></div></div>
      <div class="cm">${esc(m.description || "")}</div>
      <div class="actions" style="margin-top:auto;padding-top:12px">
        <button class="btn small primary" data-open-mod="${esc(m.id)}">Открыть</button>
        ${isAdd ? `<button class="btn small danger" data-area-rm="${esc(m.id)}">Убрать</button>` : ""}
      </div></div>`;
  }).join("");
  $$("#area-modules [data-area-open]").forEach(c => c.onclick = e => {
    if (e.target.closest("[data-area-rm]")) return;
    showPage("modules", c.dataset.areaOpen);
  });
  $$("#area-modules [data-area-rm]").forEach(b => b.onclick = async e => {
    e.stopPropagation();
    try {
      await api("/api/areas/" + curArea.id + "/remove", {method: "POST", body: JSON.stringify({module: b.dataset.areaRm})});
      const areas = await fetchAreas(); curArea = areas.find(x => x.id === curArea.id);
      renderAreaModules(curArea); toast("Модуль убран из области.", "ok");
    } catch (err) { toast(err.message, "bad"); }
  });
}
let areaView = "cards";
function setAreaView(v) {
  areaView = v;
  $("#area-view-seg").classList.toggle("right", v === "honey");
  $$("#area-view-seg button").forEach(b => b.classList.toggle("active", b.dataset.areaview === v));
  if (curArea) renderAreaModules(curArea);
}
$$("#area-view-seg button").forEach(b => b.onclick = () => setAreaView(b.dataset.areaview));
$("#area-back").onclick = () => { setModArea("areas"); const p=pagePath("modules"); if(location.pathname!==p)history.replaceState(null,"",p); };
$("#area-add-open").onclick = () => {
  const p = $("#area-picker");
  p.style.display = p.style.display === "none" ? "" : "none";
  if (p.style.display !== "none") renderPicker();
};
$("#area-pick-q").addEventListener("input", renderPicker);
function renderPicker() {
  if (!curArea) return;
  const q = $("#area-pick-q").value.trim().toLowerCase();
  const have = new Set(curArea.modules.map(m => m.id));
  const list = (modData.modules || []).filter(m => !m.user && !have.has(m.id) &&
    (!q || (m.title + " " + m.description).toLowerCase().includes(q)));
  $("#area-pick-list").innerHTML = list.map(m => `<div style="display:flex;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid var(--line)">
    <span style="flex:1;min-width:0;font-size:13px">${esc(m.title)} <span class="hint">${esc(m.category_title || "")}</span></span>
    <button class="btn small" data-area-add="${esc(m.id)}">＋ в область</button></div>`).join("")
    || '<div class="hint">Нечего добавлять — всё уже в области.</div>';
  $$("#area-pick-list [data-area-add]").forEach(b => b.onclick = async () => {
    try {
      await api("/api/areas/" + curArea.id + "/add", {method: "POST", body: JSON.stringify({module: b.dataset.areaAdd})});
      const areas = await fetchAreas(); curArea = areas.find(x => x.id === curArea.id);
      renderAreaModules(curArea); renderPicker(); toast("Модуль добавлен в область.", "ok");
    } catch (e) { toast(e.message, "bad"); }
  });
}
