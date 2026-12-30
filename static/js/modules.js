/* litagent web — каталог модулей и «соты».
   Часть общего фронта: глобальные функции/переменные других файлов static/js доступны
   (порядок подключения задан в index.html). Правится руками, без сборщиков. */
/* ---------- модули (каталог инструментов) ---------- */
let modData=null,modCat="all";
const MOD_ICONS={
  flow:'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="8" y="2.5" width="8" height="5" rx="1.2"/><rect x="2.5" y="16.5" width="8" height="5" rx="1.2"/><rect x="13.5" y="16.5" width="8" height="5" rx="1.2"/><path d="M12 7.5v4M12 11.5H6.5v5M12 11.5h5.5v5"/></svg>',
  picos:'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3.5" width="18" height="17" rx="2"/><path d="M3 9h18M3 14.5h18M10 3.5v17"/></svg>',
  search:'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M20.5 20.5l-5-5M7.5 10.5h6M10.5 7.5v6"/></svg>',
  checklist:'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 6l1.5 1.5L8.5 4.5M4 12.5l1.5 1.5 3-3M4 19l1.5 1.5 3-3M11.5 6H21M11.5 12.5H21M11.5 19H21"/></svg>',
  dedup:'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="12" height="12" rx="2"/><path d="M9 21h9a3 3 0 003-3V9"/><path d="M6.5 9l2 2 3.5-3.5"/></svg>',
  convert:'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h13M14 3.5L17.5 7 14 10.5M20 17H7M10 13.5L6.5 17l3.5 3.5"/></svg>',
  forest:'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3v18"/><path d="M4 6.5h7M6 5v3M5 11h11M13 9.5v3M6.5 15.5h8M10 14v3"/><path d="M9 19.5l3-1.5 3 1.5-3 1.5z" fill="currentColor" stroke="none"/></svg>',
  stars:'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3.5l2.47 5.01 5.53.8-4 3.9.94 5.5L12 16.11l-4.94 2.6.94-5.5-4-3.9 5.53-.8z"/></svg>',
  tool:'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14.5 6.5a4.5 4.5 0 00-6 6L3 18l3 3 5.5-5.5a4.5 4.5 0 006-6L14 13l-3-3 3.5-3.5z"/></svg>',
  calc:'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="2.5" width="14" height="19" rx="2"/><rect x="8" y="5.5" width="8" height="3.5" rx="0.8"/><path d="M8.5 12.5h1M11.5 12.5h1M14.5 12.5h1M8.5 16.5h1M11.5 16.5h1M14.5 16.5h1"/></svg>',
  chart:'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3.5 3.5v17h17"/><path d="M7.5 16.5v-5M12 16.5V7M16.5 16.5v-8"/></svg>',
  table:'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9.5h18M3 15h18M9.5 9.5V20M15.5 9.5V20"/></svg>',
  check:'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8.5"/><path d="M8 12.5l2.5 2.5L16 9.5"/></svg>',
  shield:'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2.5l7.5 3v6c0 4.5-3 8-7.5 10-4.5-2-7.5-5.5-7.5-10v-6z"/><path d="M9 12l2 2 4-4"/></svg>',
  risk:'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3.5L21.5 20h-19z"/><path d="M12 9.5v4.5M12 17h.01"/></svg>',
  screen:'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3.5 4.5h17l-6.5 8v6l-4 2v-8z"/></svg>',
  grade:'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3.5l8.5 4.5-8.5 4.5L3.5 8z"/><path d="M3.5 12.5L12 17l8.5-4.5M3.5 16.5L12 21l8.5-4.5"/></svg>',
  dna:'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7.5 2.5c0 6.5 9 6.5 9 13M16.5 2.5c0 6.5-9 6.5-9 13M7.5 21.5v-3M16.5 21.5v-3"/><path d="M8.5 6h7M8.5 18h7M10.5 9.5h3M10.5 14.5h3"/></svg>',
  quote:'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9.5 6.5C6.5 8 5 10.5 5 14v3.5h5V12H7.5c0-2 1-3.5 2.5-4.5zM19.5 6.5C16.5 8 15 10.5 15 14v3.5h5V12h-2.5c0-2 1-3.5 2.5-4.5z"/></svg>'};
/* смена адреса iframe без записи в историю браузера: иначе «назад» откатывает
   iframe на about:blank вместо возврата в каталог (пустой экран) */
function frameGo(url){
  const fr=$("#mod-frame");
  try{fr.contentWindow.location.replace(url);}catch(e){fr.src=url;}
}
/* встроенный модуль: своя ссылка «Каталог модулей» не нужна — в шапке SPA уже есть одна сверху */
$("#mod-frame").addEventListener("load",()=>{
  try{const d=$("#mod-frame").contentDocument;
    if(d)d.querySelectorAll("header a.back").forEach(a=>a.remove());
  }catch(e){}
});
let catalogPromise=null;
async function fetchCatalog(){
  if(catalogPromise)return catalogPromise;
  catalogPromise=(async()=>{
    const md=await api("/api/modules"+(window.langQs?langQs():""));
    try{const my=await api("/api/my/modules");
      my.modules.forEach(m=>md.modules.push({...m.manifest,id:m.id,user:true,version:String(m.version),
        category_title:((md.categories||[]).find(c=>c.id===m.manifest.category)||{}).title||"Мои модули"}));
    }catch(e){/* без аккаунта свои модули тоже есть; ошибка не ломает каталог */}
    try{const ar=window.AREAS_DATA?{areas:window.AREAS_DATA}:await api("/api/areas"+(window.langQs?langQs():""));
      (ar.areas||[]).forEach(a=>(a.modules||[]).forEach(m=>{
        if(!md.modules.some(x=>x.id===m.id))md.modules.push(m);
      }));
      if(!window.AREAS_DATA)window.AREAS_DATA=ar.areas;
    }catch(e){}
    modData=md;                       // присваиваем только при успехе — при ошибке можно повторить
    renderModCats();renderModules();
  })();
  catalogPromise.catch(()=>{catalogPromise=null;});   // сбой сети -> повтор по следующему клику
  return catalogPromise;
}
function areasLoading(on){
  const en=window.LITAGENT_LANG&&LITAGENT_LANG()==="en";
  const box=$("#areas-cards");if(!box)return;
  if(on){box.innerHTML=`<div class="hint" style="padding:14px">${en?"Loading areas…":"Загружаю области…"}</div>`;return;}
  if(window.AREAS_DATA){renderAreas();return;}
  box.innerHTML=`<div class="empty">${en?"Could not load areas. ":"Не удалось загрузить области. "}<button class="btn small" id="areas-retry">${en?"Retry":"Повторить"}</button></div>`;
  const b=$("#areas-retry");if(b)b.onclick=()=>ensureAreas();
}
function ensureAreas(){
  if(window.AREAS_DATA){renderAreas();return;}
  if(window.AREAS_LOADING)return;
  window.AREAS_LOADING=true;areasLoading(true);
  fetchAreas().then(()=>{window.AREAS_LOADING=false;renderAreas();},
                    ()=>{window.AREAS_LOADING=false;window.AREAS_DATA=null;areasLoading(false);});
}
async function loadModules(arg){
  if(!arg)setModArea("areas");   // области сразу, каталог — фоном
  if(!modData){try{await fetchCatalog();}catch(e){if(!arg)return;throw e;}}
  if(arg){
    if(["areas","catalog","builder","shop","mine"].includes(arg)){setModArea(arg);return;}
    if(arg.startsWith("area:")){openArea(arg.slice(5));return;}
    if(arg.startsWith("u_")){openUserModule(arg,"/api/my/modules/"+arg+"/page","мой модуль");return;}
    if(arg.startsWith("s_")){openUserModule(arg,"/api/shop/"+arg.slice(2)+"/page","магазин");return;}
    if(!modData.modules.some(m=>m.id===arg)){toast("Модуль не найден: "+arg,"bad");showPage("modules");return;}
    openModule(arg);return;
  }
  frameGo("about:blank");
  renderModCats();renderModules();   // контент каталога — не переключая вкладку, которую выбрал пользователь
}
function renderModCats(){
  const cats=[{id:"all",title:"Все",count:modData.modules.length},...modData.categories.filter(c=>c.count>0)];
  $("#mod-cats").innerHTML=cats.map(c=>
    `<button class="tchip${modCat===c.id?" on":""}" data-modcat="${esc(c.id)}">${esc(c.title)}<span class="mark">${c.count}</span></button>`).join("");
}
function modFiltered(){
  const q=$("#mod-q").value.trim().toLowerCase();
  return modData.modules.filter(m=>(modCat==="all"||m.category===modCat)&&
    (!q||(m.title+" "+m.description+" "+m.features.join(" ")+" "+(m.tags||[]).join(" ")).toLowerCase().includes(q)));
}
function renderModules(){
  const list=modFiltered();
  $("#mod-count").textContent=(window.LITAGENT_LANG&&LITAGENT_LANG()==='en'?"modules: ":"модулей: ")+list.length;
  if(modView==="honey"){ $("#mod-list").style.display="none"; $("#mod-honey").style.display=""; $("#honey-legend").style.display=""; $("#mod-cats").style.display="none"; renderHoney(list); return; }
  $("#mod-list").style.display=""; $("#mod-honey").style.display="none"; $("#honey-legend").style.display="none"; $("#mod-cats").style.display="";
  if(!list.length){$("#mod-list").innerHTML='<div class="empty" style="grid-column:1/-1">Ничего не нашлось — измените запрос или категорию.</div>';return;}
  $("#mod-list").innerHTML=list.map(m=>`<div class="card">
    <div class="mod-head"><span class="mod-ico">${MOD_ICONS[m.icon]||MOD_ICONS.tool}</span>
      <div><div class="ct" title="${esc(m.title)}">${esc(m.title)}</div><div class="mod-cat" title="${esc(m.category_title)}">${esc(m.category_title)}${m.user?' · <span class="st info">мой</span>':""}</div></div></div>
    <div class="cm">${esc(m.description)}</div>
    <div class="mod-feats">${m.features.slice(0,4).map(f=>`<span class="st info">${esc(f)}</span>`).join("")}${m.features.length>4?`<span class="st mute" title="${esc(m.features.slice(4).join(" · "))}">+${m.features.length-4}</span>`:""}</div>
    ${(m.tags||[]).length?`<div class="mod-tags">${m.tags.slice(0,6).map(t=>`<button type="button" class="mtag" data-modtag="${esc(t)}">#${esc(t)}</button>`).join("")}</div>`:""}
    <div class="actions" style="margin-top:auto;padding-top:12px">
      <button class="btn small primary" data-open-mod="${esc(m.id)}">Открыть</button>
      <button class="btn small ghost" data-mod-info="${esc(m.id)}" title="${(window.LITAGENT_LANG&&LITAGENT_LANG()==='en')?'full description':'полное описание'}">${(window.LITAGENT_LANG&&LITAGENT_LANG()==='en')?"Description":"Описание"}</button>
      <span class="st mute" title="${(window.LITAGENT_LANG&&LITAGENT_LANG()==='en')?'module version':'версия модуля'}">v${esc(m.version)}</span>
      <span class="st ok" style="margin-left:auto">${(window.LITAGENT_LANG&&LITAGENT_LANG()==='en')?'free':'бесплатно'}</span></div></div>`).join("");
}
/* ---------- «соты» модулей (как Apple Watch: фокус в центре, пан/зум, доводка) ---------- */
let modView="cards";
const H={tx:0,ty:0,k:1,pointers:new Map(),pinch:0,moved:0,pan:null,bound:false,cells:[],snapRaf:0,inertiaRaf:0,zoomTimer:0,downCell:null,ww:800,wh:600,focus:null,vx:0,vy:0,lastT:0,lastP:null};
const CAT_PALETTE=["#e2b04a","#7fd4c1","#8fb8e8","#e08585","#b48fe0","#8fd18f","#e0a4c8","#a8b8e8","#d5a03f","#7fc9c9","#c9a86a","#8f9fd5","#d58f9f","#9fd5a8"];
function catColor(cat){
  const cats=((modData&&modData.categories)||[]).map(c=>c.id);
  let i=cats.indexOf(cat);
  if(i<0){let h=0;for(const ch of String(cat))h=(h*31+ch.charCodeAt(0))>>>0;i=h%CAT_PALETTE.length;}
  return CAT_PALETTE[i%CAT_PALETTE.length];
}
function modColor(m){return m.color||catColor(m.category);}   // манифест может задать свой color
function hexA(hex,a){const n=parseInt(hex.slice(1),16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`;}
/* соты: два контекста — каталог и область; HC — активный */
const HA={tx:0,ty:0,k:1,pointers:new Map(),pinch:0,moved:0,pan:null,bound:false,cells:[],snapRaf:0,inertiaRaf:0,zoomTimer:0,downCell:null,ww:800,wh:600,focus:null,vx:0,vy:0,lastT:0,lastP:null};
let HC=null;
function honeyCtx(key){
  return key==="area"
    ? {wrap:$("#area-honey"),world:$("#area-honey-world"),legend:$("#area-honey-legend"),S:HA}
    : {wrap:$("#mod-honey"),world:$("#honey-world"),legend:$("#honey-legend"),S:H};
}
function renderHoney(list,key){
  HC=honeyCtx(key||"catalog");
  const wrap=HC.wrap, world=HC.world;
  HC.S.cells=[];
  const legend=HC.legend;
  if(!list.length){world.innerHTML='<div class="empty" style="position:absolute;left:0;top:40%;width:100%">Ничего не нашлось.</div>';if(legend)legend.innerHTML="";return;}
  const sx=112, sy=96, cols=6;
  let html="";
  list.forEach((m,i)=>{const row=Math.floor(i/cols), col=i%cols;
    const x=col*sx+(row%2?sx/2:0), y=row*sy; const c=modColor(m);
    html+=`<button class="honey-cell" data-honey="${esc(m.id)}" style="left:${x}px;top:${y}px">
      <span class="honey-ico" style="background:${hexA(c,0.16)};border-color:${hexA(c,0.55)};color:${c}">${MOD_ICONS[m.icon]||MOD_ICONS.tool}</span>
      <span class="honey-label">${esc(m.title)}</span></button>`;});
  world.innerHTML=html;
  HC.S.cells=[...world.querySelectorAll("[data-honey]")].map(el=>{const x=parseFloat(el.style.left),y=parseFloat(el.style.top);
    return {id:el.dataset.honey,x,y,cx:x+50,cy:y+48,el};});
  const rows=Math.ceil(list.length/cols);
  HC.S.ww=cols*sx+sx/2+100; HC.S.wh=rows*sy+120;
  const mid=HC.S.cells[Math.floor(HC.S.cells.length/2)]||HC.S.cells[0];
  HC.S.k=honeyKMin()+0.6*(3-honeyKMin());
  HC.S.tx=wrap.clientWidth/2-mid.cx*HC.S.k; HC.S.ty=wrap.clientHeight/2-mid.cy*HC.S.k;
  honeySetFocus(mid);
  if(legend){
    const by={}; list.forEach(m=>{(by[m.category]=by[m.category]||{n:0,t:m.category_title}).n++;});
    legend.innerHTML=Object.entries(by).map(([cat,v])=>`<span><span class="dot" style="background:${catColor(cat)}"></span>${esc(v.t)} · ${v.n}</span>`).join("");
  }
  honeyApply(); honeyBind();
}
function honeyKMin(){
  const wrap=HC.wrap;
  return Math.max(wrap.clientWidth/HC.S.ww, wrap.clientHeight/HC.S.wh, 0.4);
}
function honeyBounds(){
  const wrap=HC.wrap; const W=wrap.clientWidth, Hh=wrap.clientHeight;
  HC.S.k=Math.min(3,Math.max(honeyKMin(),HC.S.k));
  // диапазон, в котором ЛЮБУЮ ячейку можно довести до центра (крайние ряды досягаемы)
  HC.S.tx=Math.min(W/2-50*HC.S.k, Math.max(W/2-(HC.S.ww-50)*HC.S.k, HC.S.tx));
  HC.S.ty=Math.min(Hh/2-48*HC.S.k, Math.max(Hh/2-(HC.S.wh-48)*HC.S.k, HC.S.ty));
}
function honeyApply(){
  honeyBounds();
  const wrap=HC.wrap;
  HC.world.style.transform=`translate(${HC.S.tx}px,${HC.S.ty}px) scale(${HC.S.k})`;
  const W=wrap.clientWidth, Hh=wrap.clientHeight;
  // сила фокуса от положения в диапазоне зума: на максимальном отдалении (kMin) = 0 → блюра нет, все равномерны
  const kMin=honeyKMin();
  const fs=Math.min(1,Math.max(0,(HC.S.k-kMin)/Math.max(0.001,3-kMin))*1.4);
  const R=Math.min(W,Hh)*0.42;
  HC.S.cells.forEach(c=>{
    const sx=HC.S.tx+c.cx*HC.S.k, sy=HC.S.ty+c.cy*HC.S.k;
    const d=Math.hypot(sx-W/2, sy-Hh/2);
    const f=Math.min(1,Math.max(0,1-d/R));
    const s=1+fs*(0.55*f-0.25);
    const blur=fs*(1-f)*4;
    c.el.style.transform=`scale(${s.toFixed(3)})`;
    c.el.style.zIndex=String(Math.round(f*100));
    /* фокус-эффекты (блюр, полупрозрачность) — только на иконке; подпись всегда чёткая */
    const ico=c.el.firstElementChild, lab=c.el.lastElementChild;
    ico.style.filter=blur>0.15?`blur(${blur.toFixed(2)}px)`:"none";
    ico.style.opacity=(1-0.35*(1-f)*fs).toFixed(2);
    lab.style.opacity="1"; lab.style.filter="none";
    /* размер подписи на экране не зависит от зума: компенсируем масштаб мира и фокуса */
    lab.style.fontSize=Math.min(40,Math.max(4,10/(HC.S.k*s))).toFixed(2)+"px";
    lab.style.maxWidth=Math.min(400,Math.max(40,92/(HC.S.k*s))).toFixed(0)+"px";
    lab.style.display=(HC.S.k>=0.6||f>0.5)?"":"none";   // в сильном отдалении — только подписи у центра
  });
}
function honeyZoom(f){                                  // зум от центра окна контейнера (щипок/по умолчанию)
  const wrap=HC.wrap; honeyZoomAt(wrap.clientWidth/2, wrap.clientHeight/2, f);
}
function honeyZoomAt(sx,sy,f){                          // зум в сторону курсора/пальца
  const nk=Math.min(3,Math.max(honeyKMin(),HC.S.k*f));
  HC.S.tx=sx-(sx-HC.S.tx)*(nk/HC.S.k); HC.S.ty=sy-(sy-HC.S.ty)*(nk/HC.S.k); HC.S.k=nk; honeyApply();
}
function honeyCenterOn(c){
  const wrap=HC.wrap; const W=wrap.clientWidth, Hh=wrap.clientHeight;
  const tx0=HC.S.tx,ty0=HC.S.ty, tx1=W/2-c.cx*HC.S.k, ty1=Hh/2-c.cy*HC.S.k, t0=performance.now();
  cancelAnimationFrame(HC.S.snapRaf);
  const step=t=>{const p=Math.min(1,(t-t0)/140), e=1-Math.pow(1-p,3);
    HC.S.tx=tx0+(tx1-tx0)*e; HC.S.ty=ty0+(ty1-ty0)*e; honeyApply();
    if(p<1)HC.S.snapRaf=requestAnimationFrame(step);};
  HC.S.snapRaf=requestAnimationFrame(step);
}
function honeyFocus(c){
  honeySetFocus(c);
  honeyCenterOn(c);
}
function honeySnap(){
  const wrap=HC.wrap; if(!HC.S.cells.length)return;
  if(!honeyShouldSnap()){honeySetFocus(null);return;}   // в обзоре (сильное отдаление) не центрируем
  const W=wrap.clientWidth, Hh=wrap.clientHeight;
  let best=null,bd=1e9;
  HC.S.cells.forEach(c=>{const d=Math.hypot(HC.S.tx+c.cx*HC.S.k-W/2, HC.S.ty+c.cy*HC.S.k-Hh/2); if(d<bd){bd=d;best=c;}});
  if(best){honeySetFocus(best);honeyCenterOn(best);}
}
function honeyAmbient(color){
  HC.wrap.style.setProperty("--honey-tint", hexA(color||"#e2b04a",0.12));
}
function honeySetFocus(c){
  HC.S.focus=c?c.id:null;
  HC.S.cells.forEach(x=>x.el.classList.toggle("focused",!!c&&x.id===c.id));
  if(c){const m=((modData&&modData.modules)||[]).find(m=>m.id===c.id); honeyAmbient(m?modColor(m):null);}
}
function honeyInertia(){
  cancelAnimationFrame(HC.S.inertiaRaf);
  const step=()=>{
    HC.S.vx*=0.90; HC.S.vy*=0.90;
    HC.S.tx+=HC.S.vx; HC.S.ty+=HC.S.vy; honeyApply();
    if(Math.abs(HC.S.vx)>0.6||Math.abs(HC.S.vy)>0.6){HC.S.inertiaRaf=requestAnimationFrame(step);}
    else if(honeyShouldSnap())honeySnap();else honeySetFocus(null);
  };
  HC.S.inertiaRaf=requestAnimationFrame(step);
}
function honeyShouldSnap(){const kMin=honeyKMin();return HC.S.k>kMin+0.2*(3-kMin);}
function honeyZoomSettle(){
  clearTimeout(HC.S.zoomTimer);
  if(honeyShouldSnap())HC.S.zoomTimer=setTimeout(()=>honeySnap(),100);   // после зума центрируем соту (только в режиме фокуса)
  else honeySetFocus(null);
}
function honeyBind(){
  if(HC.S.bound)return; HC.S.bound=true;
  const wrap=HC.wrap;
  const pos=e=>{const b=wrap.getBoundingClientRect();return {x:e.clientX-b.left,y:e.clientY-b.top};};
  wrap.addEventListener("pointerdown",e=>{cancelAnimationFrame(HC.S.snapRaf);cancelAnimationFrame(HC.S.inertiaRaf);clearTimeout(HC.S.zoomTimer);
    wrap.setPointerCapture(e.pointerId);const p=pos(e);
    HC.S.pointers.set(e.pointerId,p); HC.S.moved=0; HC.S.downCell=e.target.closest("[data-honey]");
    HC.S.vx=0;HC.S.vy=0;HC.S.lastT=performance.now();HC.S.lastP=p;
    if(HC.S.pointers.size===2){const [a,b]=[...HC.S.pointers.values()];HC.S.pinch=Math.hypot(a.x-b.x,a.y-b.y);HC.S.pan=null;return;}
    HC.S.pan={x:p.x,y:p.y,tx:HC.S.tx,ty:HC.S.ty}; wrap.classList.add("dragging");});
  wrap.addEventListener("pointermove",e=>{const p=pos(e);
    if(HC.S.pointers.has(e.pointerId))HC.S.pointers.set(e.pointerId,p);
    if(HC.S.pointers.size===2){const [a,b]=[...HC.S.pointers.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);
      if(HC.S.pinch)honeyZoomAt((a.x+b.x)/2,(a.y+b.y)/2,d/HC.S.pinch);HC.S.pinch=d;HC.S.moved=99;honeyZoomSettle();return;}
    if(HC.S.pan){const dx=p.x-HC.S.pan.x,dy=p.y-HC.S.pan.y;HC.S.moved=Math.max(HC.S.moved,Math.abs(dx)+Math.abs(dy));
      const now=performance.now(), dt=Math.max(1,now-HC.S.lastT);
      HC.S.vx=0.6*HC.S.vx+0.4*((p.x-HC.S.lastP.x)/dt*16); HC.S.vy=0.6*HC.S.vy+0.4*((p.y-HC.S.lastP.y)/dt*16);
      HC.S.lastT=now;HC.S.lastP=p;
      HC.S.tx=HC.S.pan.tx+dx;HC.S.ty=HC.S.pan.ty+dy;honeyApply();}});
  const up=e=>{HC.S.pointers.delete(e.pointerId);HC.S.pinch=0;wrap.classList.remove("dragging");
    const wasPan=HC.S.pan; HC.S.pan=null;
    if(wasPan&&HC.S.moved<6&&HC.S.downCell){
      const id=HC.S.downCell.dataset.honey; const c=HC.S.cells.find(x=>x.id===id);
      const W=wrap.clientWidth,Hh=wrap.clientHeight;
      const d=c?Math.hypot(HC.S.tx+c.cx*HC.S.k-W/2, HC.S.ty+c.cy*HC.S.k-Hh/2):1e9;
      if(!honeyShouldSnap()){ showPage("modules",id); }   // в обзоре тап сразу открывает
      else if(c&&d<30){ showPage("modules",id); }        // тап по центральной (резкой) — открыть
      else if(c){ honeyFocus(c); }                  // тап по размытой — выбрать и довести в центр
    }
    else if(wasPan){ honeyInertia(); }
    HC.S.downCell=null; HC.S.moved=0;};
  wrap.addEventListener("pointerup",up); wrap.addEventListener("pointercancel",up);
  wrap.addEventListener("wheel",e=>{e.preventDefault();const p=pos(e);honeyZoomAt(p.x,p.y,Math.exp(-e.deltaY*0.0012));honeyZoomSettle();},{passive:false});
}
function setModView(v){
  modView=v;
  $("#mod-view-seg").classList.toggle("right",v==="honey");
  $$("#mod-view-seg button").forEach(b=>b.classList.toggle("active",b.dataset.modview===v));
  renderModules();
}
$$("#mod-view-seg button").forEach(b=>b.onclick=()=>setModView(b.dataset.modview));
/* вид по умолчанию: телефон → соты/граф, десктоп → карточки/список */
const IS_MOBILE=window.matchMedia("(max-width:820px)").matches;
function applyDefaultViews(){
  modView=IS_MOBILE?"honey":"cards";
  libView=IS_MOBILE?"graph":"list";
  $("#mod-view-seg").classList.toggle("right",modView==="honey");
  $$("#mod-view-seg button").forEach(b=>b.classList.toggle("active",b.dataset.modview===modView));
  $("#lib-view-seg").classList.toggle("right",libView==="graph");
  $$("#lib-view-seg button").forEach(b=>b.classList.toggle("active",b.dataset.libview===libView));
}
function openModule(id){
  const m=modData&&modData.modules.find(x=>x.id===id);
  if(m&&m.user){openUserModule(id,"/api/my/modules/"+id+"/page","мой модуль");return;}
  modReturn=($("#mod-area-view").style.display!=="none"&&curArea)?{area:curArea.id}:{catalog:true};
  $("#modules-catalog").style.display="none";$("#mod-areas").style.display="none";$("#mod-area-view").style.display="none";
  $("#module-view").style.display="";
  $("#mod-view-title").textContent=m?m.title:"";
  $("#mod-newtab").href="/modules/"+encodeURIComponent(id)+"/embed"+(window.langQs?langQs():"");
  $("#mod-frame").removeAttribute("sandbox");   // встроенные модули доверенные, им нужен same-origin
  frameGo("/modules/"+encodeURIComponent(id)+"/embed"+(window.langQs?langQs():""));
  const mp=pagePath("modules",id);
  if(location.pathname!==mp)history.replaceState(null,"",mp);
}
let modReturn=null;
/* области страницы модулей: каталог / конструктор / магазин / мои */
let modArea="areas";
let pillRaf=0;
function syncModPill(tries){
  if(tries===undefined)tries=30;
  const act=$("#mod-area-seg button.active"),pill=$("#mod-area-seg .pill");
  if(!act||!pill)return;
  if(!act.offsetWidth&&tries>0){cancelAnimationFrame(pillRaf);pillRaf=requestAnimationFrame(()=>syncModPill(tries-1));return;}
  pill.style.transform="none";pill.style.left=act.offsetLeft+"px";pill.style.width=act.offsetWidth+"px";
}
/* window.syncModPill — это и есть функция выше (глобальная декларация); обёрткой не перекрывать! */
window.syncHoneyOnShow=syncHoneyOnShow;
function setModArea(a){
  modArea=a;
  $$("#mod-area-seg button").forEach(b=>b.classList.toggle("active",b.dataset.modarea===a));
  syncModPill(30);
  $("#mod-areas").style.display=a==="areas"?"":"none";
  $("#mod-area-view").style.display="none";
  $("#modules-catalog").style.display=a==="catalog"?"":"none";
  $("#mod-builder").style.display=a==="builder"?"":"none";
  $("#mod-shop").style.display=a==="shop"?"":"none";
  $("#mod-mine").style.display=a==="mine"?"":"none";
  $("#module-view").style.display="none";
  if(a==="areas"){ensureAreas();syncModPill(30);}
  if(a==="catalog"){
    if(!modData){catalogLoading();fetchCatalog().then(syncHoneyOnShow,()=>catalogFailed());}
    else syncHoneyOnShow();   // соты могли считаться скрытыми — пересчёт после показа
  }
  if(a==="builder")initBuilder();
  if(a==="shop")renderShop();
  if(a==="mine")renderMine();
}
function catalogLoading(){
  const en=window.LITAGENT_LANG&&LITAGENT_LANG()==="en";
  $("#mod-list").innerHTML=`<div class="hint" style="grid-column:1/-1;padding:14px">${en?"Loading catalog…":"Загружаю каталог…"}</div>`;
}
function catalogFailed(){
  const en=window.LITAGENT_LANG&&LITAGENT_LANG()==="en";
  $("#mod-list").innerHTML=`<div class="empty" style="grid-column:1/-1">${en?"Could not load catalog. ":"Не удалось загрузить каталог. "}<button class="btn small" id="catalog-retry">${en?"Retry":"Повторить"}</button></div>`;
  const b=$("#catalog-retry");if(b)b.onclick=()=>{catalogLoading();fetchCatalog().then(syncHoneyOnShow,()=>catalogFailed());};
}
/* соты в скрытом контейнере получают нулевой размер — пересобираем после показа вкладки */
function syncHoneyOnShow(){
  if(!modData||modView!=="honey")return;
  const w=$("#honey-world");
  if(!w)return;
  if(!$("#mod-honey").clientWidth||$("#honey-world").childElementCount===0){renderModules();return;}
  requestAnimationFrame(()=>{if(modView==="honey"&&$("#mod-honey").clientWidth)renderHoney(modFiltered());});
}
$("#mod-area-seg").addEventListener("click",e=>{
  const b=e.target.closest("button[data-modarea]");if(b)setModArea(b.dataset.modarea);
});
window.addEventListener("resize",()=>syncModPill(30));
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>syncModPill(3));
$("#mod-cats").addEventListener("click",e=>{
  const b=e.target.closest("[data-modcat]");if(!b)return;
  modCat=b.dataset.modcat;renderModCats();renderModules();
});
$("#mod-q").addEventListener("input",renderModules);
$("#mod-list").addEventListener("click",e=>{
  const t=e.target.closest("[data-modtag]");
  if(t){ $("#mod-q").value=t.dataset.modtag; renderModules(); return; }
  const i=e.target.closest("[data-mod-info]");
  if(i){ showModInfo(i.dataset.modInfo); return; }
  const b=e.target.closest("[data-open-mod]");if(b)showPage("modules",b.dataset.openMod);
});
function showModInfo(id){
  const m=modData&&modData.modules.find(x=>x.id===id); if(!m)return;
  $("#mod-info-title").textContent=m.title;
  $("#mod-info-cat").textContent=m.category_title;
  $("#mod-info-body").textContent=m.description||"";
  $("#mod-info-feats").innerHTML=(m.features||[]).map(f=>`<span class="st info">${esc(f)}</span>`).join("")||'<span class="hint">—</span>';
  const tg=$("#mod-info-tags");
  if(tg){tg.style.display=(m.tags||[]).length?"":"none";
    tg.innerHTML=(m.tags||[]).map(t=>`<button type="button" class="mtag" data-modtag="${esc(t)}">#${esc(t)}</button>`).join("");}
  $("#mod-info").style.display="flex";
}
$("#mod-info").addEventListener("click",e=>{
  const t=e.target.closest("[data-modtag]");
  if(t){ $("#mod-info").style.display="none"; setModArea("catalog"); $("#mod-q").value=t.dataset.modtag; renderModules(); }
});
$("#mod-info-close").onclick=()=>{$("#mod-info").style.display="none";};
$("#mod-info").addEventListener("click",e=>{if(e.target.id==="mod-info")$("#mod-info").style.display="none";});
$("#mod-back").onclick=()=>{ if(modReturn&&modReturn.area)openArea(modReturn.area); else setModArea("catalog"); };
