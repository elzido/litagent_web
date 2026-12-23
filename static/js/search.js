/* litagent web — поиск: форма, задача, поллинг лога.
   Часть общего фронта: глобальные функции/переменные других файлов static/js доступны
   (порядок подключения задан в index.html). Правится руками, без сборщиков. */
/* ---------- поиск ---------- */
let mode="manual";
$("#mode-seg").addEventListener("click",e=>{
  const b=e.target.closest("button[data-mode]");if(!b)return;
  mode=b.dataset.mode;
  $("#mode-seg").classList.toggle("right",mode==="auto");
  $$("#mode-seg button").forEach(x=>x.classList.toggle("active",x===b));
  $("#form-manual").style.display=mode==="manual"?"":"none";
  $("#form-auto").style.display=mode==="auto"?"":"none";
});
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
    if(mode!=="manual")$('#mode-seg button[data-mode="manual"]').click();
    $("#m-topics").value=pq;
    $("#picos-note").style.display="";
    $("#m-topics").scrollIntoView({behavior:"smooth",block:"center"});
  }
  if(S.job&&S.job.state==="running"&&curJob!==S.job.id)attachJob(S.job.id);
}
$("#picos-note-close").onclick=()=>{$("#picos-note").style.display="none";};
function manualPayload(){
  const raw={};for(const ln of lines("#m-raw")){const i=ln.indexOf("=");if(i>0)raw[ln.slice(0,i).trim()]=ln.slice(i+1).trim();}
  return {mode:"manual",topics:lines("#m-topics"),preset:$("#m-preset").value,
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
$("#btn-search").onclick=async()=>{
  const p=mode==="manual"?manualPayload():autoPayload();
  $("#btn-search").disabled=true;
  try{const r=await api("/api/search",{method:"POST",body:JSON.stringify(p)});attachJob(r.job.id);}
  catch(e){toast(e.message,"bad");}
  finally{$("#btn-search").disabled=false;}
};
$("#btn-check").onclick=async()=>{
  $("#btn-check").disabled=true;
  try{const r=await api("/api/check",{method:"POST",body:"{}"});attachJob(r.job.id);}
  catch(e){toast(e.message,"bad");}
  finally{$("#btn-check").disabled=false;}
};
function attachJob(id){
  curJob=id;jobSince=0;jobStart=Date.now();
  $("#job").style.display="";$("#console").innerHTML="";$("#job-result").innerHTML="";
  $("#job-progress").style.display="";$("#btn-cancel").style.display="";
  setJobBadge("running","идёт");
  $("#job").scrollIntoView({behavior:"smooth",block:"nearest"});
  pollJob();
}
function setJobBadge(state,text){
  const b=$("#job-state");b.className="badge "+state;b.textContent=text;
}
async function pollJob(){
  if(!curJob)return;
  let j;
  try{j=await api(`/api/jobs/${curJob}?since=${jobSince}`);}
  catch(e){jobTimer=setTimeout(pollJob,1500);return;}
  const con=$("#console");
  const nearBottom=con.scrollHeight-con.scrollTop-con.clientHeight<60;
  if(j.lines.length){
    const frag=j.lines.map(l=>`<span class="ln">${esc(l)}</span>`).join("\n");
    con.insertAdjacentHTML("beforeend",(con.childNodes.length?"\n":"")+frag);
    if(nearBottom)con.scrollTop=con.scrollHeight;
  }
  jobSince=j.total;
  $("#job-title").textContent=j.title;
  const kb=$("#job-kind");kb.className="badge "+j.kind;kb.textContent=j.kind;
  const started=j.started_ms||(j.started?Date.parse(j.started):jobStart);
  const end=(j.state!=="running"&&j.finished_ms)?j.finished_ms:Date.now();
  const secs=Math.max(0,Math.round((end-started)/1000));
  $("#job-elapsed").textContent=secs>=60?`${Math.floor(secs/60)} мин ${secs%60} с`:`${secs} с`;
  if(j.state==="running"){jobTimer=setTimeout(pollJob,900);return;}
  $("#job-progress").style.display="none";$("#btn-cancel").style.display="none";
  const labels={done:["done","готово"],error:["error",`ошибка (код ${j.exit_code})`],cancelled:["cancelled","отменено"]};
  const [cls,txt]=labels[j.state]||["cancelled",j.state];
  setJobBadge(cls,txt);
  if(j.run_id){
    try{
      const run=await api("/api/runs/"+j.run_id);
      renderJobResult(run);
      toast(`Готово: ${run.meta.total_unique??"?"} записей`+(run.meta.downloads?`, PDF: ${run.meta.downloads.pdf||0}`:""),"ok");
    }catch(e){}
  }else if(j.state==="error"){
    $("#job-result").innerHTML='<p class="hint">Запуск завершился с ошибкой — подробности в консоли выше.</p>';
  }
  refreshState().catch(()=>{});
}
$("#btn-cancel").onclick=async()=>{
  if(!curJob)return;
  try{await api(`/api/jobs/${curJob}/cancel`,{method:"POST",body:"{}"});toast("Отменяю… скачанное сохранится на диске.","ok");}
  catch(e){toast(e.message,"bad");}
};
function renderJobResult(run){
  const m=run.meta,d=m.downloads||{};
  const cands=run.candidates||[];
  let html='<div class="stat-chips" style="margin-top:16px">';
  html+=`<div class="stat"><b>${m.total_unique??0}</b>уникальных записей</div>`;
  if(m.downloads){
    html+=`<div class="stat"><b>${d.pdf||0}</b>PDF скачано</div>`;
    if(d.exists)html+=`<div class="stat"><b>${d.exists}</b>уже было</div>`;
    if(d.xml)html+=`<div class="stat"><b>${d.xml}</b>XML</div>`;
    if(d.no_pdf||d.failed)html+=`<div class="stat"><b>${(d.no_pdf||0)+(d.failed||0)}</b>без PDF / ошибок</div>`;
  }
  if(m.target)html+=`<div class="stat"><b>${m.target.reached} из ${m.target.requested}</b>цель по PDF</div>`;
  html+=`</div><div class="launch" style="margin-bottom:12px"><a class="btn small" href="#runs/${esc(run.id)}" onclick="showPage('runs','${esc(run.id)}');return false">Открыть полный отчёт</a></div>`;
  if(cands.length){
    const untouched=cands.every(c=>!c.status);
    html+=untouched
      ?'<h3 style="margin:18px 0 8px">Шаг 3 — выберите статьи для скачивания</h3>'
      :'<h3 style="margin:18px 0 8px">Все найденные статьи</h3>';
    html+=pickPanel(run.id,cands);
  }else html+=resultsTable(run.results);
  $("#job-result").innerHTML=html;
  if(cands.length)bindPickPanel($("#job-result"),run.id,cands);
}
