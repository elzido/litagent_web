/* litagent web — поиск-диалог: лента сообщений, один запрос = цель + параметры,
   отчёты о поиске и скачивании — сообщения ленты. Настройки запроса — выдвижная панель.
   Часть общего фронта: глобальные функции/переменные других файлов static/js доступны
   (порядок подключения задан в index.html). Правится руками, без сборщиков. */
/* ---------- поиск-диалог ---------- */
let mode="auto";
$("#mode-seg").addEventListener("click",e=>{
  const b=e.target.closest("button[data-mode]");if(!b)return;
  setChatMode(b.dataset.mode);
});
function setChatMode(m){
  mode=m;
  $("#mode-seg").classList.toggle("right",mode==="manual");
  $$("#mode-seg button").forEach(x=>x.classList.toggle("active",x.dataset.mode===mode));
  $("#form-manual").style.display=mode==="manual"?"":"none";
  $("#form-auto").style.display=mode==="auto"?"":"none";
  $("#chat-input").placeholder=mode==="auto"
    ?"Цель и параметры одним сообщением: «найди статьи по графовым нейросетям 2020–2024, только OA, скачай 20 PDF»"
    :"Темы мини-языка, по одной на строку: «graph neural networks; drug discovery | drug design; -review». Параметры — в настройках.";
}
$("#chat-settings").onclick=()=>{
  const p=$("#chat-settings-panel");
  p.style.display=p.style.display==="none"?"":"none";
  $("#chat-settings").classList.toggle("primary",p.style.display!=="none");
};
$("#chat-clear").onclick=async()=>{
  if(!await confirmBox("Очистить ленту?","История диалога будет удалена у вашего аккаунта. Библиотека и запуски не затрагиваются."))return;
  try{await api("/api/chat/clear",{method:"POST",body:"{}"});$("#chat-log").innerHTML="";chatEmpty();toast("Лента очищена.","ok");}
  catch(e){toast(e.message,"bad");}
};
$$("#m-flags,#a-flags").forEach(c=>c.addEventListener("click",e=>{
  const b=e.target.closest(".tchip");
  if(!b)return;
  b.classList.toggle("on");
  syncUnlimited(c.id);
}));
function syncUnlimited(cid){
  const pref=cid==="m-flags"?"m":"a";
  const chip=$("#"+cid+" [data-flag='unlimited']");
  const on=!!(chip&&chip.classList.contains("on"));
  ["#"+pref+"-max-downloads","#"+pref+"-count"].forEach(id=>{
    const el=$(id);if(!el)return;
    el.disabled=on;
    const fld=el.closest(".field")||el.parentElement;
    if(fld)fld.classList.toggle("disabled-field",on);
    if(on)el.value="";
  });
  const nd=$("#"+cid+" [data-flag='no_download']");
  if(on&&nd&&nd.classList.contains("on"))nd.classList.remove("on");
}
/* параметры умолчания из панели настроек (цель/темы приходят сообщением) */
function chatParams(){
  const p=mode==="manual"?manualPayload():autoPayload();
  delete p.mode;delete p.topics;delete p.goal;
  return p;
}
function manualPayload(){
  const raw={};for(const ln of lines("#m-raw")){const i=ln.indexOf("=");if(i>0)raw[ln.slice(0,i).trim()]=ln.slice(i+1).trim();}
  return {mode:"manual",topics:[],preset:$("#m-preset").value,
    sources:chipSelection("#m-sources"),year_from:numVal("#m-year-from"),year_to:numVal("#m-year-to"),
    limit:numVal("#m-limit"),count:numVal("#m-count"),max_downloads:numVal("#m-max-downloads"),workers:numVal("#m-workers"),
    arxiv_cats:$("#m-arxiv-cats").value.split(",").map(s=>s.trim()).filter(Boolean),
    group:lines("#m-group"),exclude:lines("#m-exclude"),raw,
    save_preset:$("#m-save-name").value.trim(),preset_desc:$("#m-save-desc").value.trim(),
    ...flagPayload("#m-flags")};
}
function autoPayload(){
  return {mode:"auto",goal:$("#a-goal").value.trim(),sources:chipSelection("#a-sources"),
    year_from:numVal("#a-year-from"),year_to:numVal("#a-year-to"),limit:numVal("#a-limit"),
    count:numVal("#a-count"),max_downloads:numVal("#a-max-downloads"),workers:numVal("#a-workers"),
    rounds:numVal("#a-rounds"),min_results:numVal("#a-min-results"),min_score:numVal("#a-min-score"),
    ...flagPayload("#a-flags")};
}
async function loadSearch(){
  await refreshState();
  $("#search-warn").innerHTML=S.email?"":'<div class="warn-banner">Не задан контактный e-mail — реальные запросы не отправятся. Укажите его в <a href="#config" onclick="showPage(\'config\');return false">конфиге</a>.</div>';
  sourceChips("#m-sources",S.sources.selected||[]);
  sourceChips("#a-sources",S.sources.selected||[]);
  const sel=$("#m-preset"),cur=sel.value;
  sel.innerHTML='<option value="">— без пресета —</option>'+S.presets.map(p=>`<option value="${esc(p.name)}">${esc(p.name)}${p.description?" — "+esc(p.description):""}</option>`).join("");
  sel.value=cur;
  $("#a-notes").textContent="Заметки для модели: "+(((CFG&&CFG.cfg.auto.notes)||[]).map(p=>String(p).split("/").pop())).join(", ")+" (меняются в конфиге).";
  let pq=null;
  try{pq=localStorage.getItem("litagent_picos_query");if(pq)localStorage.removeItem("litagent_picos_query");}catch(e){}
  if(pq){
    setChatMode("manual");
    $("#chat-input").value=pq;
    $("#picos-note").style.display="";
  }
  const d=await api("/api/chat");
  $("#chat-log").innerHTML="";
  (d.messages||[]).forEach(m=>chatRender(m));
  chatEmpty();
  chatScroll();
  if(S.job&&S.job.state==="running"&&curJob!==S.job.id)attachJob(S.job.id);
}
$("#picos-note-close").onclick=()=>{$("#picos-note").style.display="none";};
/* ---------- лента ---------- */
const CHAT_LOGO='<svg width="54" height="54" viewBox="0 0 34 34" fill="none" aria-hidden="true"><path d="M5 8.5c4-2.2 8-2.2 12 0v17c-4-2.2-8-2.2-12 0v-17z" stroke="#e2b04a" stroke-width="1.6" fill="rgba(226,176,74,.09)"/><path d="M29 8.5c-4-2.2-8-2.2-12 0v17c4-2.2 8-2.2 12 0v-17z" stroke="#e2b04a" stroke-width="1.6" fill="rgba(226,176,74,.09)"/><path d="M17 3.2l1.1 2.6 2.6 1.1-2.6 1.1L17 10.6l-1.1-2.6-2.6-1.1 2.6-1.1L17 3.2z" fill="#e2b04a"/></svg>';
function chatEmpty(){
  const l=$("#chat-log");
  const e=$("#chat-empty");
  if(!l.querySelector(".chat-msg")){
    if(!e)l.innerHTML=`<div id="chat-empty" class="chat-empty">${CHAT_LOGO}
      <div class="t1">Начните диалог с агентом</div>
      <div class="t2">Опишите цель поиска и параметры одним сообщением — агент найдёт статьи и пришлёт отчёт сюда. Пример: «найди статьи по графовым нейросетям 2020–2024, только OA, скачай 20 PDF».</div></div>`;
  }else if(e)e.remove();
}
function chatScroll(){const l=$("#chat-log");l.scrollTop=l.scrollHeight;}
function chatBubble(m){
  const el=document.createElement("div");
  el.className="chat-msg "+(m.role==="user"?"user":"assistant");
  el.dataset.mid=m.id||"";
  if(m.job)el.dataset.job=m.job;
  $("#chat-log").append(el);
  return el;
}
function chatParamsChips(p){
  if(!p)return "";
  const bits=[];
  if(p.year_from||p.year_to)bits.push(`годы: ${p.year_from||"…"}–${p.year_to||"…"}`);
  if(p.oa_only)bits.push("только OA");
  if(p.pdf_only)bits.push("только с PDF");
  if(p.no_download)bits.push("только найти");
  if(p.max_downloads!=null)bits.push(`скачать ≤${p.max_downloads}`);
  if(p.count!=null)bits.push(`ровно ${p.count} PDF`);
  if((p.sources||[]).length)bits.push(p.sources.join(", "));
  return bits.length?`<div class="chat-params">${bits.map(b=>`<span class="st info">${esc(b)}</span>`).join("")}</div>`:"";
}
function chatRender(m){
  const el=chatBubble(m);
  if(m.kind==="request"){
    el.innerHTML=`<div class="chat-head"><span class="badge ${m.mode==="auto"?"auto":"manual"}">${m.mode==="auto"?"авто":"ручной"}</span></div>
      <div class="chat-text">${esc(m.text)}</div>${chatParamsChips(m.params)}`;
  }else if(m.kind==="progress"){
    el.innerHTML=`<div class="chat-head"><span class="badge running chat-state">идёт</span>
      <span class="jt chat-title">${esc(m.text||"Задача…")}</span>
      <span class="num chat-elapsed"></span>
      <button class="btn small danger chat-cancel">Отменить</button></div>
      <pre class="chat-console"></pre><div class="progress chat-progress"><div class="bar"></div></div>
      <div class="chat-report"></div>`;
    $(".chat-cancel",el).onclick=()=>cancelJob(m.job);
  }else if(m.kind==="report"){
    el.innerHTML=`<div class="chat-head"><span class="badge done">готово</span><span class="jt">${esc(m.text||"Отчёт")}</span></div>
      <div class="chat-report"><p class="hint">Загружаю отчёт…</p></div>`;
    if(m.run)fillReport($(".chat-report",el),m.run);
  }else if(m.kind==="error"){
    el.innerHTML=`<div class="chat-head"><span class="badge error">ошибка</span></div><div class="chat-text">${esc(m.text||"Запуск завершился с ошибкой.")}</div>`;
  }else{
    el.innerHTML=`<div class="chat-text">${esc(m.text||"")}</div>`;
  }
  chatEmpty();
  return el;
}
async function fillReport(box,runId){
  try{
    const run=await api("/api/runs/"+runId);
    box.innerHTML=reportHTML(run);
    const cands=run.candidates||[];
    if(cands.length)bindPickPanel(box,run.id,cands);
  }catch(e){box.innerHTML=`<p class="hint">Отчёт недоступен: ${esc(e.message)}</p>`;}
}
/* отчёт запуска как сообщение ленты: сводка + таблица кандидатов с выбором */
function reportHTML(run){
  const m=run.meta,d=m.downloads||{};
  const cands=run.candidates||[];
  let html='<div class="stat-chips" style="margin-top:10px">';
  html+=`<div class="stat"><b>${m.total_unique??0}</b>уникальных записей</div>`;
  if(m.downloads){
    html+=`<div class="stat"><b>${d.pdf||0}</b>PDF скачано</div>`;
    if(d.exists)html+=`<div class="stat"><b>${d.exists}</b>уже было</div>`;
    if(d.xml)html+=`<div class="stat"><b>${d.xml}</b>XML</div>`;
    if(d.no_pdf||d.failed)html+=`<div class="stat"><b>${(d.no_pdf||0)+(d.failed||0)}</b>без PDF / ошибок</div>`;
  }
  if(m.target)html+=`<div class="stat"><b>${m.target.reached} из ${m.target.requested}</b>цель по PDF</div>`;
  html+=`</div><div class="launch" style="margin:10px 0"><a class="btn small" href="#runs/${esc(run.id)}" onclick="showPage('runs','${esc(run.id)}');return false">Полный отчёт</a></div>`;
  if(cands.length){
    const untouched=cands.every(c=>!c.status);
    html+=untouched
      ?'<h3 style="margin:12px 0 8px">Выберите статьи для скачивания</h3>'
      :'<h3 style="margin:12px 0 8px">Все найденные статьи</h3>';
    html+=pickPanel(run.id,cands);
  }else html+=resultsTable(run.results);
  return html;
}
/* ---------- отправка и задачи ---------- */
async function sendChat(){
  const text=$("#chat-input").value.trim();
  if(!text){toast("Напишите запрос.","bad");return;}
  $("#chat-send").disabled=true;
  try{
    const r=await api("/api/chat/message",{method:"POST",body:JSON.stringify({text,mode,params:chatParams()})});
    $("#chat-input").value="";
    (r.messages||[]).forEach(m=>chatRender(m));
    chatScroll();
    attachJob(r.job.id);
  }catch(e){toast(e.message,"bad");}
  finally{$("#chat-send").disabled=false;}
}
$("#chat-send").onclick=sendChat;
$("#chat-input").addEventListener("keydown",e=>{
  if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)){e.preventDefault();sendChat();}
});
$("#btn-check").onclick=async()=>{
  $("#btn-check").disabled=true;
  try{const r=await api("/api/check",{method:"POST",body:"{}"});attachJob(r.job.id);}
  catch(e){toast(e.message,"bad");}
  finally{$("#btn-check").disabled=false;}
};
async function cancelJob(id){
  try{await api(`/api/jobs/${id}/cancel`,{method:"POST",body:"{}"});toast("Отменяю… скачанное сохранится на диске.","ok");}
  catch(e){toast(e.message,"bad");}
}
function jobBubble(id){return $(`#chat-log [data-job="${id}"]`);}
async function attachJob(id){
  curJob=id;jobSince=0;jobStart=Date.now();
  if(!jobBubble(id)){
    try{
      const r=await api("/api/chat/append",{method:"POST",body:JSON.stringify({kind:"progress",job:id,text:"Задача…"})});
      chatRender(r.message);
    }catch(e){/* лента не обязательна для поллинга */}
  }
  chatScroll();
  pollJob();
}
async function pollJob(){
  if(!curJob)return;
  let j;
  try{j=await api(`/api/jobs/${curJob}?since=${jobSince}`);}
  catch(e){jobTimer=setTimeout(pollJob,1500);return;}
  const el=jobBubble(curJob);
  if(el){
    const con=$(".chat-console",el);
    if(con&&j.lines.length){
      const nearBottom=con.scrollHeight-con.scrollTop-con.clientHeight<60;
      con.insertAdjacentHTML("beforeend",(con.childNodes.length?"\n":"")+j.lines.map(l=>`<span class="ln">${esc(l)}</span>`).join("\n"));
      if(nearBottom)con.scrollTop=con.scrollHeight;
    }
    const t=$(".chat-title",el);if(t&&j.title)t.textContent=j.title;
    const kb=$(".chat-state",el);if(kb){kb.className="badge running chat-state";kb.textContent="идёт";}
    const started=j.started_ms||(j.started?Date.parse(j.started):jobStart);
    const end=(j.state!=="running"&&j.finished_ms)?j.finished_ms:Date.now();
    const secs=Math.max(0,Math.round((end-started)/1000));
    const et=$(".chat-elapsed",el);if(et)et.textContent=secs>=60?`${Math.floor(secs/60)} мин ${secs%60} с`:`${secs} с`;
  }
  jobSince=j.total;
  if(j.state==="running"){jobTimer=setTimeout(pollJob,900);return;}
  const labels={done:["done","готово"],error:["error",`ошибка (код ${j.exit_code})`],cancelled:["cancelled","отменено"]};
  const [cls,txt]=labels[j.state]||["cancelled",j.state];
  let run=null;
  if(j.run_id){try{run=await api("/api/runs/"+j.run_id);}catch(e){}}
  const summary=run?`Готово: ${run.meta.total_unique??"?"} записей`+(run.meta.downloads?`, PDF: ${run.meta.downloads.pdf||0}`:"")
    :(j.state==="error"?`Ошибка (код ${j.exit_code}). Подробности — в консоли ниже.`:"Задача отменена.");
  try{await api("/api/chat/finish",{method:"POST",body:JSON.stringify({job:curJob,run:j.run_id||null,text:summary})});}catch(e){}
  if(el){
    const head=$(".chat-head",el);
    head.innerHTML=`<span class="badge ${cls}">${txt}</span><span class="jt">${esc(summary)}</span>`;
    const pr=$(".chat-progress",el);if(pr)pr.style.display="none";
    const cc=$(".chat-cancel",el);if(cc)cc.remove();
    const box=$(".chat-report",el);
    if(run){box.innerHTML=reportHTML(run);const cands=run.candidates||[];if(cands.length)bindPickPanel(box,run.id,cands);}
    else if(j.state==="error"){box.innerHTML="";}
    const con=$(".chat-console",el);
    if(con&&con.childNodes.length){
      const det=document.createElement("details");
      det.className="adv";det.innerHTML="<summary>Лог задачи</summary>";
      con.replaceWith(det);det.append(con);
    }else if(con)con.remove();
  }
  if(run)toast(summary,"ok");
  curJob=null;
  chatScroll();
  refreshState().catch(()=>{});
}
setChatMode("auto");   // авто по умолчанию: синхронизируем панели настроек и placeholder
