/* litagent web — ядро: помощники, навигация, общее состояние.
   Часть общего фронта: глобальные функции/переменные других файлов static/js доступны
   (порядок подключения задан в index.html). Правится руками, без сборщиков. */
"use strict";
const $=(s,root)=>(root||document).querySelector(s), $$=(s,root)=>[...(root||document).querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let S=null, CFG=null, curJob=null, jobSince=0, jobTimer=null, jobStart=null;
let ME=null, ACCOUNTS=false, PUBLIC_ONLY=false;
let libData=null, libShown=60, libSel=new Set(), libTagSel=new Set(), tagInputPk=null, libOpen=new Set(), libTagsOpen=false, tagOpen=new Set();

async function api(path,opts={}){
  const r=await fetch(path,{headers:{"Content-Type":"application/json"},...opts});
  let data=null; try{data=await r.json();}catch(e){}
  if(!r.ok){const e=data&&data.error;const err=new Error(typeof e==="string"?e:"Ошибка запроса");err.detail=e;err.status=r.status;throw err;}
  return data;
}
function trMsg(s){ if(s==null)return s; if(window.LITAGENT_LANG&&LITAGENT_LANG()==='en'&&window.LITAGENT_LOOKUP){var r=LITAGENT_LOOKUP(String(s)); return r==null?String(s):r;} return String(s); }
function toast(msg,kind="ok"){
  const t=document.createElement("div");t.className="toast "+kind;t.textContent=trMsg(msg);$("#toasts").append(t);
  setTimeout(()=>{t.classList.add("out");setTimeout(()=>t.remove(),260);},4200);
}
function confirmBox(title,text){
  return new Promise(res=>{
    $("#modal-title").textContent=trMsg(title);$("#modal-text").textContent=trMsg(text);$("#modal").style.display="flex";
    const done=v=>{$("#modal").style.display="none";$("#modal-yes").onclick=$("#modal-no").onclick=null;res(v);};
    $("#modal-yes").onclick=()=>done(true);$("#modal-no").onclick=()=>done(false);
  });
}
const fmtRunId=id=>{const m=/^(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})(\d{2})$/.exec(id||"");return m?`${m[3]}.${m[2]}.${m[1]} ${m[4]}:${m[5]}:${m[6]}`:id;};
const mb=n=>(n/1048576).toFixed(1)+" МБ";
const fileHref=f=>"/files/"+String(f).split("/").map(encodeURIComponent).join("/");
// скрываем абсолютные пути из отображаемой CLI-команды запуска
function cliSafe(s){return String(s||"").replace(/(--(?:config|out|sites-file|presets-file|topics-file|goal-file))\s+\S+/g,"$1 …");}
const TRASH_SVG='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4a1 1 0 011-1h6a1 1 0 011 1v2M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>';

/* ---------- навигация (роутинг по путям, без #) ---------- */
const loaders={search:(...a)=>loadSearch(...a),library:(...a)=>loadLibrary(...a),runs:(...a)=>loadRuns(...a),modules:(...a)=>loadModules(...a),config:(...a)=>loadConfig(...a),account:(...a)=>loadAccount(...a),admin:(...a)=>loadAdmin(...a)};
function langPrefix(){ return (window.LITAGENT_LANG&&LITAGENT_LANG()==='ru')?'/ru':''; }
function pagePath(name,arg){
  if(name==="search")return langPrefix()+"/";
  return langPrefix()+"/"+name+(arg?"/"+arg:"");
}
function hrefFor(name,arg){ return pagePath(name,arg); }
function parsePath(){
  let p=location.pathname;
  if(p.startsWith("/ru"))p=p.slice(3);
  p=p.replace(/^\/+/,"").replace(/\/+$/,"");
  if(!p)return ["search",""];
  const [name,...rest]=p.split("/");
  return [name,rest.join("/")];
}
let routedPath=null;
function showPage(name,arg,fromPop){
  if(name==="presets"||name==="sites"){arg=name;name="config";}   // пресеты и сайты — вкладки конфига
  if(!loaders[name])name="search";
  if(PUBLIC_ONLY&&name!=="modules"){ showAuthGate(); return; }
  if(ACCOUNTS&&!ME&&!PUBLIC_ONLY){ showAuthGate(); return; }
  $$(".page").forEach(p=>p.classList.toggle("active",p.id==="page-"+name));
  if(name==="modules"&&window.syncModPill){requestAnimationFrame(()=>{syncModPill();if(window.syncHoneyOnShow)syncHoneyOnShow();});}
  $$("#nav button").forEach(b=>b.classList.toggle("active",b.dataset.page===name));
  closeNav(); setMobileTitle(name);
  const path=pagePath(name,arg);
  routedPath=location.pathname;
  if(location.pathname!==path){
    if(fromPop)history.replaceState(null,"",path);
    else history.pushState(null,"",path);
    routedPath=path;
  }
  loaders[name](arg).catch(e=>toast(e.message,"bad"));
}
function routePath(){
  if(routedPath===location.pathname)return;
  const [name,arg]=parsePath();
  showPage(name,arg,true);
}
$("#nav").addEventListener("click",e=>{const b=e.target.closest("button[data-page]");if(b)showPage(b.dataset.page);});
/* мобильное выдвижное меню */
const PAGE_TITLES={search:"Поиск",library:"Библиотека",runs:"Запуски",modules:"Модули",config:"Конфиг",account:"Аккаунт",admin:"Админ"};
function setMobileTitle(name){const el=$("#m-page-title");if(el)el.textContent=PAGE_TITLES[name]||"litagent";}
function closeNav(){document.body.classList.remove("nav-open");const t=$("#nav-toggle");if(t)t.setAttribute("aria-expanded","false");}
function openNav(){document.body.classList.add("nav-open");const t=$("#nav-toggle");if(t)t.setAttribute("aria-expanded","true");}
$("#nav-toggle").addEventListener("click",()=>document.body.classList.contains("nav-open")?closeNav():openNav());
$("#nav-backdrop").addEventListener("click",closeNav);
window.addEventListener("keydown",e=>{if(e.key==="Escape")closeNav();});
window.addEventListener("popstate",routePath);

/* ---------- общее состояние ---------- */
async function refreshState(){S=await api("/api/state");if(S.account)ME=S.account;renderSidebar();renderUserArea();}
function renderSidebar(){
  const em=$("#chip-email");
  if(ACCOUNTS&&ME){em.style.display="none";}   // в режиме аккаунтов почта — только чипом аккаунта, второй чип не нужен
  else{em.style.display="";em.className="chip "+(S.email?"on":"off");em.querySelector(".ct").textContent=S.email||"e-mail не задан";}
  const ll=$("#chip-llm");
  if(ACCOUNTS&&ME&&ME.role!=="admin")ll.style.display="none";   // обычным пользователям нейросеть не показываем
  else{ll.style.display="";ll.className="chip on";
    ll.querySelector(".ct").textContent=S.llm.active?`LLM: ${S.llm.active}`:(S.llm.provider==="none"?"LLM: эвристика":`LLM: ${S.llm.provider} · ${S.llm.model}`);}
}
function sourceChips(container,selected){
  const c=$(container);c.innerHTML="";
  const all=[...S.sources.builtin.map(n=>({name:n})),...S.sources.custom];
  for(const s of all){
    const b=document.createElement("button");b.type="button";b.className="tchip"+(selected.includes(s.name)?" on":"");
    b.dataset.src=s.name;
    b.innerHTML=esc(s.name)+(s.title?`<span class="mark">${esc(s.title)}</span>`:"")+(s.enabled===false?'<span class="mark">выкл</span>':"");
    b.onclick=()=>b.classList.toggle("on");
    c.append(b);
  }
}
const chipSelection=container=>$$(container+" .tchip.on").map(b=>b.dataset.src);
function flagPayload(container){
  const o={};$$(container+" .tchip").forEach(b=>{if(b.classList.contains("on"))o[b.dataset.flag]=true;});return o;
}
function numVal(id){const v=$(id).value.trim();return v===""?null:Number(v);}
function lines(id){return $(id).value.split("\n").map(s=>s.trim()).filter(Boolean);}
