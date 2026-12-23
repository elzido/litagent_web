/* litagent web — таблица результатов и выборочное скачивание (общее с запусками).
   Часть общего фронта: глобальные функции/переменные других файлов static/js доступны
   (порядок подключения задан в index.html). Правится руками, без сборщиков. */
/* ---------- таблица результатов (общая с запусками) ---------- */
function statusBadge(st){
  st=st||"";
  if(st==="pdf")return '<span class="st ok">PDF</span>';
  if(st==="exists")return '<span class="st info">уже есть</span>';
  if(st==="xml")return '<span class="st teal">XML</span>';
  if(st==="no_pdf")return '<span class="st bad">нет PDF</span>';
  if(st.startsWith("failed"))return `<span class="st bad" title="${esc(st)}">ошибка</span>`;
  if(st.startsWith("skip"))return `<span class="st mute" title="${esc(st)}">пропуск</span>`;
  return '<span class="st mute">—</span>';
}
function resultsTable(rows){
  if(!rows||!rows.length)return '<div class="empty">Записей нет.</div>';
  let h='<div class="tbl-wrap"><table><thead><tr><th>№</th><th>Статус</th><th>Год</th><th>Статья</th><th>Источники</th><th>Оценка</th><th>Файл</th></tr></thead><tbody>';
  rows.forEach((r,i)=>{
    const srcs=String(r.sources||"").split(",").filter(Boolean).map(s=>`<span class="src-tag">${esc(s)}</span>`).join("");
    const links=[];
    if(r.doi)links.push(`<a href="https://doi.org/${esc(r.doi)}" target="_blank" rel="noopener">DOI</a>`);
    if(r.url)links.push(`<a href="${esc(r.url)}" target="_blank" rel="noopener">↗</a>`);
    h+=`<tr><td class="num" data-th="№">${esc(r.n||i+1)}</td><td data-th="Статус">${statusBadge(r.status)}</td><td class="num" data-th="Год">${esc(r.year||"")}</td>
      <td data-th=""><div class="rt">${esc(r.title)}</div><div class="ra">${esc(r.authors||"")}${links.length?" · "+links.join(" "):""}</div></td>
      <td data-th="Источники">${srcs}</td><td class="num" data-th="Оценка">${r.score?esc(Number(r.score).toFixed(0)):""}</td>
      <td data-th="Файл">${r.file?`<a href="${fileHref(r.file)}" target="_blank" rel="noopener">открыть</a>`:""}</td></tr>`;
  });
  return h+"</tbody></table></div>";
}
/* ---------- выборочное скачивание из списка найденных (candidates.json) ---------- */
function candAvail(c){return c.is_oa===true||(c.pdf_urls&&c.pdf_urls.length)||c.pmcid||c.xml_url;}
function candAuthors(c){
  const a=c.authors;
  if(Array.isArray(a))return a.slice(0,3).join(", ")+(a.length>3?" и др.":"");
  return String(a||"");
}
function pickPanel(runId,cands){
  let h=`<p class="pick-note">Найдено ${cands.length} статей — агент ничего не скачал сам.
    Отметьте галочками нужные и нажмите «Скачать выбранное»: файлы попадут в библиотеку.
    «PDF возможен» — у статьи есть открытая копия или ссылка на PDF; у остальных скачивание может не удаться.</p>
    <div class="pick-tools">
      <input type="text" class="pick-q" placeholder="Фильтр: название, автор, DOI…" style="width:min(300px,100%)">
      <button class="btn small pick-all">Отметить все</button>
      <button class="btn small pick-oa">Только с PDF</button>
      <button class="btn small ghost pick-none">Снять отметки</button>
      <span class="hint pick-count"></span>
    </div>
    <div class="tbl-wrap"><table class="pick"><thead><tr>
      <th style="width:34px"></th><th>№</th><th>Статус</th><th>Год</th><th>Статья</th><th>Источники</th><th>Оценка</th><th>PDF</th>
    </tr></thead><tbody>`;
  cands.forEach((c,i)=>{
    const n=i+1;
    const srcs=(Array.isArray(c.sources)?c.sources:String(c.sources||"").split(",")).filter(Boolean)
      .map(s=>`<span class="src-tag">${esc(s)}</span>`).join("");
    const links=[];
    if(c.doi)links.push(`<a href="https://doi.org/${esc(c.doi)}" target="_blank" rel="noopener">DOI</a>`);
    if(c.url)links.push(`<a href="${esc(c.url)}" target="_blank" rel="noopener">↗</a>`);
    const search=(c.title+" "+candAuthors(c)+" "+(c.doi||"")).toLowerCase();
    h+=`<tr data-n="${n}" data-search="${esc(search)}" data-avail="${candAvail(c)?1:0}">
      <td><input type="checkbox" class="pick-check" aria-label="Выбрать статью ${n}"></td>
      <td class="num" data-th="№">${n}</td><td data-th="Статус">${statusBadge(c.status)}</td><td class="num" data-th="Год">${esc(c.year||"")}</td>
      <td data-th=""><div class="rt">${esc(c.title)}</div><div class="ra">${esc(candAuthors(c))}${links.length?" · "+links.join(" "):""}</div></td>
      <td data-th="Источники">${srcs}</td><td class="num" data-th="Оценка">${c.score?esc(Number(c.score).toFixed(0)):""}</td>
      <td data-th="PDF">${candAvail(c)?'<span class="st ok" title="Открытая копия или ссылка на PDF известна">возможен</span>':'<span class="st mute" title="Открытая копия не найдена — скачивание может не удаться">?</span>'}</td></tr>`;
  });
  h+=`</tbody></table></div>
    <div class="pick-bar">
      <span class="sc pick-count">Выбрано: 0</span>
      <span class="pick-opts">
        <label title="Пропускать статьи без открытой копии"><input type="checkbox" class="pick-oa-only">только OA</label>
        <label title="Брать только статьи, у которых реально скачался PDF"><input type="checkbox" class="pick-pdf-only">строго PDF</label>
        <label title="Вместе со статьёй скачать доп. материалы (приложения, данные)"><input type="checkbox" class="pick-supp">доп. материалы</label>
      </span>
      <button class="btn small primary pick-go" disabled style="margin-left:auto">Скачать выбранное</button>
    </div>`;
  return h;
}
function bindPickPanel(root,runId,cands){
  const rows=$$(".pick tbody tr",root);
  const countEl=$(".pick-count",root),barCount=$(".pick-bar .pick-count",root),go=$(".pick-go",root);
  function sync(){
    const total=rows.filter(tr=>$(".pick-check",tr).checked).length;
    countEl.textContent=total?`отмечено: ${total}`:"";
    barCount.textContent=`Выбрано: ${total}`;
    go.disabled=!total;go.textContent=total?`Скачать выбранное (${total})`:"Скачать выбранное";
  }
  rows.forEach(tr=>{
    const cb=$(".pick-check",tr);
    cb.addEventListener("change",()=>{tr.classList.toggle("picked",cb.checked);sync();});
  });
  $(".pick-q",root).addEventListener("input",e=>{
    const q=e.target.value.trim().toLowerCase();
    rows.forEach(tr=>{tr.hidden=!!q&&!tr.dataset.search.includes(q);});
    sync();
  });
  $(".pick-all",root).onclick=()=>{rows.forEach(tr=>{if(!tr.hidden){$(".pick-check",tr).checked=true;tr.classList.add("picked");}});sync();};
  $(".pick-oa",root).onclick=()=>{rows.forEach(tr=>{const on=!tr.hidden&&tr.dataset.avail==="1";$(".pick-check",tr).checked=on;tr.classList.toggle("picked",on);});sync();};
  $(".pick-none",root).onclick=()=>{rows.forEach(tr=>{$(".pick-check",tr).checked=false;tr.classList.remove("picked");});sync();};
  go.onclick=async()=>{
    const select=rows.filter(tr=>$(".pick-check",tr).checked).map(tr=>Number(tr.dataset.n));
    if(!select.length)return;
    const body={select,oa_only:$(".pick-oa-only",root).checked,pdf_only:$(".pick-pdf-only",root).checked,
      supplements:$(".pick-supp",root).checked};
    go.disabled=true;
    try{
      const r=await api(`/api/runs/${runId}/download`,{method:"POST",body:JSON.stringify(body)});
      toast(`Скачивание запущено: ${select.length} статей`,"ok");
      showPage("search");attachJob(r.job.id);
    }catch(e){toast(e.message,"bad");go.disabled=false;}
  };
  sync();
}
