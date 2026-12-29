/* litagent web — библиотека: список, теги, доп. материалы.
   Часть общего фронта: глобальные функции/переменные других файлов static/js доступны
   (порядок подключения задан в index.html). Правится руками, без сборщиков. */
/* ---------- библиотека ---------- */
const EN=()=>window.LITAGENT_LANG&&LITAGENT_LANG()==='en';
const T=(ru,en)=>EN()?en:ru;
async function loadLibrary(){
  // модуль «Тематические группы» просит открыть граф
  let openGraph=false;
  try{openGraph=localStorage.getItem("litagent_open_graph")==="1";if(openGraph)localStorage.removeItem("litagent_open_graph");}catch(e){}
  if(openGraph&&libView!=="graph"){setLibView("graph");return;}
  const sort=$("#lib-sort")?$("#lib-sort").value:"year";
  libData=await api("/api/library?sort="+encodeURIComponent(sort));libShown=60;
  $("#lib-root").textContent=T("Скачанные статьи, теги и доп. материалы","Downloaded papers, tags and supplements");
  const st=libData.stats;
  $("#lib-stats").innerHTML=
    `<div class="stat"><b>${st.pdf}</b>PDF</div><div class="stat"><b>${st.xml}</b>XML</div>
     <div class="stat"><b>${mb(st.articles_bytes)}</b>статьи</div>
     ${st.supp?`<div class="stat"><b>${st.supp}</b>доп. файлов (${mb(st.supp_bytes)})</div>`:""}
     <div class="stat"><b>${st.indexed}</b>в индексе</div>
     <div class="stat"><b>${st.runs}</b>запусков</div><div class="stat"><b>${mb(st.cache_bytes)}</b>HTTP-кэш</div>`+
     (st.orphans?`<div class="stat" title="Файлы на диске без записей в индексе — библиотек вернёт их при следующем обновлении (или кнопкой ниже)" style="border-color:rgba(224,133,133,.5)"><b>${st.orphans}</b>без индекса</div>`:"");
  $("#lib-quota").innerHTML=(ACCOUNTS&&ME)?quotaHTML(st.articles_bytes+(st.supp_bytes||0),ME.quota_bytes):"";
  const srcs=[...new Set(libData.records.flatMap(r=>r.sources||[]))].sort();
  const sel=$("#lib-source"),cur=sel.value;
  sel.innerHTML='<option value="">все источники</option>'+srcs.map(s=>`<option>${esc(s)}</option>`).join("");
  sel.value=cur;
  renderTagFilter();
  const graph=libView==="graph";
  $("#lib-list").style.display=graph?"none":"";
  $("#lib-graph").style.display=graph?"":"none";
  $("#lib-selbar").style.display="none";
  // сортировка, цитирования и выбор — только для списка; в графе не нужны
  $("#lib-sort").style.display=graph?"none":"";
  $("#lib-citations").style.display=graph?"none":"";
  $("#lib-sel-all").closest("label").style.display=graph?"none":"flex";
  $("#lib-count").style.display=graph?"none":"";
  if(graph){
    try{const r=await api("/api/library/graph");G.saved=r.links||[];G.topics=r.topics||[];}catch(e){G.saved=[];G.topics=[];}
    $("#g-suggest").style.display=(S&&S.llm&&S.llm.provider!=="none")?"":"none";
    gBindOnce();
  } else if(G.raf){cancelAnimationFrame(G.raf);G.raf=0;}
  renderLibrary();
  if(graph)$("#lib-more").style.display="none";
  autoScanSupps();
}
let suppScanBusy=false;
async function autoScanSupps(){
  if(suppScanBusy)return;
  if(!libData.records.some(r=>r.has_file&&r.has_supp==null&&(r.pmcid||(r.supp_urls||[]).length)))return;
  suppScanBusy=true;
  try{
    let rounds=0;
    while(rounds++<4){
      const r=await api("/api/library/supplements/scan",{method:"POST",body:JSON.stringify({limit:12})});
      let hit=0;
      for(const [pk,v] of Object.entries(r.supp||{})){const rec=libData.records.find(x=>x.pk===pk);if(rec){rec.has_supp=v;if(v)hit++;}}
      if(hit)renderLibrary();
      if(!r.more)break;
    }
  }catch(e){/* автопроверка не должна мешать: руки — кнопка «проверить наличие» */}
  finally{suppScanBusy=false;}
}
function renderTagFilter(){
  const tags=libData.all_tags||[];
  [...libTagSel].forEach(t=>{if(!tags.includes(t))libTagSel.delete(t);});
  const counts={};
  libData.records.forEach(r=>(r.tags||[]).forEach(t=>counts[t]=(counts[t]||0)+1));
  const c=$("#lib-tags");
  c.style.display=tags.length?"":"none";
  const sorted=[...tags].sort((a,b)=>(counts[b]||0)-(counts[a]||0)||a.localeCompare(b,"ru"));
  const top=sorted.slice(0,6);
  const vis=libTagsOpen?sorted:[...top,...[...libTagSel].filter(t=>!top.includes(t))];
  const chip=t=>`<button type="button" class="tchip${libTagSel.has(t)?" on":""}" data-libtag="${esc(t)}">${esc(t)}<span class="cnt">${counts[t]||0}</span></button>`;
  c.classList.toggle("open",libTagsOpen);
  let h=`<span class="tagscroll">`+vis.map(chip).join("")+`</span>`;
  if(sorted.length>top.length)h+=`<button type="button" class="tag-add-btn" data-tagmore title="Показать все теги">${libTagsOpen?"▲ свернуть":`▼ ещё ${sorted.length-vis.length}`}</button>`;
  c.innerHTML=h;
  if(!libTagsOpen){const sc=c.querySelector(".tagscroll");if(sc)sc.scrollLeft=0;}
}
function libFiltered(){
  const q=$("#lib-q").value.trim().toLowerCase();
  const src=$("#lib-source").value;
  const sf=$("#lib-supp").value;
  const rows=libData.records.filter(r=>{
    if(src&&!(r.sources||[]).includes(src))return false;
    if(sf==="have"&&!((r.supp||[]).length||r.has_supp===true))return false;
    if(sf==="none"&&((r.supp||[]).length||r.has_supp!==false))return false;
    if(libTagSel.size&&!(r.tags||[]).some(t=>libTagSel.has(t)))return false;
    if(!q)return true;
    return [r.title,(r.authors||[]).join(" "),r.doi,r.pmid,r.arxiv_id,String(r.year||""),(r.tags||[]).join(" ")].join(" ").toLowerCase().includes(q);
  });
  const mode=$("#lib-sort").value;
  if(mode==="cited")rows.sort((a,b)=>((b.cited_by??-1)-(a.cited_by??-1))||(b.year||0)-(a.year||0));
  else if(mode==="old")rows.sort((a,b)=>(a.year||0)-(b.year||0)||String(a.title||"").localeCompare(String(b.title||""),"ru"));
  else if(mode==="score")rows.sort((a,b)=>((b.score??-1)-(a.score??-1))||((b.cited_by??-1)-(a.cited_by??-1)));
  else if(mode==="title")rows.sort((a,b)=>String(a.title||"").localeCompare(String(b.title||""),"ru"));
  else if(mode==="year")rows.sort((a,b)=>(b.year||0)-(a.year||0)||String(a.title||"").localeCompare(String(b.title||""),"ru"));
  return rows;
}
function renderLibrary(){
  const rows=libFiltered();
  let cnt=`показано ${Math.min(libShown,rows.length)} из ${rows.length}`;
  if($("#lib-sort").value==="cited"&&!rows.some(r=>r.cited_by!=null))cnt+=` · цитирования неизвестны — нажмите «цитирования»`;
  $("#lib-count").textContent=cnt;
  $("#lib-more").style.display=rows.length>libShown?"":"none";
  $("#lib-sel-all").checked=rows.length>0&&rows.every(r=>libSel.has(r.pk));
  const st=$("#lib-sel-toggle");
  if(st)st.textContent=($("#lib-sel-all").checked?"Снять все":"Выбрать все");
  syncSelbarLabels();
  $("#lib-selbar").style.display=libSel.size?"":"none";
  $("#lib-selcount").textContent=`Выбрано: ${libSel.size}`;
  if(!rows.length){$("#lib-list").innerHTML='<div class="empty" style="grid-column:1/-1">Пока пусто. Запустите поиск — скачанные статьи появятся здесь.</div>';return;}
  $("#lib-list").innerHTML=rows.slice(0,libShown).map(r=>{
    const sel=libSel.has(r.pk);
    const open=libOpen.has(r.pk);
    const srcs=(r.sources||[]).map(s=>`<span class="src-tag">${esc(s)}</span>`).join("");
    const links=[];
    if(r.doi)links.push(`<a href="https://doi.org/${esc(r.doi)}" target="_blank" rel="noopener">DOI</a>`);
    if(r.url)links.push(`<a href="${esc(r.url)}" target="_blank" rel="noopener">${T("страница","page")}</a>`);
    const nSupp=(r.supp||[]).length;
    const known=r.has_supp===true, unknown=r.has_supp===null&&!!(r.pmcid||(r.supp_urls||[]).length);
    const badge=nSupp?`<span class="st teal" title="${T("Доп. материалы скачаны","Supp. downloaded")}: ${nSupp}">📎 ${T("доп.","supp.")} ${nSupp}</span>`
      :known?`<span class="st teal" title="${T("У статьи есть доп. материалы (не скачаны)","Paper has supplements (not downloaded)")}>📎 ${T("доп.","supp.")}.</span>`
      :unknown?`<span class="st mute" title="${T("Наличие доп. материалов не проверялось","Supplement availability not checked")}">📎 ?</span>`:"";
    // любая карточка разворачивается: «доп. материалы» у статей с доп. материалами, остальным «подробнее»
    const more=`<button type="button" class="expand" data-expand data-pk="${esc(r.pk)}" aria-expanded="${open?"true":"false"}">${open?"▲ "+T("свернуть","collapse"):`▼ ${nSupp||known?`${T("доп. материалы","supplements")}${nSupp?` (${nSupp})`:""}`:T("подробнее","details")}`}</button>`;
    const rTags=r.tags||[];
    const selTags=rTags.filter(t=>libTagSel.has(t));
    const chip=(t,rem)=>`<span class="tagchip${libTagSel.has(t)?" sel":""}">${esc(t)}${rem?`<button type="button" data-tag-remove data-pk="${esc(r.pk)}" data-tag="${esc(t)}" title="${T("убрать тег","remove tag")}">×</button>`:""}</span>`;
    const tagAdd=tagInputPk===r.pk
      ?`<input class="tag-input" data-pk="${esc(r.pk)}" placeholder="${T("тег…","tag…")} maxlength="80">`
      :`<button type="button" class="tag-add-btn" data-tag-add data-pk="${esc(r.pk)}">+ ${T("тег","tag")}</button>`;
    const autoTag=`<button type="button" class="tag-add-btn" data-tag-auto data-pk="${esc(r.pk)}" title="${T("Проставить теги по ключевым словам статьи","Auto-tag from keywords")}">${T("авто","auto")}</button>`;
    let tagrow;
    // карточка раскрыта («доп. материалы»/«подробнее») или включён ввод тега: теги видны полностью, можно править
    if(open||tagOpen.has(r.pk)||tagInputPk===r.pk){
      tagrow=`<div class="tagrow">${rTags.map(t=>chip(t,true)).join("")}${autoTag}${tagAdd}`+
             `${rTags.length?`<button type="button" class="tag-toggle" data-tag-toggle data-pk="${esc(r.pk)}">▲ ${T("свернуть","collapse")}</button>`:""}</div>`;
    }else{
      // свёрнутая карточка: только теги, выбранные сверху (подсветка); кнопок тегов нет
      tagrow=selTags.length?`<div class="tagrow"><span class="tagline">${selTags.map(t=>chip(t,false)).join("")}</span></div>`:"";
    }
    const supps=(r.supp||[]).map(s=>
      `<div class="supp-item"><span class="sn" title="${esc(s.name)}">${esc(s.name)}</span>
        <span class="sz">${mb(s.size||0)}</span>
        <a href="${fileHref(s.file)}" target="_blank" rel="noopener">${T("открыть","open")}</a>
        <button type="button" class="supp-del" data-supp-del data-pk="${esc(r.pk)}" data-file="${esc(s.file)}" title="${T("удалить файл","delete file")}">×</button></div>`).join("");
    const suppBlock=r.has_file?
      `<div class="supps">${nSupp?`<div class="sh">${T("Доп. материалы","Supplements")} <b>${nSupp}</b></div>`+supps:`<div class="sh">${T("Дополнительные материалы","Supplementary materials")}</div>`}
        ${known?`<div class="supp-tools"><button type="button" class="btn small" data-supp-fetch data-pk="${esc(r.pk)}" title="${T("Скачать доп. материалы автоматически (источник, PMC, Europe PMC)","Auto-download supplements (source, PMC, Europe PMC)")}">↓ ${T("докачать доп. материалы","download supplements")}</button></div>`:""}
        ${unknown&&!nSupp?`<div class="supp-tools"><button type="button" class="btn small ghost" data-supp-check data-pk="${esc(r.pk)}" title="${T("Проверить через Europe PMC, есть ли у статьи доп. материалы","Check Europe PMC for supplements")}">${T("проверить наличие","check availability")}</button></div>`:""}
        ${nSupp||known?`<div class="supp-tools">
          <input type="text" class="supp-url" data-supp-url-input data-pk="${esc(r.pk)}" placeholder="${T("…или URL файла вручную","…or a file URL manually")}>
          <button type="button" class="btn small ghost" data-supp-add data-pk="${esc(r.pk)}" title="${T("Скачать файл доп. материалов по указанному URL","Download a supplement file by the given URL")}">+ URL</button>
        </div>`:`<div class="supp-tools">
          <input type="text" class="supp-url" data-supp-url-input data-pk="${esc(r.pk)}" placeholder="${T("URL файла доп. материалов (вручную)","Supplement file URL (manual)")}>
          <button type="button" class="btn small ghost" data-supp-add data-pk="${esc(r.pk)}" title="${T("Скачать файл доп. материалов по указанному URL","Download a supplement file by the given URL")}">+ URL</button>
        </div>`}</div>`:"";
    const tagexp=tagOpen.has(r.pk)||tagInputPk===r.pk;
    return `<div class="card${sel?" selected":""}${open?" open":""}${tagexp?" tagexp":""}" data-card="${esc(r.pk)}">
      <div class="cbody">
      <div style="display:flex;gap:10px;align-items:flex-start">
        <input type="checkbox" class="lib-check" data-pk="${esc(r.pk)}" ${sel?"checked":""} title="${T("выбрать для удаления","select to delete")}">
        <div style="flex:1;min-width:0"><div class="ct">${esc(r.title)}</div>
        <div class="cm">${esc((r.authors||[]).slice(0,3).join(", "))}${r.year?" · "+r.year:""}${r.venue?" · "+esc(r.venue):""}</div></div>
        <button type="button" class="del-article" data-del-article data-pk="${esc(r.pk)}" title="${T("удалить статью","delete paper")}">${TRASH_SVG}</button>
      </div>
      <div class="metarow"><span class="mchips">${srcs}${badge}${r.is_oa?'<span class="st ok">OA</span>':""}${r.score!=null&&r.score!==""?`<span class="st info">${T("оценка","score")} ${esc(Number(r.score).toFixed(0))}</span>`:""}</span>${more}</div>
      ${tagrow}
      ${!open&&r.abstract?`<div class="ca">${esc(r.abstract)}</div>`:""}
      </div>
      <div class="actions">${r.has_file&&r.file?`<a class="btn small primary" href="${fileHref(r.file)}" target="_blank" rel="noopener">${r.file.endsWith(".xml")?"XML":"PDF"}</a>`:'<span class="st mute">файл не скачан</span>'}
      ${links.join(" ")}${r.cited_by!=null?`<span class="st mute cited" title="Цитирований: ${esc(r.cited_by)}">⮕ ${esc(r.cited_by)}</span>`:""}</div>
      <div class="fold${open?"":" collapsed"}">
        ${r.abstract?`<div class="ca">${esc(r.abstract)}</div>`:""}
        ${suppBlock}
      </div></div>`;
  }).join("");
  if(libView==="graph")buildGraph();
}
async function saveTags(pk,tags){
  try{
    const r=await api("/api/library/tags",{method:"POST",body:JSON.stringify({pk,tags})});
    const rec=libData.records.find(x=>x.pk===pk);
    if(rec)rec.tags=r.tags;
    libData.all_tags=r.all_tags;
    renderTagFilter();renderLibrary();
  }catch(e){toast(e.message,"bad");}
}
async function doDelete(pks){
  if(!pks.length)return;
  if(!await confirmBox("Удалить из библиотеки?",`Записей к удалению: ${pks.length}. Файлы PDF/XML удалятся с диска, индекс обновится. Это необратимо.`))return;
  try{
    const r=await api("/api/library/delete",{method:"POST",body:JSON.stringify({keys:pks})});
    pks.forEach(k=>libSel.delete(k));
    toast(`Удалено: ${r.deleted} записей, ${r.files} файлов (${mb(r.bytes)})`+(r.errors.length?` · ошибок: ${r.errors.length}`:""),"ok");
    await loadLibrary();
  }catch(e){toast(e.message,"bad");}
}
$("#lib-clear-cache").onclick=async()=>{
  if(!await confirmBox("Очистить HTTP-кэш?","Кэш ответов источников (.http_cache) будет удалён: повторные запросы снова пойдут в сеть. Статьи, индекс и запуски не трогаются."))return;
  try{
    const r=await api("/api/cache/clear",{method:"POST",body:"{}"});
    toast(`Кэш очищен: ${r.files} файлов (${mb(r.bytes)})`+(r.errors.length?` · ошибок: ${r.errors.length}`:""),"ok");
    await loadLibrary();
  }catch(e){toast(e.message,"bad");}
};
$("#lib-autotags").onclick=async()=>{
  const btn=$("#lib-autotags");btn.disabled=true;
  try{
    const r=await api("/api/library/tags/auto",{method:"POST",body:JSON.stringify({all:true})});
    toast(r.tagged?`Авто-теги проставлены статьям: ${r.tagged}`:"Все статьи уже помечены тегами","ok");
    await loadLibrary();
  }catch(e){toast(e.message,"bad");}
  finally{btn.disabled=false;}
};
$("#lib-citations").onclick=async()=>{
  const btn=$("#lib-citations");btn.disabled=true;btn.textContent="читаю…";
  try{
    let done=0,rounds=0;
    while(rounds++<5){
      const r=await api("/api/library/citations",{method:"POST",body:JSON.stringify({limit:100})});
      done+=r.updated;
      if(!r.more)break;
    }
    await loadLibrary();
    toast(done?`Цитирования получены для ${done} статей (OpenAlex)`:"OpenAlex не дал цитирований — уже заполнены или DOI не найдены",done?"ok":"info");
  }catch(e){toast(e.message,"bad");}
  finally{btn.disabled=false;btn.textContent="цитирования";}
};
$("#lib-q").addEventListener("input",()=>{libShown=60;renderLibrary();});
$("#lib-source").addEventListener("change",()=>{libShown=60;renderLibrary();});
$("#lib-supp").addEventListener("change",()=>{libShown=60;renderLibrary();});
$("#lib-sort").addEventListener("change",()=>{libShown=60;renderLibrary();loadLibrary().catch(()=>{});});
$("#lib-more").onclick=()=>{libShown+=60;renderLibrary();};
$("#lib-tags").addEventListener("click",e=>{
  const m=e.target.closest("[data-tagmore]");
  if(m){libTagsOpen=!libTagsOpen;renderTagFilter();return;}
  const b=e.target.closest("[data-libtag]");if(!b)return;
  const t=b.dataset.libtag;
  libTagSel.has(t)?libTagSel.delete(t):libTagSel.add(t);
  libShown=60;renderTagFilter();renderLibrary();
});
$("#lib-sel-all").addEventListener("change",e=>{
  libFiltered().forEach(r=>e.target.checked?libSel.add(r.pk):libSel.delete(r.pk));
  renderLibrary();
});
$("#lib-sel-toggle").onclick=()=>{
  const rows=libFiltered();
  const all=rows.length>0&&rows.every(r=>libSel.has(r.pk));
  rows.forEach(r=>all?libSel.delete(r.pk):libSel.add(r.pk));
  renderLibrary();
};
/* на телефоне подписи кнопок выделения короче, чтобы панель помещалась в одну строку без скролла */
function syncSelbarLabels(){
  const mob=window.matchMedia("(max-width:820px)").matches;
  const en=window.LITAGENT_LANG&&LITAGENT_LANG()==='en';
  $("#lib-group-apply").textContent=mob?(en?"To group":"К группе"):(en?"Apply a module to the group":"Применить модуль к группе");
  $("#lib-del-sel").textContent=mob?(en?"Delete":"Удалить"):(en?"Delete selected":"Удалить выбранные");
  $("#lib-sel-clear").textContent=mob?(en?"Clear":"Снять"):(en?"Clear selection":"Снять выделение");
  $("#lib-selcount").textContent=mob?String(libSel.size):(en?"Selected: ":"Выбрано: ")+libSel.size;
}
window.addEventListener("resize",syncSelbarLabels);
$("#lib-del-sel").onclick=()=>doDelete([...libSel]);
$("#lib-sel-clear").onclick=()=>{libSel.clear();renderLibrary();};
$("#lib-list").addEventListener("click",async e=>{
  const rm=e.target.closest("[data-tag-remove]");
  if(rm){const r=libData.records.find(x=>x.pk===rm.dataset.pk);if(r)saveTags(r.pk,(r.tags||[]).filter(t=>t!==rm.dataset.tag));return;}
  const add=e.target.closest("[data-tag-add]");
  if(add){tagInputPk=add.dataset.pk;renderLibrary();const inp=$("#lib-list .tag-input");if(inp)inp.focus();return;}
  const tt=e.target.closest("[data-tag-toggle]");
  if(tt){const pk=tt.dataset.pk;tagOpen.has(pk)?tagOpen.delete(pk):tagOpen.add(pk);renderLibrary();return;}
  const ex=e.target.closest("[data-expand]");
  if(ex){const pk=ex.dataset.pk;libOpen.has(pk)?libOpen.delete(pk):libOpen.add(pk);renderLibrary();return;}
  const at=e.target.closest("[data-tag-auto]");
  if(at){await autoTags(at.dataset.pk,at);return;}
  const sc=e.target.closest("[data-supp-check]");
  if(sc){await suppCheck(sc.dataset.pk,sc);return;}
  const sf=e.target.closest("[data-supp-fetch]");
  if(sf){await suppFetch(sf.dataset.pk,sf);return;}
  const sa=e.target.closest("[data-supp-add]");
  if(sa){
    const pk=sa.dataset.pk;
    const inp=[...document.querySelectorAll("#lib-list [data-supp-url-input]")].find(x=>x.dataset.pk===pk);
    await suppAddUrl(pk,inp?inp.value.trim():"",sa);return;
  }
  const sd=e.target.closest("[data-supp-del]");
  if(sd){await suppDelete(sd.dataset.pk,sd.dataset.file);return;}
  const del=e.target.closest("[data-del-article]");
  if(del)doDelete([del.dataset.pk]);
});
async function autoTags(pk,btn){
  if(btn)btn.disabled=true;
  try{
    const r=await api("/api/library/tags/auto",{method:"POST",body:JSON.stringify({pk})});
    const rec=libData.records.find(x=>x.pk===pk);if(rec)rec.tags=r.tags;
    libData.all_tags=r.all_tags;
    toast(r.tags.length?`Теги по ключевым словам: ${r.tags.join(", ")}`:"Ключевых слов для тегов не нашлось",r.tags.length?"ok":"info");
    renderTagFilter();renderLibrary();
  }catch(err){toast(err.message,"bad");}
  finally{if(btn)btn.disabled=false;}
}
async function suppCheck(pk,btn){
  if(btn){btn.disabled=true;btn.textContent="проверяю…";}
  try{
    const r=await api("/api/library/supplements/check",{method:"POST",body:JSON.stringify({pk})});
    const rec=libData.records.find(x=>x.pk===pk);
    if(rec)rec.has_supp=r.has_supp;
    if(r.has_supp)libOpen.add(pk);
    toast(r.has_supp?"У статьи есть доп. материалы — можно докачать":"У статьи доп. материалов не найдено",r.has_supp?"ok":"info");
    renderLibrary();
  }catch(err){
    toast(err.message,"bad");
    if(btn){btn.disabled=false;btn.textContent="проверить наличие";}
  }
}
async function suppFetch(pk,btn){
  if(btn){btn.disabled=true;btn.textContent="качаю…";}
  try{
    const r=await api("/api/library/supplements/fetch",{method:"POST",body:JSON.stringify({pk})});
    const rec=libData.records.find(x=>x.pk===pk);
    if(rec){rec.supp=r.supp;if(r.has_supp!=null)rec.has_supp=r.has_supp;}
    if(r.added)libOpen.add(pk);
    toast(r.added?`Доп. материалы: добавлено файлов — ${r.added}`:"Новых доп. материалов не нашлось.",r.added?"ok":"info");
    renderLibrary();
  }catch(err){toast(err.message,"bad");if(btn){btn.disabled=false;btn.textContent="↓ докачать доп. материалы";}}
}
async function suppAddUrl(pk,url,btn){
  if(!url){toast("Вставьте URL файла доп. материалов.","bad");return;}
  if(!/^https?:\/\//i.test(url)){toast("URL должен начинаться с http:// или https://","bad");return;}
  if(btn){btn.disabled=true;}
  try{
    const r=await api("/api/library/supplements/url",{method:"POST",body:JSON.stringify({pk,url})});
    const rec=libData.records.find(x=>x.pk===pk);if(rec)rec.supp=r.all;
    toast(`Добавлен файл: ${r.supp.name}`,"ok");
    renderLibrary();
  }catch(err){toast(err.message,"bad");if(btn)btn.disabled=false;}
}
async function suppDelete(pk,file){
  if(!await confirmBox("Удалить доп. материал?","Файл будет удалён с диска. Это необратимо."))return;
  try{
    const r=await api("/api/library/supplements/delete",{method:"POST",body:JSON.stringify({pk,file})});
    const rec=libData.records.find(x=>x.pk===pk);if(rec)rec.supp=r.supp;
    toast("Доп. материал удалён.","ok");
    renderLibrary();
  }catch(err){toast(err.message,"bad");}
}
$("#lib-list").addEventListener("change",e=>{
  const chk=e.target.closest(".lib-check");
  if(chk){chk.checked?libSel.add(chk.dataset.pk):libSel.delete(chk.dataset.pk);renderLibrary();}
});
$("#lib-list").addEventListener("keydown",e=>{
  if(!e.target.classList.contains("tag-input"))return;
  if(e.key==="Enter"){
    e.preventDefault();
    const pk=e.target.dataset.pk,v=e.target.value.trim();
    const r=libData.records.find(x=>x.pk===pk);
    tagInputPk=null;
    if(v&&r)saveTags(pk,[...(r.tags||[]),v]);else renderLibrary();
  }else if(e.key==="Escape"){tagInputPk=null;renderLibrary();}
});
$("#lib-list").addEventListener("focusout",e=>{
  if(e.target.classList.contains("tag-input")&&tagInputPk){tagInputPk=null;renderLibrary();}
});

/* ---------- группы статей: применение модулей + JSON-журнал ---------- */
window.ACTIVE_GROUP = null;
function grpModal(title, bodyHtml) {
  let m = $("#grp-modal");
  if (!m) {
    m = document.createElement("div");
    m.id = "grp-modal"; m.className = "modal-back"; m.style.display = "none";
    m.innerHTML = '<div class="modal" style="max-width:640px;max-height:82vh;overflow-y:auto"><h3 id="grp-title"></h3><div id="grp-body"></div><div class="ma"><button class="btn" id="grp-close">Закрыть</button></div></div>';
    document.body.append(m);
    m.addEventListener("click", e => { if (e.target === m) m.style.display = "none"; });
    $("#grp-close").onclick = () => m.style.display = "none";
  }
  $("#grp-title").textContent = title;
  $("#grp-body").innerHTML = bodyHtml;
  m.style.display = "flex";
  return m;
}
function groupRecords(pks) {
  return (libData.records || []).filter(r => pks.includes(r.pk));
}
async function openModulePicker(group) {
  if (!modData) modData = await api("/api/modules" + (window.langQs ? langQs() : ""));
  const list = modData.modules.filter(m => m.group);
  const m = grpModal("Модуль для группы «" + group.title + "»",
    list.map(x => `<div class="row" style="display:flex;gap:8px;align-items:center;padding:7px 0;border-bottom:1px solid var(--line)">
      <span style="flex:1;min-width:0">${esc(x.title)}</span>
      <button class="btn small primary" data-gm="${esc(x.id)}">Открыть</button></div>`).join("")
    || '<p class="hint">Нет модулей, работающих с группой.</p>');
  $$("[data-gm]", m).forEach(b => b.onclick = async () => {
    window.ACTIVE_GROUP = group;
    const id = b.dataset.gm;
    if (!id.startsWith("group_ai_")) {
      try { await api("/api/groups/" + group.id + "/apply", {method: "POST", body: JSON.stringify({module: id})}); } catch (e) {}
    }
    m.style.display = "none";
    showPage("modules", id);
  });
}
$("#lib-group-apply").onclick = () => window.applyGroupFromPks([...libSel]);
window.applyGroupFromPks = async (pks, presetTitle) => {
  if (!pks.length) { toast("Выберите статьи.", "bad"); return; }
  const title = (presetTitle || prompt("Название группы:", "Группа " + new Date().toLocaleDateString("ru")) || "Группа").trim();
  try {
    const r = await api("/api/groups", {method: "POST", body: JSON.stringify({title, members: pks})});
    const g = r.group; g.records = groupRecords(pks);
    toast("Группа создана: " + pks.length + " статей.", "ok");
    openModulePicker(g);
  } catch (e) { toast(e.message, "bad"); }
};
/* тематическая группа графа → группа статей */
window.groupFromTopic = (topic) => {
  const pks = (libData.records || []).filter(r => topicMatch(r, topic)).map(r => r.pk);
  window.applyGroupFromPks(pks, topic.name);
};
/* группа статей → тематическая группа графа (ручные участники) */
window.groupAsTopic = async (group) => {
  try {
    const cur = await api("/api/library/graph");
    const topics = cur.topics || [];
    topics.push({id: "t" + Date.now().toString(36), name: group.title, color: "#7fd4c1", terms: [], include: group.members, exclude: []});
    await api("/api/library/graph/topics", {method: "POST", body: JSON.stringify({topics})});
    toast("Группа сохранена как тема графа.", "ok");
  } catch (e) { toast(e.message, "bad"); }
};
$("#lib-groups").onclick = async () => {
  try {
    const d = await api("/api/groups");
    const m = grpModal("Группы статей", (d.groups || []).slice().reverse().map(g =>
      `<div class="card" style="margin-bottom:10px"><b>${esc(g.title)}</b> · ${g.members.length} статей · применений: ${g.applications}
       <div class="row" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">
         <button class="btn small primary" data-gopen="${esc(g.id)}">Модуль</button>
         <button class="btn small" data-gjson="${esc(g.id)}">Журнал JSON</button>
         <button class="btn small" data-gtopic="${esc(g.id)}">Как тема графа</button>
         <button class="btn small danger" data-gdel="${esc(g.id)}">Удалить</button>
       </div></div>`).join("") || '<p class="hint">Групп пока нет. Выделите статьи и нажмите «Применить модуль к группе».</p>');
    $$("[data-gopen]", m).forEach(b => b.onclick = async () => {
      const g = (await api("/api/groups/" + b.dataset.gopen)).group;
      g.records = groupRecords(g.members);
      openModulePicker(g);
    });
    $$("[data-gjson]", m).forEach(b => b.onclick = () => { location.href = "/api/groups/" + b.dataset.gjson + "/journal"; });
    $$("[data-gtopic]", m).forEach(b => b.onclick = async () => {
      const g = (await api("/api/groups/" + b.dataset.gtopic)).group;
      await window.groupAsTopic(g);
    });
    $$("[data-gdel]", m).forEach(b => b.onclick = async () => {
      if (!confirm("Удалить группу и её журнал?")) return;
      await api("/api/groups/" + b.dataset.gdel, {method: "DELETE"});
      m.style.display = "none"; $("#lib-groups").onclick();
    });
  } catch (e) { toast(e.message, "bad"); }
};
