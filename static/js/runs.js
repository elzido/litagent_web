/* litagent web — запуски: отчёты.
   Часть общего фронта: глобальные функции/переменные других файлов static/js доступны
   (порядок подключения задан в index.html). Правится руками, без сборщиков. */
/* ---------- запуски ---------- */
let curRunId=null, lastRunIds=[];
async function loadRuns(runId){
  if(runId){await openRun(runId,true);return;}
  curRunId=null;
  $("#run-detail").style.display="none";$("#runs-list").style.display="";
  const d=await api("/api/runs");
  lastRunIds=d.runs.map(r=>r.id);
  $("#runs-toolbar").style.display=lastRunIds.length?"":"none";
  if(!d.runs.length){$("#runs-list").innerHTML='<div class="empty">Запусков ещё не было.</div>';return;}
  $("#runs-list").innerHTML=d.runs.map(r=>{
    const dl=r.downloads?`PDF ${r.downloads.pdf||0}${r.downloads.exists?` + ${r.downloads.exists} уже есть`:""}`:"без скачивания";
    const sum=r.goal||(r.topics||[]).filter(Boolean).join("; ")||"—";
    const st=r.status==="interrupted"?'<span class="badge cancelled" title="Запуск был прерван (Ctrl+C / отмена) — сохранены параметры и то, что успело скачаться">прерван</span>'
      :r.status==="running"&&S.job&&S.job.state==="running"?'<span class="badge running">выполняется</span>':"";
    return `<div class="run-row" data-run="${esc(r.id)}">
      <span class="badge ${esc(r.mode)}">${esc(r.mode)}</span>
      <span class="rid">${fmtRunId(r.id)}</span>
      ${st}
      <span class="rsum">${esc(sum)}</span>
      <span class="rnum">${r.total_unique??"?"} зап. · ${dl}</span>
      <button type="button" class="run-del" data-del-run="${esc(r.id)}" title="удалить запуск">${TRASH_SVG}</button></div>`;
  }).join("");
  $$("#runs-list .run-row").forEach(el=>el.onclick=()=>openRun(el.dataset.run));
  $$("#runs-list [data-del-run]").forEach(b=>b.onclick=e=>{e.stopPropagation();deleteRuns([b.dataset.delRun]);});
}
async function deleteRuns(ids){
  ids=ids.filter(Boolean);
  if(!ids.length)return;
  if(!await confirmBox("Удалить запуски?",`Отчётов к удалению: ${ids.length}. Файлы runs/ будут удалены с диска. Статьи и индекс не затрагиваются. Это необратимо.`))return;
  try{
    const r=await api("/api/runs/delete",{method:"POST",body:JSON.stringify({ids})});
    toast(`Удалено запусков: ${r.deleted}`+(r.errors.length?` · ошибок: ${r.errors.length}`:""),"ok");
    showPage("runs");await loadRuns();
  }catch(e){toast(e.message,"bad");}
}
$("#run-back").onclick=()=>showPage("runs");
$("#runs-clear-all").onclick=()=>deleteRuns(lastRunIds);
$("#run-delete").onclick=()=>deleteRuns([curRunId]);
async function openRun(id,noNav){
  if(!noNav){showPage("runs",id);return;}
  let run;try{run=await api("/api/runs/"+id);}catch(e){toast(e.message,"bad");showPage("runs");return;}
  $("#runs-toolbar").style.display="none";
  curRunId=id;
  $("#runs-list").style.display="none";$("#run-detail").style.display="";
  const m=run.meta,d=m.downloads||{},http=m.http||{};
  let h=`<div class="meta-grid">
    <div class="meta"><div class="mk">Запуск</div><div class="mv">${fmtRunId(id)}</div></div>
    <div class="meta"><div class="mk">Режим</div><div class="mv">${esc(m.mode||"?")}${m.status==="interrupted"?' <span class="badge cancelled">прерван</span>':""}</div></div>
    <div class="meta"><div class="mk">Уникальных записей</div><div class="mv">${m.total_unique??0}</div></div>
    <div class="meta"><div class="mk">HTTP-запросов</div><div class="mv">${http.requests??"?"}${http.retries?` (повторов ${http.retries})`:""}</div></div>`;
  if(m.downloads)h+=`<div class="meta"><div class="mk">Скачано</div><div class="mv">PDF ${d.pdf||0}${d.exists?` + ${d.exists} уже есть`:""}${d.xml?`, XML ${d.xml}`:""}${d.supp?`, доп. ${d.supp}`:""}</div></div>`;
  if(m.target)h+=`<div class="meta"><div class="mk">Цель по PDF</div><div class="mv">${m.target.reached} из ${m.target.requested}</div></div>`;
  h+="</div>";
  if(m.topics||m.sources||m.flags||m.nums){
    const FLAGS={"oa_only":"только OA","title_only":"только названия","strict":"строго","pdf_only":"только PDF",
      "no_download":"только найти","no_pmc":"без PMC","flat":"без папок","supplements":"доп. материалы",
      "auto_tags":"авто-теги","dry_run":"dry-run","unlimited":"скачать всё"};
    const nums=(m.nums||{}), nf=["limit","year_from","year_to","count","max_downloads","workers","deepen_rounds"]
      .filter(k=>nums[k]!==undefined&&nums[k]!==null).map(k=>`${k}=${nums[k]}`).join(" · ");
    const fl=Object.keys(m.flags||{}).map(k=>FLAGS[k]||k).join(" · ");
    h+=`<div class="panel"><h2>Параметры поиска</h2><div class="meta-grid">
      <div class="meta"><div class="mk">Темы</div><div class="mv">${(m.topics||[]).map(t=>`<span class="src-tag">${esc(t)}</span>`).join(" ")||"—"}</div></div>
      <div class="meta"><div class="mk">Источники</div><div class="mv">${(m.sources||[]).map(s=>`<span class="src-tag">${esc(s)}</span>`).join(" ")||"—"}</div></div>
      ${fl?`<div class="meta"><div class="mk">Режимы</div><div class="mv">${esc(fl)}</div></div>`:""}
      ${nf?`<div class="meta"><div class="mk">Числа</div><div class="mv num">${esc(nf)}</div></div>`:""}
    </div>${m.cli?`<code class="cli">${esc(cliSafe(m.cli))}</code>`:""}
    ${m.topics&&m.topics.length?`<div class="launch" style="margin-top:10px"><button class="btn small" id="run-repeat">Повторить этот поиск</button></div>`:""}</div>`;
  }
  if(m.goal)h+=`<div class="panel"><h2>Цель</h2><p style="margin:0">${esc(m.goal)}</p></div>`;
  if(m.rounds&&m.rounds.length){
    h+='<div class="panel"><h2>Раунды плана</h2>'+m.rounds.map(r=>
      `<details class="plan"><summary>Раунд ${esc(r.round)} · ${r.source==="heuristic"?"эвристика":"LLM"}${r.verdict?" · "+esc(r.verdict):""}${r.reason?" — "+esc(r.reason):""}</summary>
       ${r.rationale?`<p style="color:var(--muted);font-size:13px;margin:8px 0 0">${esc(r.rationale)}</p>`:""}
       <pre>${esc(JSON.stringify(r.plan,null,2))}</pre></details>`).join("")+"</div>";
  }
  const qs=m.queries||[];
  if(qs.length){
    h+='<div class="panel"><h2>Запросы к источникам</h2><div class="tbl-wrap"><table><thead><tr><th>Источник</th><th>Запрос</th><th>Найдено / взято / после фильтра</th><th>Примечание</th></tr></thead><tbody>';
    for(const q of qs){
      const note=q.error?`<span class="st bad">${esc(q.error)}</span>`:q.skipped?`<span class="st mute">${esc(q.skipped)}</span>`:q.translation?esc(q.translation):"";
      h+=`<tr><td data-th="Источник"><span class="src-tag">${esc(q.source)}</span></td><td data-th="Запрос" style="font-family:var(--mono);font-size:12px">${esc(q.spec||"")}</td>
        <td class="num" data-th="Найдено / взято / фильтр">${q.found??"—"} / ${q.fetched??"—"} / ${q.kept??"—"}</td><td data-th="Примечание" style="font-size:12.5px">${note}</td></tr>`;
    }
    h+="</tbody></table></div></div>";
  }
  const cands=run.candidates||[];
  if(cands.length){
    h+='<div class="panel"><h2>Найденные статьи — выборочное скачивание</h2>'+pickPanel(id,cands)+"</div>";
    if(run.results&&run.results.length)h+='<div class="panel"><h2>Сводка запуска (CSV)</h2>'+resultsTable(run.results)+"</div>";
  }else h+='<div class="panel"><h2>Найденные записи</h2>'+resultsTable(run.results)+"</div>";
  $("#run-body").innerHTML=h;
  if(cands.length)bindPickPanel($("#run-body"),id,cands);
  const rep=$("#run-repeat");
  if(rep)rep.onclick=()=>{
    showPage("search");
    if(m.mode==="auto"&&m.goal){setChatMode("auto");$("#chat-input").value=m.goal;}
    else if(m.topics&&m.topics.length){setChatMode("manual");$("#chat-input").value=m.topics.join("\n");}
    if(m.sources&&m.sources.length)$$(".chips [data-src]").forEach(b=>b.classList.toggle("on",m.sources.includes(b.dataset.src)));
    const n=m.nums||{};
    if(n.year_from)$("#m-year-from").value=n.year_from;
    if(n.year_to)$("#m-year-to").value=n.year_to;
    if(n.limit)$("#m-limit").value=n.limit;
    if(n.count)$("#m-count").value=n.count;
    toast("Параметры запуска подставлены в настройки и сообщение поиска","ok");
  };
}
