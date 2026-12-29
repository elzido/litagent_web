/* litagent web — граф статей и тематические группы.
   Часть общего фронта: глобальные функции/переменные других файлов static/js доступны
   (порядок подключения задан в index.html). Правится руками, без сборщиков. */
/* ---------- граф статей (вкладка Библиотеки) ---------- */
let libView="list";
const G={nodes:[],edges:[],saved:[],pending:[],topics:[],topicEdit:null,topicDrafts:[],clusterOverride:null,tx:0,ty:0,k:1,alpha:0,raf:0,
         drag:null,pan:null,pointers:new Map(),pinch:0,connectMode:false,connectFrom:null,sel:null,hover:null,
         lassoMode:false,lasso:null};
const G_PALETTE=["#e2b04a","#7fd4c1","#8fb8e8","#e08585","#b48fe0","#8fd18f","#e0a4c8","#a8b8e8","#d5a03f","#7fc9c9"];
function gKeywords(r){return [...new Set([...(r.keywords||[]),...(r.tags||[])].map(s=>String(s).toLowerCase().trim()).filter(s=>s.length>2))];}
// тематическая группа: ручное исключение > ручное включение > правила (любое слово; «-слово» — запрет)
function topicMatch(r,t){
  if((t.exclude||[]).includes(r.pk))return false;
  if((t.include||[]).includes(r.pk))return true;
  const terms=(t.terms||[]).map(s=>String(s).toLowerCase().trim()).filter(Boolean);
  const neg=terms.filter(s=>s.startsWith("-")).map(s=>s.slice(1).trim()).filter(Boolean);
  const pos=terms.filter(s=>!s.startsWith("-"));
  if(!pos.length)return false;
  const hay=[r.title,r.abstract,(r.keywords||[]).join(" "),(r.tags||[]).join(" ")].join(" ").toLowerCase();
  if(neg.some(s=>hay.includes(s)))return false;
  return pos.some(s=>hay.includes(s));
}
const G_STOP=new Set(["the","a","an","of","and","or","for","in","on","to","with","by","from","at","as","is","are","was","were","be","been","this","that","these","those","it","its","into","via","using","use","based","study","studies","analysis","review","systematic","new","novel","approach","method","methods","results","effect","effects","between","among","during","after","before","under","over","can","may","our","we","their","which","what","how","when","where","than","then","so","such","both","each","all","any","some","no","not","only","also","more","most","other","one","two","paper","article","research","data","model","models"]);
function gTokens(n){
  const t={},add=(s,w)=>{s=String(s).toLowerCase().trim();if(s.length>2)t[s]=Math.max(t[s]||0,w);};
  (n.r.tags||[]).forEach(s=>add(s,1.3));
  gKeywords(n.r).forEach(s=>add(s,1.0));
  String(n.r.title||"").toLowerCase().split(/[^0-9a-zа-яё]+/).forEach(s=>{if(!G_STOP.has(s))add(s,0.6);});
  (n.r.authors||[]).forEach(s=>add(s,0.8));
  return t;
}
function buildGraph(){
  const recs=libFiltered().slice().sort((a,b)=>(b.year||0)-(a.year||0)||String(a.pk).localeCompare(String(b.pk))).slice(0,220);
  const oldPos={}; G.nodes.forEach(n=>oldPos[n.pk]={x:n.x,y:n.y});
  G.nodes=recs.map((r,i)=>{const o=oldPos[r.pk];return {pk:r.pk,r,i,
    x:o?o.x:(Math.random()-0.5)*600, y:o?o.y:(Math.random()-0.5)*400, vx:0,vy:0,deg:0,cl:0};});
  const byPk={}; G.nodes.forEach(n=>byPk[n.pk]=n);
  // сходство по нескольким критериям: теги/ключевые слова, слова названия, соавторы; редкие термины весят больше
  const N=G.nodes.length,tokMap={};
  G.nodes.forEach(n=>{n.tok=gTokens(n);Object.keys(n.tok).forEach(k=>{(tokMap[k]=tokMap[k]||[]).push(n.i);});});
  const pair={},norm=G.nodes.map(()=>0);
  Object.entries(tokMap).forEach(([k,idx])=>{ if(idx.length<2||idx.length>14)return;
    const idf=Math.log(1+N/idx.length);
    idx.forEach(i=>{norm[i]+=idf*G.nodes[i].tok[k];});
    for(let a=0;a<idx.length;a++)for(let b=a+1;b<idx.length;b++){const key=idx[a]+"-"+idx[b];
      pair[key]=(pair[key]||0)+idf*Math.min(G.nodes[idx[a]].tok[k],G.nodes[idx[b]].tok[k]);} });
  G.edges=Object.entries(pair).map(([key,sh])=>{const [a,b]=key.split("-").map(Number);
    const s=2*sh/((norm[a]+norm[b])||1);
    return {a,b,s,w:1+3*Math.min(s,1),kind:"auto"};}).filter(e=>e.s>=0.16);
  // не более 4 сильнейших авто-связей на узел — меньше паутины на холсте
  const byNode={};
  G.edges.forEach(e=>{(byNode[e.a]=byNode[e.a]||[]).push(e);(byNode[e.b]=byNode[e.b]||[]).push(e);});
  const keep=new Set();
  Object.values(byNode).forEach(list=>{list.sort((a,b)=>b.w-a.w).slice(0,4).forEach(e=>keep.add(e));});
  G.edges=G.edges.filter(e=>keep.has(e));
  const addSaved=(l,kind)=>{const a=byPk[l.a],b=byPk[l.b]; if(!a||!b)return;
    const ex=G.edges.find(e=>(e.a===a.i&&e.b===b.i)||(e.a===b.i&&e.b===a.i));
    if(ex){ex.w=Math.max(ex.w,4);ex.s=1;ex.kind=kind;}
    else G.edges.push({a:a.i,b:b.i,w:4,s:1,kind});};
  G.saved.forEach(l=>addSaved(l,l.kind||"manual"));
  G.pending.forEach(l=>addSaved(l,"pending"));
  // кластеры: темы (приоритет), затем компоненты связности по сильным рёбрам (w>=2) + ручным/LLM
  const parent=G.nodes.map((_,i)=>i);
  const find=x=>{while(parent[x]!==x){parent[x]=parent[parent[x]];x=parent[x];}return x;};
  G.edges.forEach(e=>{if(e.w>=2||e.kind!=="auto"){const ra=find(e.a),rb=find(e.b); if(ra!==rb)parent[ra]=rb;}});
  const compSize={}; G.nodes.forEach(n=>{const r=find(n.i); compSize[r]=(compSize[r]||0)+1;});
  const compColor={}; let ci=0;
  const ovNames={}; if(G.clusterOverride){let oi=0;Object.values(G.clusterOverride).forEach(v=>{if(ovNames[v]==null)ovNames[v]=oi++;});}
  const T=G.topics.length;
  G.nodes.forEach(n=>{const r=find(n.i);
    n.color=null;n.topic=-1;
    if(G.clusterOverride&&G.clusterOverride[n.pk]!=null){n.cl=ovNames[G.clusterOverride[n.pk]];return;}
    const ti=G.topics.findIndex(t=>topicMatch(n.r,t));
    if(ti>=0){n.topic=ti;n.cl=ti;n.color=G.topics[ti].color||G_PALETTE[ti%G_PALETTE.length];return;}
    if(compSize[r]>1){ if(compColor[r]==null)compColor[r]=ci++; n.cl=T+compColor[r]; }
    else n.cl=-1;});
  G.edges.forEach(e=>{G.nodes[e.a].deg++;G.nodes[e.b].deg++;});
  G.alpha=1;G.needFit=true; gLoop();
  const sn=G.nodes.find(n=>n.pk===G.sel); gAmbient(sn?(sn.color||gColor(sn.cl)):null);
  $("#g-hint").textContent=`узлов: ${G.nodes.length} · связей: ${G.edges.length}`+(recs.length>220?" (показаны первые 220)":"")+(G.topics.length?` · тем: ${G.topics.length}`:"")+" · кольцо = доп. материалы";
  gDraw();
}
function gTick(){
  const N=G.nodes,a=G.alpha; if(a<=0.02&&!G.drag)return false;
  // центроиды кластеров: статьи одной группы стягиваются к своему центру
  const cx={},cy={},cn={};
  N.forEach(n=>{if(n.cl<0)return;cx[n.cl]=(cx[n.cl]||0)+n.x;cy[n.cl]=(cy[n.cl]||0)+n.y;cn[n.cl]=(cn[n.cl]||0)+1;});
  Object.keys(cn).forEach(c=>{cx[c]/=cn[c];cy[c]/=cn[c];});
  for(let i=0;i<N.length;i++){const n=N[i];
    for(let j=i+1;j<N.length;j++){const m=N[j];let dx=n.x-m.x,dy=n.y-m.y;let d2=dx*dx+dy*dy;
      if(d2>160000)continue; d2=Math.max(d2,64);
      const same=n.cl>=0&&n.cl===m.cl;
      const K=same?900:(n.cl<0||m.cl<0?1800:3200);   // разные группы отталкиваются сильнее, своя группа пакуется плотнее
      const f=Math.min(K*a/d2,4);const d=Math.sqrt(d2);dx/=d;dy/=d;n.vx+=dx*f;n.vy+=dy*f;m.vx-=dx*f;m.vy-=dy*f;}
    if(n.cl>=0&&cn[n.cl]>1){n.vx+=(cx[n.cl]-n.x)*0.02*a;n.vy+=(cy[n.cl]-n.y)*0.02*a;}
    n.vx+=(0-n.x)*0.0025*a; n.vy+=(0-n.y)*0.0025*a;}
  G.edges.forEach(e=>{const n=N[e.a],m=N[e.b];let dx=m.x-n.x,dy=m.y-n.y;const d=Math.sqrt(dx*dx+dy*dy)||1;
    const w=Math.min(e.w,4);
    const rest=170-28*w;                     // чем сильнее сходство/связь, тем короче длина покоя
    const f=(d-rest)*(0.018+0.012*w)*a;      // пружина: растянутая тянет вместе, сжатая расталкивает
    dx/=d;dy/=d;n.vx+=dx*f;n.vy+=dy*f;m.vx-=dx*f;m.vy-=dy*f;});
  N.forEach(n=>{if(G.drag&&G.drag.node===n)return;n.vx*=0.85;n.vy*=0.85;n.x+=n.vx;n.y+=n.vy;});
  G.alpha*=0.994; return true;
}
function gLoop(){ if(G.raf)return; const step=()=>{const active=gTick(); gDraw();
  if(!active&&G.needFit){G.needFit=false;gFit();}
  G.raf=active?requestAnimationFrame(step):0;}; G.raf=requestAnimationFrame(step); }
function gColor(cl){return cl<0?"#6b7280":G_PALETTE[((cl%G_PALETTE.length)+G_PALETTE.length)%G_PALETTE.length];}
function gAmbient(color){const w=$(".graph-wrap");if(w)w.style.setProperty("--graph-tint",hexA(color||"#e2b04a",0.10));}
function gDraw(){
  const cv=$("#g-canvas"); if(!cv||libView!=="graph")return;
  const dpr=window.devicePixelRatio||1, W=cv.clientWidth, H=cv.clientHeight;
  if(cv.width!==W*dpr||cv.height!==H*dpr){cv.width=W*dpr;cv.height=H*dpr;}
  const ctx=cv.getContext("2d"); ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,W,H);
  ctx.translate(G.tx+W/2,G.ty+H/2); ctx.scale(G.k,G.k);
  G.edges.forEach(e=>{const n=G.nodes[e.a],m=G.nodes[e.b]; if(!n||!m)return;
    ctx.beginPath();ctx.moveTo(n.x,n.y);ctx.lineTo(m.x,m.y);
    if(e.kind==="pending"){ctx.setLineDash([4,4]);ctx.strokeStyle="rgba(127,212,193,.7)";}
    else{ctx.setLineDash([]);ctx.strokeStyle=e.kind==="auto"?"rgba(154,160,171,.18)":e.kind==="llm"?"rgba(127,212,193,.6)":"rgba(226,176,74,.6)";}
    ctx.lineWidth=(e.kind==="auto"?0.5:1.4)/G.k*Math.min(e.w,3);ctx.stroke();ctx.setLineDash([]);});
  const rad=n=>3+Math.min(n.deg,6);
  const hasSupp=n=>(n.r.supp||[]).length>0||n.r.has_supp===true;
  G.nodes.forEach(n=>{const r=rad(n);
    ctx.beginPath();ctx.arc(n.x,n.y,r,0,7);ctx.fillStyle=n.color||gColor(n.cl);
    ctx.globalAlpha=(G.sel&&G.sel!==n.pk&&G.hover!==n.pk)?0.55:1;ctx.fill();ctx.globalAlpha=1;
    if(hasSupp(n)){ctx.beginPath();ctx.arc(n.x,n.y,r+2.5,0,7);ctx.lineWidth=1.6/G.k;ctx.strokeStyle="#7fd4c1";ctx.stroke();}
    if(n.pk===G.sel||n.pk===G.hover){ctx.beginPath();ctx.arc(n.x,n.y,r+(hasSupp(n)?4.5:1.5),0,7);ctx.lineWidth=2/G.k;ctx.strokeStyle="#e7e4dd";ctx.stroke();}
    if(G.connectFrom===n.pk){ctx.beginPath();ctx.arc(n.x,n.y,r+6,0,7);ctx.lineWidth=2/G.k;ctx.strokeStyle="#7fd4c1";ctx.stroke();}});
  // подписи: непрозрачные, с тёмной обводкой для читаемости; размер на экране не зависит от зума
  const order=G.nodes.slice().sort((a,b)=>{
    const pa=a.pk===G.sel?0:a.pk===G.hover?1:2, pb=b.pk===G.sel?0:b.pk===G.hover?1:2;
    return pa-pb||b.deg-a.deg;});
  ctx.font=`${11/G.k}px system-ui`; ctx.fillStyle="#f0ede6";
  ctx.strokeStyle="rgba(18,21,27,.85)"; ctx.lineWidth=3/G.k; ctx.lineJoin="round";
  const placed=[]; const pad=2/G.k;
  order.forEach(n=>{
    if(n.pk!==G.sel&&n.pk!==G.hover&&G.k<=0.9&&n.deg<5)return;   // в отдалении — только важное
    const text=(n.r.title||"").slice(0,32); if(!text)return;
    const w=ctx.measureText(text).width, h=12/G.k, r=rad(n), gap=8/G.k;
    const hits=(x,y)=>placed.some(p=>x<p.x+p.w+pad&&x+w+pad>p.x&&y<p.y+p.h+pad&&y+h+pad>p.y)
      || (n.pk!==G.sel&&n.pk!==G.hover&&G.nodes.some(m=>{if(m===n)return false;const mr=rad(m)+3;const cx=Math.max(x,Math.min(m.x,x+w));const cy=Math.max(y,Math.min(m.y,y+h));return (m.x-cx)**2+(m.y-cy)**2<mr*mr;}));
    // ищем свободное место вокруг узла: справа, слева, сверху, снизу, затем по диагоналям
    const cands=[[n.x+r+gap,n.y-h/2],[n.x-r-gap-w,n.y-h/2],[n.x-w/2,n.y-r-gap-h],[n.x-w/2,n.y+r+gap],
      [n.x+r*0.7+gap,n.y-r*0.7-gap-h],[n.x-r*0.7-gap-w,n.y-r*0.7-gap-h],
      [n.x+r*0.7+gap,n.y+r*0.7+gap],[n.x-r*0.7-gap-w,n.y+r*0.7+gap]];
    const spot=cands.find(([x,y])=>!hits(x,y));
    if(!spot)return;
    const [x,y]=spot;
    placed.push({x,y,w,h});
    ctx.strokeText(text,x,y+h-3/G.k);
    ctx.fillText(text,x,y+h-3/G.k);});
  if(G.lasso){const L=G.lasso;
    ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.strokeStyle="#e2b04a";ctx.lineWidth=1.5;ctx.setLineDash([6,4]);
    ctx.fillStyle="rgba(226,176,74,.12)";
    const x=Math.min(L.x0,L.x1),y=Math.min(L.y0,L.y1),w=Math.abs(L.x1-L.x0),h=Math.abs(L.y1-L.y0);
    ctx.fillRect(x,y,w,h);ctx.strokeRect(x,y,w,h);ctx.setLineDash([]);ctx.restore();}
}
function gScreenToWorld(sx,sy){const cv=$("#g-canvas");const W=cv.clientWidth,H=cv.clientHeight;
  return {x:(sx-G.tx-W/2)/G.k, y:(sy-G.ty-H/2)/G.k};}
function gHit(sx,sy){const p=gScreenToWorld(sx,sy);let best=null,bd=1e9;
  G.nodes.forEach(n=>{const d=(n.x-p.x)**2+(n.y-p.y)**2;const r=(3+Math.min(n.deg,6))+6/G.k; if(d<r*r&&d<bd){bd=d;best=n;}});
  return best;}
function gFit(){
  const cv=$("#g-canvas");if(!cv||!G.nodes.length)return;
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  G.nodes.forEach(n=>{x0=Math.min(x0,n.x);y0=Math.min(y0,n.y);x1=Math.max(x1,n.x);y1=Math.max(y1,n.y);});
  const pad=36,W=cv.clientWidth,H=cv.clientHeight;
  G.k=Math.min(2.5,Math.max(0.2,Math.min((W-pad*2)/Math.max(x1-x0,1),(H-pad*2)/Math.max(y1-y0,1))));
  G.tx=-(x0+x1)/2*G.k;G.ty=-(y0+y1)/2*G.k;gDraw();
}
function gShowPanel(n){
  G.sel=n?n.pk:null; const p=$("#g-panel");
  gAmbient(n?(n.color||gColor(n.cl)):null);
  if(!n){p.style.display="none";gDraw();return;}
  const r=n.r;
  const supp=r.supp||[];
  const suppHtml=supp.length?`<div class="supps"><div class="sh">📎 Доп. материалы <b>${supp.length}</b></div>
      ${supp.map(s=>`<div class="supp-item"><span class="sn">${esc(s.name||s.file)}</span><span class="sz">${mb(s.size||0)}</span><a href="${fileHref(s.file)}" target="_blank" rel="noopener">открыть</a></div>`).join("")}</div>`
    :(r.has_supp?`<div class="supps"><div class="sh">📎 Доп. материалы есть (не скачаны)</div>
      <div class="supp-tools"><button class="btn small" id="gp-supp-fetch">Докачать</button></div></div>`:"");
  p.innerHTML=`<button class="gp-close" id="gp-close">✕</button>
    <h3>${esc(r.title||"")}</h3>
    <div class="gp-meta">${esc((r.authors||[]).slice(0,3).join(", "))}${r.year?" · "+r.year:""} · ${(r.sources||[]).map(s=>`<span class="src-tag">${esc(s)}</span>`).join("")}${n.topic>=0?` · <span class="src-tag" style="border-color:${n.color||gColor(n.cl)}">${esc(G.topics[n.topic].name)}</span>`:""}</div>
    <div class="gp-abs">${esc(r.abstract||"")}</div>
    ${suppHtml}
    <div class="gp-actions">
      ${r.file?`<a class="btn small primary" href="${fileHref(r.file)}" target="_blank" rel="noopener">PDF</a>`:""}
      <button class="btn small" id="gp-list">В списке</button>
      <button class="btn small" id="gp-connect">Связать</button>
      ${G.topics.length?`<span style="display:flex;gap:6px;flex-wrap:wrap;width:100%;align-items:center">
        <select id="gp-topic" title="Тематическая группа" style="flex:1;min-width:0;padding:5px 8px;font-size:12px">${G.topics.map((t,i)=>`<option value="${i}"${i===(n.topic>=0?n.topic:0)?" selected":""}>${esc(t.name)}</option>`).join("")}</select>
        <button class="btn small" id="gp-topic-add" title="Добавить статью в выбранную тему вручную">＋ в тему</button>
        <button class="btn small ghost" id="gp-topic-del" title="Исключить статью из выбранной темы">✕ из темы</button></span>`:""}
    </div>`;
  p.style.display="flex";
  $("#gp-close").onclick=()=>gShowPanel(null);
  $("#gp-list").onclick=()=>{setLibView("list");};
  $("#gp-connect").onclick=()=>{G.connectMode=true;G.connectFrom=n.pk;$("#g-connect").classList.add("primary");
    $("#g-hint").textContent="Кликните вторую статью, чтобы связать";gDraw();};
  const gts=$("#gp-topic");
  if(gts){
    const apply=async mutate=>{const t=G.topics[+gts.value];if(!t)return;mutate(t);
      await gSaveTopics();const nn=G.nodes.find(x=>x.pk===r.pk);if(nn)gShowPanel(nn);};
    $("#gp-topic-add").onclick=()=>apply(t=>{t.include=[...new Set([...(t.include||[]),r.pk])];t.exclude=(t.exclude||[]).filter(x=>x!==r.pk);});
    $("#gp-topic-del").onclick=()=>apply(t=>{t.exclude=[...new Set([...(t.exclude||[]),r.pk])];t.include=(t.include||[]).filter(x=>x!==r.pk);});
  }
  const sf=$("#gp-supp-fetch");
  if(sf)sf.onclick=async()=>{sf.disabled=true;
    try{const resp=await api("/api/library/supplements/fetch",{method:"POST",body:JSON.stringify({pk:r.pk})});
      r.supp=resp.supp||[]; r.has_supp=resp.has_supp; toast(`Доп. материалы: +${resp.added}`,"ok");
      buildGraph(); gShowPanel(n);}catch(e){toast(e.message,"bad");}finally{sf.disabled=false;}};
  gDraw();
}
function gBind(){
  const cv=$("#g-canvas");
  const pos=e=>{const b=cv.getBoundingClientRect();return {x:e.clientX-b.left,y:e.clientY-b.top};};
  cv.addEventListener("pointerdown",e=>{cv.setPointerCapture(e.pointerId);const p=pos(e);G.pointers.set(e.pointerId,p);
    if(G.pointers.size===2){const [a,b]=[...G.pointers.values()];G.pinch=Math.hypot(a.x-b.x,a.y-b.y);G.drag=null;G.pan=null;G.lasso=null;return;}
    if(G.lassoMode){G.lasso={x0:p.x,y0:p.y,x1:p.x,y1:p.y};cv.classList.add("dragging");gDraw();return;}
    const n=gHit(p.x,p.y);
    if(n){ if(G.connectMode){ if(!G.connectFrom){G.connectFrom=n.pk;} else if(G.connectFrom!==n.pk){ gAddLink(G.connectFrom,n.pk,"manual"); G.connectFrom=null;G.connectMode=false;$("#g-connect").classList.remove("primary"); } gDraw(); return; }
      G.drag={node:n,moved:false}; cv.classList.add("dragging"); }
    else {G.pan={x:p.x,y:p.y,tx:G.tx,ty:G.ty}; cv.classList.add("dragging");}
    gLoop();});
  cv.addEventListener("pointermove",e=>{const p=pos(e);
    if(G.pointers.has(e.pointerId))G.pointers.set(e.pointerId,p);
    if(G.pointers.size===2){const [a,b]=[...G.pointers.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);
      if(G.pinch){const f=d/G.pinch;G.k=Math.min(4,Math.max(0.2,G.k*f));}G.pinch=d;gDraw();return;}
    if(G.lasso){G.lasso.x1=p.x;G.lasso.y1=p.y;gDraw();return;}
    if(G.drag){const w=gScreenToWorld(p.x,p.y);G.drag.node.x=w.x;G.drag.node.y=w.y;G.drag.node.vx=0;G.drag.node.vy=0;G.drag.moved=true;G.alpha=Math.max(G.alpha,0.3);gLoop();}
    else if(G.pan){G.tx=G.pan.tx+(p.x-G.pan.x);G.ty=G.pan.ty+(p.y-G.pan.y);gDraw();}
    else {const n=gHit(p.x,p.y);G.hover=n?n.pk:null;cv.style.cursor=n?"pointer":"grab";gDraw();}});
  const up=e=>{G.pointers.delete(e.pointerId);G.pinch=0;cv.classList.remove("dragging");
    if(G.lasso){const L=G.lasso;G.lasso=null;
      const W=cv.clientWidth,H=cv.clientHeight;
      const x0=Math.min(L.x0,L.x1),x1=Math.max(L.x0,L.x1),y0=Math.min(L.y0,L.y1),y1=Math.max(L.y0,L.y1);
      const pks=G.nodes.filter(n=>{const sx=n.x*G.k+G.tx+W/2,sy=n.y*G.k+G.ty+H/2;return sx>=x0&&sx<=x1&&sy>=y0&&sy<=y1;}).map(n=>n.pk);
      gDraw();
      if(pks.length)window.applyGroupFromPks(pks);else toast("В выделенной области нет статей.","bad");
      return;}
    if(G.drag){ if(!G.drag.moved){gShowPanel(G.drag.node);} G.drag=null; }
    else if(G.pan){G.pan=null;}
    gLoop();};
  cv.addEventListener("pointerup",up); cv.addEventListener("pointercancel",up);
  cv.addEventListener("wheel",e=>{e.preventDefault();const p=pos(e);const f=Math.exp(-e.deltaY*0.0012);
    const nk=Math.min(4,Math.max(0.2,G.k*f));const w=gScreenToWorld(p.x,p.y);
    G.tx=p.x-($("#g-canvas").clientWidth/2)-w.x*nk; G.ty=p.y-($("#g-canvas").clientHeight/2)-w.y*nk; G.k=nk;gDraw();},{passive:false});
  $("#g-connect").onclick=()=>{G.connectMode=!G.connectMode;G.connectFrom=null;
    $("#g-connect").classList.toggle("primary",G.connectMode);
    $("#g-hint").textContent=G.connectMode?"Кликните первую статью, затем вторую":"";gDraw();};
  $("#g-lasso").onclick=()=>{G.lassoMode=!G.lassoMode;G.lasso=null;
    $("#g-lasso").classList.toggle("primary",G.lassoMode);
    $("#g-hint").textContent=G.lassoMode?"Протяните рамку вокруг статей — они станут группой":"";gDraw();};
  $("#g-relayout").onclick=()=>{G.nodes.forEach(n=>{n.x=(Math.random()-0.5)*600;n.y=(Math.random()-0.5)*400;n.vx=0;n.vy=0;});G.alpha=1;G.needFit=true;gLoop();};
  $("#g-suggest").onclick=gSuggest;
  $("#g-topics").onclick=()=>{const box=$("#g-topics-box");
    if(box.style.display==="none"){G.topicEdit=null;gRenderTopics();}
    else box.style.display="none";};
}
async function gAddLink(a,b,kind){
  try{const r=await api("/api/library/graph/link",{method:"POST",body:JSON.stringify({a,b,kind})});
    G.saved=r.links; buildGraph(); toast("Связь добавлена.","ok");}catch(e){toast(e.message,"bad");}
}
async function gSuggest(){
  $("#g-suggest").disabled=true;
  try{
    const r=await api("/api/library/graph/suggest",{method:"POST",body:"{}"});
    G.pending=r.links||[]; G.pendingClusters=r.clusters||{}; buildGraph(); gRenderSuggest();
  }catch(e){toast(e.message,"bad");}
  finally{$("#g-suggest").disabled=false;}
}
function gRenderSuggest(){
  const box=$("#g-suggest-box");
  box.style.display="block";
  const title=pk=>{const n=G.nodes.find(n=>n.pk===pk);return esc(((n&&n.r.title)||pk).slice(0,40));};
  box.innerHTML=`<div class="panel"><h2>Предложения LLM</h2>
    ${G.pending.map((l,i)=>`<div class="sg-row"><span>${title(l.a)} ↔ ${title(l.b)}</span><span class="why">${esc(l.why||"")}</span><button class="btn small" data-sg="${i}">Добавить</button></div>`).join("")||'<div class="hint">Связей не предложено.</div>'}
    <div class="launch"><button class="btn small" id="sg-clusters">Применить группы</button><button class="btn small ghost" id="sg-hide">Скрыть</button></div></div>`;
  box.querySelectorAll("[data-sg]").forEach(b=>b.onclick=async()=>{
    const l=G.pending[+b.dataset.sg]; if(!l)return;
    await gAddLink(l.a,l.b,"llm"); G.pending=G.pending.filter(x=>x!==l); gRenderSuggest();});
  $("#sg-clusters").onclick=()=>{
    let cl=G.pendingClusters||{};
    if(!Object.keys(cl).length){
      // LLM не вернул группы — собираем их из предложенных связей (компоненты связности)
      const par={},find=x=>{par[x]=par[x]??x;while(par[x]!==x){par[x]=par[par[x]];x=par[x];}return x;};
      G.pending.forEach(l=>{const a=find(l.a),b=find(l.b);if(a!==b)par[a]=b;});
      cl={};G.pending.forEach(l=>{cl[l.a]=find(l.a);cl[l.b]=find(l.b);});
    }
    if(!Object.keys(cl).length){toast("Нет групп для применения — сначала предложите связи.","bad");return;}
    G.clusterOverride=cl;buildGraph();
    toast(`Группы применены: ${new Set(Object.values(cl)).size}.`,"ok");};
  $("#sg-hide").onclick=()=>{G.pending=[];box.style.display="none";buildGraph();};
}
/* ---------- тематические группы графа ---------- */
async function gSaveTopics(){
  try{const r=await api("/api/library/graph/topics",{method:"POST",body:JSON.stringify({topics:G.topics})});
    G.topics=r.topics;buildGraph();gRenderTopics();toast("Темы сохранены.","ok");}
  catch(e){toast(e.message,"bad");}
}
function gRenderTopics(){
  const box=$("#g-topics-box");
  box.style.display="block";
  const cnt=t=>G.nodes.filter(n=>topicMatch(n.r,t)).length;
  const e=G.topicEdit;
  const dot=c=>`<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${c};margin-right:7px;flex:none"></span>`;
  box.innerHTML=`<div class="panel"><h2>Тематические группы</h2>
    <p class="hint" style="margin:0 0 10px">Группа = название + слова/фразы (по одной на строку): статья попадает в группу, если найдено любое из них; строка «-слово» запрещает попадание. Ищется в названии, аннотации, ключевых словах и тегах. Статьи группы красятся в её цвет и стягиваются вместе; первая подошедшая группа — главная. Вручную добавить/исключить статью можно в её панели (кнопки «＋ в тему» / «✕ из темы»). Группы хранятся у вас на сервере.</p>
    ${G.topics.map((t,i)=>`<div class="sg-row"><span>${dot(t.color||G_PALETTE[i%G_PALETTE.length])}${esc(t.name)} <span class="hint">· статей: ${cnt(t)}</span></span>
      <span class="why">${esc((t.terms||[]).join(", "))||"только ручные статьи"}</span>
      <button class="btn small" data-te="${i}">Изменить</button><button class="btn small" data-tg="${i}">В группу статей</button><button class="btn small danger" data-td="${i}">Удалить</button></div>`).join("")||'<div class="hint">Групп пока нет — создайте первую или предложите через LLM.</div>'}
    ${e?`<div class="probe-out" style="margin-top:12px">
      <div class="grid g2">
        <label class="field"><span class="fname">Название группы</span><input type="text" id="gt-name" maxlength="60" value="${esc(e.name||"")}" placeholder="например: графовые нейросети"></label>
        <label class="field"><span class="fname">Цвет группы</span><input type="color" id="gt-color" value="${e.color||"#e2b04a"}" style="height:38px;padding:3px"></label>
      </div>
      <label class="field" style="margin-top:10px"><span class="fname">Слова и фразы — по одной на строку («-слово» — исключить)</span>
        <textarea id="gt-terms" rows="3" placeholder="graph neural&#10;gnn&#10;-review">${esc((e.terms||[]).join("\n"))}</textarea></label>
      <div class="launch"><button class="btn small primary" id="gt-save">Сохранить группу</button><button class="btn small ghost" id="gt-cancel">Отмена</button></div>
    </div>`:`<div class="launch" style="margin-top:12px"><button class="btn small primary" id="gt-add">＋ Новая группа</button>
      <button class="btn small" id="gt-suggest" style="display:${(S&&S.llm&&S.llm.provider!=="none")?"":"none"}">Предложить темы (LLM)</button></div>`}
    ${G.topicDrafts.length?`<div class="probe-out" style="margin-top:12px"><b>Предложения LLM</b> — проверьте и добавьте нужные:
      ${G.topicDrafts.map((t,i)=>`<div class="sg-row"><span>${esc(t.name)} <span class="hint">· статей: ${(t.include||[]).length}</span></span><span class="why">${esc((t.terms||[]).join(", "))}</span><button class="btn small" data-ta="${i}">Добавить</button></div>`).join("")}
      <div class="launch"><button class="btn small primary" id="gt-all">Добавить все</button><button class="btn small ghost" id="gt-dhide">Скрыть</button></div></div>`:""}
  </div>`;
  box.querySelectorAll("[data-te]").forEach(b=>b.onclick=()=>{G.topicEdit=JSON.parse(JSON.stringify(G.topics[+b.dataset.te]));gRenderTopics();});
  box.querySelectorAll("[data-tg]").forEach(b=>b.onclick=()=>{window.groupFromTopic(G.topics[+b.dataset.tg]);});
  box.querySelectorAll("[data-td]").forEach(b=>b.onclick=async()=>{
    const t=G.topics[+b.dataset.td];if(!t)return;
    if(!await confirmBox("Удалить группу?",`Группа «${t.name}» будет удалена. Статьи и связи не затрагиваются.`))return;
    G.topics.splice(+b.dataset.td,1);G.topicEdit=null;gSaveTopics();});
  const add=$("#gt-add");if(add)add.onclick=()=>{G.topicEdit={id:"t"+Date.now().toString(36),name:"",color:"#e2b04a",terms:[],include:[],exclude:[]};gRenderTopics();};
  const sv=$("#gt-save");if(sv)sv.onclick=()=>{
    const name=$("#gt-name").value.trim();
    if(!name){toast("Введите название группы.","bad");return;}
    const t=G.topicEdit;
    t.name=name;t.color=$("#gt-color").value;
    t.terms=$("#gt-terms").value.split("\n").map(s=>s.trim()).filter(Boolean);
    const i=G.topics.findIndex(x=>x.id===t.id);
    if(i>=0)G.topics[i]=t;else G.topics.push(t);
    G.topicEdit=null;gSaveTopics();};
  const cn=$("#gt-cancel");if(cn)cn.onclick=()=>{G.topicEdit=null;gRenderTopics();};
  const sg=$("#gt-suggest");if(sg)sg.onclick=async()=>{sg.disabled=true;
    try{const r=await api("/api/library/graph/topics/suggest",{method:"POST",body:"{}"});
      G.topicDrafts=r.topics||[];gRenderTopics();
      if(!G.topicDrafts.length)toast("LLM не предложил тем.","bad");}
    catch(e){toast(e.message,"bad");}finally{sg.disabled=false;}};
  const take=i=>{const d=G.topicDrafts[i];if(!d)return;
    G.topics.push({id:"t"+Date.now().toString(36)+i,name:d.name,color:G_PALETTE[G.topics.length%G_PALETTE.length],
      terms:d.terms||[],include:d.include||[],exclude:[]});
    G.topicDrafts.splice(i,1);};
  box.querySelectorAll("[data-ta]").forEach(b=>b.onclick=()=>{take(+b.dataset.ta);gSaveTopics();});
  const all=$("#gt-all");if(all)all.onclick=()=>{
    G.topicDrafts.forEach((d,i)=>G.topics.push({id:"t"+Date.now().toString(36)+i,name:d.name,
      color:G_PALETTE[(G.topics.length+i)%G_PALETTE.length],terms:d.terms||[],include:d.include||[],exclude:[]}));
    G.topicDrafts=[];gSaveTopics();};
  const dh=$("#gt-dhide");if(dh)dh.onclick=()=>{G.topicDrafts=[];gRenderTopics();};
}
function setLibView(v){
  libView=v;
  $("#lib-view-seg").classList.toggle("right",v==="graph");
  $$("#lib-view-seg button").forEach(b=>b.classList.toggle("active",b.dataset.libview===v));
  if(v==="graph"){G.clusterOverride=null;G.pending=[];G.sel=null;}
  loadLibrary();
}
let gBound=false;
function gBindOnce(){ if(!gBound){gBind();gBound=true;} }
$$("#lib-view-seg button").forEach(b=>b.onclick=()=>setLibView(b.dataset.libview));
