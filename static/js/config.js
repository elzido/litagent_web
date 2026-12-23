/* litagent web — пресеты, сайты, конфиг, профили LLM.
   Часть общего фронта: глобальные функции/переменные других файлов static/js доступны
   (порядок подключения задан в index.html). Правится руками, без сборщиков. */
/* ---------- пресеты ---------- */
async function loadPresets(){
  const d=await api("/api/presets");
  $("#presets-file").textContent="Сохранённые поисковые запросы";
  if(!d.presets.length){
    $("#presets-list").innerHTML='<div class="empty" style="grid-column:1/-1">Пресетов нет. Сохраните запрос из формы поиска — поле «Сохранить как пресет».</div>';
    return;
  }
  $("#presets-list").innerHTML=d.presets.map(p=>`<div class="card">
    <div class="ct">${esc(p.name)}</div>
    <div class="cm">${esc(p.description||"без описания")}${p.saved?" · "+esc(p.saved.slice(0,10)):""}</div>
    <div>${(p.args.query||[]).map(t=>`<span class="src-tag">${esc(t)}</span>`).join("")||'<span class="st mute">темы из файла</span>'}</div>
    <code class="cli">${esc(p.cli)}</code>
    <div class="actions"><button class="btn small primary" data-run-preset="${esc(p.name)}">Запустить</button>
    <button class="btn small danger" data-del-preset="${esc(p.name)}">Удалить</button></div></div>`).join("");
  $$("[data-run-preset]").forEach(b=>b.onclick=()=>{
    showPage("search");
    if(mode!=="manual")$('#mode-seg button[data-mode="manual"]').click();
    $("#m-preset").value=b.dataset.runPreset;
    toast(`Пресет «${b.dataset.runPreset}» выбран — нажмите «Искать».`,"ok");
  });
  $$("[data-del-preset]").forEach(b=>b.onclick=async()=>{
    if(!await confirmBox("Удалить пресет?",`Пресет «${b.dataset.delPreset}» будет удалён из файла.`))return;
    try{await api("/api/presets/"+encodeURIComponent(b.dataset.delPreset),{method:"DELETE"});toast("Пресет удалён.","ok");loadPresets();}
    catch(e){toast(e.message,"bad");}
  });
}

/* ---------- сайты ---------- */
async function loadSites(){
  const d=await api("/api/sites");
  $("#sites-error").innerHTML=d.error?`<div class="warn-banner">Файл своих сайтов повреждён и не загружен — исправьте его или обратитесь к администратору.</div>`:"";
  $("#sites-builtin").innerHTML=d.builtin.map(n=>`<span class="tchip on" style="cursor:default">${esc(n)}</span>`).join("");
  $("#sites-forbidden").innerHTML=Object.entries(d.forbidden).map(([n,w])=>
    `<div class="togglerow"><div><div class="tl">${esc(n)}</div><div class="td">${esc(w)}</div></div></div>`).join("")||'<p class="hint">Список пуст.</p>';
  if(!d.custom.length){
    $("#sites-custom").innerHTML='<div class="empty">Свои сайты не добавлены.</div>';return;
  }
  $("#sites-custom").innerHTML=d.custom.map(s=>`<div class="card" style="margin-bottom:12px">
    <div style="display:flex;align-items:center;gap:12px">
      <div style="flex:1;min-width:0"><div class="ct">${esc(s.name)}${s.valid?"":' <span class="st bad">описание некорректно</span>'}</div>
      <div class="cm">${esc(s.title||"")} · ${esc(s.host)} · ${s.query_style==="boolean"?"булевы операторы":"простые слова"}${s.key_env?" · ключ: $"+esc(s.key_env):" · без ключа"}${s.origin?" · из "+esc(s.origin):""}${(s.supp_flag||s.supp_path||s.supp_url)?' · <span style="color:var(--teal)">доп. материалы настроены</span>':""}</div></div>
      <label class="switch" title="включать автоматически во все запуски"><input type="checkbox" data-site-toggle="${esc(s.name)}" ${s.enabled?"checked":""}><span class="track"></span></label>
    </div>
    ${s.about?`<div class="ca">${esc(s.about)}</div>`:""}
    ${s.notes?`<div class="ca" style="max-height:3.2em">📝 ${esc(s.notes)}</div>`:""}
    <div class="actions"><span class="hint" style="margin:0">пауза ${esc(s.min_interval)} с · правка: <code style="font-family:var(--mono)">sites edit ${esc(s.name)}</code></span>
    <button class="btn small danger" data-del-site="${esc(s.name)}">Удалить</button></div></div>`).join("");
  $$("[data-site-toggle]").forEach(inp=>inp.onchange=async()=>{
    try{await api("/api/sites/"+encodeURIComponent(inp.dataset.siteToggle),{method:"POST",body:JSON.stringify({enabled:inp.checked})});
      toast(`Сайт «${inp.dataset.siteToggle}» ${inp.checked?"включён":"выключен"}.`,"ok");refreshState().catch(()=>{});}
    catch(e){toast(e.message,"bad");inp.checked=!inp.checked;}
  });
  $$("[data-del-site]").forEach(b=>b.onclick=async()=>{
    if(!await confirmBox("Удалить сайт?",`Сайт «${b.dataset.delSite}» будет удалён из custom_sites.json.`))return;
    try{await api("/api/sites/"+encodeURIComponent(b.dataset.delSite),{method:"DELETE"});toast("Сайт удалён.","ok");loadSites();refreshState().catch(()=>{});}
    catch(e){toast(e.message,"bad");}
  });
}

/* ---------- форма добавления сайта ---------- */
function collectSiteForm(){
  const f=$("#site-form");
  const val=n=>{const el=f.querySelector(`[name="${n}"]`);return el?(el.type==="checkbox"?el.checked:el.value.trim()):"";};
  const sp={};
  for(const part of val("static_params").replace(/,/g,"&").split("&")){
    const i=part.indexOf("=");
    if(i>0)sp[part.slice(0,i).trim()]=part.slice(i+1).trim();
  }
  const fields={};
  ["title","authors","year","doi","abstract","pdf_url","url","venue","is_oa","cited_by","keywords"].forEach(k=>{
    const v=val("fields."+k);if(v)fields[k]=v;
  });
  const pad=o=>o?" "+o+" ":" ";
  return {name:val("name").toLowerCase(),title:val("title"),about:val("about"),search_url:val("search_url"),
    query_param:val("query_param")||"q",static_params:sp,query_style:val("query_style"),
    op_and:pad(val("op_and")||"AND"),op_or:pad(val("op_or")||"OR"),op_not:pad(val("op_not")||"NOT"),
    quote_phrases:val("quote_phrases"),query_template:val("query_template")||"{query}",
    year_from_param:val("year_from_param"),year_from_fmt:val("year_from_fmt")||"{year}",
    year_to_param:val("year_to_param"),year_to_fmt:val("year_to_fmt")||"{year}",
    oa_param:val("oa_param"),oa_value:val("oa_value")||"true",
    pagination:val("pagination"),page_param:val("page_param"),page_start:Number(val("page_start"))||1,
    limit_param:val("limit_param"),max_per_request:Number(val("max_per_request"))||100,
    key_env:val("key_env"),key_param:val("key_param"),key_header:val("key_header"),key_prefix:val("key_prefix"),
    min_interval:Number(val("min_interval"))||1,results_path:val("results_path"),total_path:val("total_path"),
    supp_flag:val("supp_flag"),supp_path:val("supp_path"),supp_url:val("supp_url"),id_param:val("id_param"),
    fields,notes:val("notes"),enabled:val("enabled")};
}
function siteFormError(msg){
  $("#site-form-err").innerHTML=Array.isArray(msg)
    ?`<div class="site-err">Исправьте ошибки:<ul>${msg.map(m=>`<li>${esc(m)}</li>`).join("")}</ul></div>`
    :`<div class="site-err">${esc(msg)}</div>`;
}
$("#site-add-open").onclick=()=>{
  $("#site-form-panel").style.display="";
  $("#site-form-err").innerHTML="";
  $("#site-form-panel").scrollIntoView({behavior:"smooth",block:"start"});
  $('#site-form [name="name"]').focus();
};
$("#site-form-cancel").onclick=()=>{$("#site-form-panel").style.display="none";};
$("#site-probe").onclick=async()=>{
  const btn=$("#site-probe");btn.disabled=true;
  $("#site-probe-out").innerHTML='<p class="hint">Делаю пробный запрос «machine learning»…</p>';
  try{
    const d=await api("/api/sites/probe",{method:"POST",body:JSON.stringify(collectSiteForm())});
    let h='<div class="probe-out">';
    h+=`<div>Верхний уровень ответа: ${d.top.length?d.top.map(k=>`<span class="pk">${esc(k)}</span>`).join(", "):"(список)"}</div>`;
    if(d.sample)h+=`<details class="plan" style="margin:8px 0"><summary>Пример записи из ответа</summary><pre>${esc(JSON.stringify(d.sample,null,2).slice(0,4000))}</pre></details>`;
    const sug=[];
    if(d.results_path)sug.push(["results_path",d.results_path]);
    if(d.total_path)sug.push(["total_path",d.total_path]);
    Object.entries(d.fields||{}).forEach(([k,v])=>sug.push(["fields."+k,v]));
    if(sug.length){
      h+=`<div style="margin-top:6px">Подсказки: ${sug.map(([n,v])=>`<span class="pk">${esc(n)}=${esc(v)}</span>`).join(" · ")}</div>`;
      h+='<button type="button" class="btn small" id="site-apply-sug" style="margin-top:9px">Применить подсказки</button>';
      window._siteSug=sug;
    }else h+='<div class="hint">Список записей в ответе не найден — укажите пути вручную.</div>';
    $("#site-probe-out").innerHTML=h+"</div>";
    const ap=$("#site-apply-sug");
    if(ap)ap.onclick=()=>{
      window._siteSug.forEach(([n,v])=>{const el=$("#site-form").querySelector(`[name="${n}"]`);if(el)el.value=v;});
      toast("Подсказки применены — проверьте поля и сохраните.","ok");
    };
  }catch(e){$("#site-probe-out").innerHTML=`<div class="site-err">${esc(e.message)}</div>`;}
  finally{btn.disabled=false;}
};
$("#site-test").onclick=async()=>{
  const btn=$("#site-test");btn.disabled=true;
  $("#site-test-out").innerHTML='<p class="hint">Проверяю запрос и разбор полей…</p>';
  try{
    const d=await api("/api/sites/test",{method:"POST",body:JSON.stringify(collectSiteForm())});
    let h='<div class="probe-out">';
    h+=`<div>Запрос: <span class="pk">${esc(d.query)}</span> · найдено: <b>${d.found??"?"}</b> · взято: ${d.records.length}</div>`;
    if(d.warnings.length)h+=`<div style="color:var(--bad);margin-top:6px">${d.warnings.map(w=>"⚠ "+esc(w)).join("<br>")}</div>`;
    h+=d.records.map((r,i)=>`<div style="margin-top:8px"><b>${i+1}. ${esc(r.title)}</b><div class="hint" style="margin:2px 0 0">${esc((r.authors||[]).slice(0,3).join(", "))}${r.year?" · "+r.year:""} · doi: ${esc(r.doi||"—")} · PDF: ${r.pdf_urls&&r.pdf_urls.length?"да":"нет"}</div></div>`).join("");
    if(!d.records.length)h+='<div class="hint">Записей нет — проверьте путь к списку и поле названия.</div>';
    $("#site-test-out").innerHTML=h+"</div>";
  }catch(e){
    $("#site-test-out").innerHTML=Array.isArray(e.detail)
      ?`<div class="site-err">Описание некорректно:<ul>${e.detail.map(m=>`<li>${esc(m)}</li>`).join("")}</ul></div>`
      :`<div class="site-err">${esc(e.message)}</div>`;
  }finally{btn.disabled=false;}
};
$("#site-form").addEventListener("submit",async e=>{
  e.preventDefault();
  $("#site-form-err").innerHTML="";
  const btn=$("#site-save");btn.disabled=true;
  try{
    const r=await api("/api/sites",{method:"POST",body:JSON.stringify(collectSiteForm())});
    toast(`Сайт «${r.site.name}» сохранён${r.site.enabled?" и включён":""}.`,"ok");
    $("#site-form-panel").style.display="none";
    $("#site-form").reset();
    $("#site-probe-out").innerHTML="";$("#site-test-out").innerHTML="";
    await loadSites();
    await refreshState();
  }catch(err){
    siteFormError(err.detail&&typeof err.detail==="object"?err.detail:err.message);
    $("#site-form-panel").scrollIntoView({behavior:"smooth",block:"start"});
  }finally{btn.disabled=false;}
});

/* ---------- конфиг ---------- */
function cfgSet(path,val){
  const el=$(`#cfg-form [name="${path}"]`);if(!el)return;
  if(el.type==="checkbox")el.checked=!!val;
  else if(el.tagName==="TEXTAREA"&&Array.isArray(val))el.value=val.join("\n");
  else el.value=val??"";
}
function cfgCollect(){
  const out={};
  $$("#cfg-form [name]").forEach(el=>{
    const path=el.name;let v;
    if(el.type==="checkbox")v=el.checked;
    else if(el.tagName==="TEXTAREA"&&path==="auto.notes")v=el.value.split("\n").map(s=>s.trim()).filter(Boolean);
    else if(el.type==="number")v=el.value.trim()===""?undefined:Number(el.value);
    else v=el.value;
    if(v===undefined)return;
    const parts=path.split(".");let o=out;
    parts.slice(0,-1).forEach(k=>{o=o[k]=o[k]||{};});
    o[parts[parts.length-1]]=v;
  });
  out.sources=chipSelection("#cfg-sources");
  out.llm=out.llm||{};
  out.llm.profiles=llmProfiles();
  out.llm.active=$("#llm-active")?$("#llm-active").value:"";
  return out;
}
/* ---------- свои нейросети (профили LLM) ---------- */
let lpEdit=-1;
function llmProfiles(){return (CFG&&CFG.cfg&&CFG.cfg.llm&&CFG.cfg.llm.profiles)||[];}
function renderLLMProfiles(){
  const ps=llmProfiles(); const act=(CFG&&CFG.cfg&&CFG.cfg.llm&&CFG.cfg.llm.active)||"";
  const sel=$("#llm-active"); if(!sel)return;
  sel.innerHTML='<option value="">встроенные настройки</option>'+ps.map(p=>`<option value="${esc(p.name)}">${esc(p.name)}</option>`).join("");
  sel.value=act;
  $("#llm-profiles").innerHTML=ps.map((p,i)=>`<div class="admin-row"><div class="admin-id"><div class="ae">${esc(p.name)}</div><div class="am">${esc(p.provider)} · ${esc(p.model||"модель по умолчанию")} · ${esc(p.base_url||"адрес по умолчанию")}</div></div><button class="btn small" data-lp-edit="${i}">Изменить</button><button class="btn small danger" data-lp-del="${i}">Удалить</button></div>`).join("")||'<div class="hint">Своих нейросетей пока нет — добавьте OpenAI-совместимый сервер, ollama или gigachat.</div>';
  $$("#llm-profiles [data-lp-edit]").forEach(b=>b.onclick=()=>lpOpen(+b.dataset.lpEdit));
  $$("#llm-profiles [data-lp-del]").forEach(b=>b.onclick=()=>{CFG.cfg.llm.profiles.splice(+b.dataset.lpDel,1);
    if(CFG.cfg.llm.active&&!llmProfiles().some(p=>p.name===CFG.cfg.llm.active))CFG.cfg.llm.active="";
    renderLLMProfiles();});
}
function lpOpen(i){
  lpEdit=i; const p=i>=0?llmProfiles()[i]:null;
  $("#lp-name").value=p?p.name:""; $("#lp-provider").value=p?p.provider:"openai";
  $("#lp-base").value=p?p.base_url:""; $("#lp-model").value=p?p.model:""; $("#lp-key").value=p?p.api_key:"";
  $("#llm-profile-form").style.display="";
}
$("#llm-add-profile").onclick=()=>lpOpen(-1);
$("#lp-cancel").onclick=()=>{$("#llm-profile-form").style.display="none";};
$("#lp-save").onclick=()=>{
  const name=$("#lp-name").value.trim(); if(!name){toast("Укажите имя профиля.","bad");return;}
  const p={name,provider:$("#lp-provider").value,base_url:$("#lp-base").value.trim(),model:$("#lp-model").value.trim(),api_key:$("#lp-key").value};
  const ps=llmProfiles();
  if(lpEdit>=0)ps[lpEdit]=p; else { if(ps.some(x=>x.name===name)){toast("Имя уже занято.","bad");return;} ps.push(p); }
  CFG.cfg.llm.profiles=ps; $("#llm-profile-form").style.display="none"; renderLLMProfiles();
};
$("#llm-active").onchange=e=>{CFG.cfg.llm.active=e.target.value;};
async function loadConfig(tab){
  tab=["presets","sites"].includes(tab)?tab:"main";
  $$("#cfg-seg button").forEach(b=>b.classList.toggle("active",b.dataset.cfgtab===tab));
  $("#cfg-seg .pill").style.transform=`translateX(${["main","presets","sites"].indexOf(tab)*100}%)`;
  $("#cfg-tab-main").style.display=tab==="main"?"":"none";
  $("#cfg-tab-presets").style.display=tab==="presets"?"":"none";
  $("#cfg-tab-sites").style.display=tab==="sites"?"":"none";
  if(tab==="presets")await loadPresets();
  if(tab==="sites")await loadSites();
  const d=await api("/api/config");CFG=d;
  $$("#cfg-form .field").forEach(f=>f.classList.remove("invalid"));
  $("#cfg-sources-err").style.display="none";
  const c=d.cfg;
  const gs=d.global_sections||[];
  $$("#cfg-form [data-section]").forEach(p=>p.style.display=gs.includes(p.dataset.section)?"none":"");
  $$("#cfg-form [data-acct-hide]").forEach(f=>f.style.display=gs.length?"none":"");
  for(const k of ["email","out","custom_sites","presets_file","limit_per_source","max_downloads","download_workers",
    "download_timeout","download_retries","cache_ttl","deepen_rounds","deepen_limit_cap","pdf_only","pubmed_pmc",
    "folders_by_source","supplements","auto_tags","auto_supp_check"])cfgSet(k,c[k]);
  for(const sec of ["keys","llm","auto","web"])for(const k of Object.keys(c[sec]||{}))cfgSet(`${sec}.${k}`,c[sec][k]);
  sourceChips("#cfg-sources",c.sources||[]);
  $$("#cfg-form .env-badge").forEach(b=>b.remove());
  for(const o of d.env_overrides){
    const f=$(`#cfg-form [data-field="${o.field}"] .fname`);
    if(f)f.insertAdjacentHTML("beforeend",`<span class="env-badge" title="Сейчас действует значение из переменной окружения">перекрывается $${esc(o.env)}</span>`);
  }
  if(gs.length){const e=$('#cfg-form [name="email"]');if(e){e.readOnly=true;e.title="В режиме аккаунтов контактная почта берётся из аккаунта и совпадает с ним.";}}
  $("#cfg-path").textContent="";
  renderLLMProfiles();
}
$("#cfg-seg").addEventListener("click",e=>{const b=e.target.closest("button[data-cfgtab]");if(b)showPage("config",b.dataset.cfgtab);});
$("#cfg-form").addEventListener("submit",async e=>{
  e.preventDefault();
  $("#btn-cfg-save").disabled=true;
  try{
    const r=await api("/api/config",{method:"POST",body:JSON.stringify(cfgCollect())});
    toast("Конфиг сохранён: "+r.saved,"ok");
    CFG={cfg:r.cfg};
    await refreshState();
    await loadConfig();
  }catch(err){
    if(err.detail&&typeof err.detail==="object"){
      for(const [field,msg] of Object.entries(err.detail)){
        if(field==="sources"){const el=$("#cfg-sources-err");el.textContent=msg;el.style.display="block";continue;}
        const f=$(`#cfg-form [data-field="${field}"]`);
        if(f){f.classList.add("invalid");f.querySelector(".ferr").textContent=msg;}
      }
      toast("Исправьте ошибки в полях.","bad");
    }else toast(err.message,"bad");
  }finally{$("#btn-cfg-save").disabled=false;}
});
$$(".pw-eye").forEach(b=>b.onclick=()=>{
  const inp=b.parentElement.querySelector("input");
  inp.type=inp.type==="password"?"text":"password";
  b.style.color=inp.type==="text"?"var(--accent)":"";
});
