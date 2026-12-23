/* litagent web — аккаунты, админ, старт приложения.
   Часть общего фронта: глобальные функции/переменные других файлов static/js доступны
   (порядок подключения задан в index.html). Правится руками, без сборщиков. */
/* ---------- аккаунты: вход, регистрация, квота, админ ---------- */
function fmtBytes(n){
  n=Number(n)||0;
  if(n>=1073741824)return (n/1073741824).toFixed(2)+" ГБ";
  if(n>=1048576)return (n/1048576).toFixed(1)+" МБ";
  if(n>=1024)return (n/1024).toFixed(0)+" КБ";
  return n+" Б";
}
function quotaHTML(used,quota){
  if(quota==null)return '<div class="quota-num">Хранилище без лимита · занято '+fmtBytes(used)+'</div>';
  const pct=quota>0?Math.min(100,used/quota*100):0;
  const warn=pct>=90?" warn":"";
  return '<div class="quota-bar"><div class="quota-fill'+warn+'" style="width:'+pct.toFixed(1)+'%"></div></div>'+
    '<div class="quota-num">Занято '+fmtBytes(used)+' из '+fmtBytes(quota)+' · '+pct.toFixed(0)+'%</div>';
}
function quotaMini(used,quota){
  if(quota==null)return "Хранилище: "+fmtBytes(used)+" · без лимита";
  const pct=quota>0?Math.min(100,used/quota*100):0;
  return "Хранилище: "+fmtBytes(used)+" / "+fmtBytes(quota)+" ("+pct.toFixed(0)+"%)";
}
async function loadMe(){
  const d=await api("/api/auth/me");
  ACCOUNTS=!!d.accounts; ME=d.user||null;
  return d;
}
function renderUserArea(){
  const ua=$("#user-area"), pub=$("#btn-show-login");
  const adminNav=$("[data-admin-nav]"), acctNav=$("[data-acct-nav]");
  if(PUBLIC_ONLY){
    ua.style.display="none"; pub.style.display="";
    adminNav.style.display="none"; acctNav.style.display="none";
    $$("#nav button[data-page]").forEach(b=>b.style.display=b.dataset.page==="modules"?"":"none");
    return;
  }
  pub.style.display="none";
  $$("#nav button[data-page]").forEach(b=>b.style.display="");
  if(!ACCOUNTS||!ME){ ua.style.display="none"; adminNav.style.display="none"; acctNav.style.display="none"; return; }
  ua.style.display="";
  $("#user-email").textContent=ME.name?ME.name+" · "+ME.email:ME.email;
  $("#quota-mini").textContent=quotaMini(ME.used_bytes,ME.quota_bytes);
  acctNav.style.display="";
  adminNav.style.display=ME.role==="admin"?"":"none";
}
function showAuthGate(){ $("#auth-gate").style.display="flex"; $("#app").style.display="none"; }
function hideAuthGate(){ $("#auth-gate").style.display="none"; $("#app").style.display=""; }
let authMode="login";
function setAuthMode(m){
  authMode=m;
  $$(".auth-tabs button").forEach(b=>b.classList.toggle("active",b.dataset.authtab===m));
  $("[data-authreg]").style.display=m==="register"?"":"none";
  $("#auth-submit").textContent=m==="register"?"Создать аккаунт":"Войти";
  $("#auth-err").style.display="none";
}
$$(".auth-tabs button").forEach(b=>b.onclick=()=>setAuthMode(b.dataset.authtab));
$("#auth-form").addEventListener("submit",async e=>{
  e.preventDefault();
  const f=e.target;
  const body={email:f.email.value.trim(),password:f.password.value};
  if(authMode==="register")body.name=f.name.value.trim();
  $("#auth-submit").disabled=true;
  try{
    const r=await api("/api/auth/"+(authMode==="register"?"register":"login"),{method:"POST",body:JSON.stringify(body)});
    ME=r.user; ACCOUNTS=true; PUBLIC_ONLY=false;
    hideAuthGate();
    await bootApp();
  }catch(err){
    $("#auth-err").textContent=err.message; $("#auth-err").style.display="block";
  }finally{ $("#auth-submit").disabled=false; }
});
$("#auth-public-modules").onclick=e=>{
  e.preventDefault();
  PUBLIC_ONLY=true; ME=null;
  hideAuthGate(); renderUserArea();
  showPage("modules");
};
$("#btn-show-login").onclick=()=>{ PUBLIC_ONLY=false; renderUserArea(); showAuthGate(); };
$("#btn-logout").onclick=async()=>{
  try{ await api("/api/auth/logout",{method:"POST",body:"{}"}); }catch(e){}
  ME=null; PUBLIC_ONLY=false;
  if(ACCOUNTS){ showAuthGate(); setAuthMode("login"); }
};
$("#chip-user").onclick=()=>showPage("account");

async function loadAccount(){
  if(!ME){ showAuthGate(); return; }
  $("#acct-email").textContent=ME.email;
  $("#acct-role").textContent=ME.role==="admin"?"Администратор":"Пользователь";
  $("#acct-quota").innerHTML=quotaHTML(ME.used_bytes,ME.quota_bytes);
}
$("#pw-form").addEventListener("submit",async e=>{
  e.preventDefault();
  const f=e.target, err=$("#pw-err");
  err.style.display="none";
  if(f.new.value!==f.new2.value){ err.textContent="Новые пароли не совпадают."; err.style.display="block"; return; }
  try{
    await api("/api/auth/password",{method:"POST",body:JSON.stringify({old:f.old.value,new:f.new.value})});
    toast("Пароль изменён.","ok"); f.reset();
    await loadMe(); renderUserArea();
  }catch(e2){ err.textContent=e2.message; err.style.display="block"; }
});

async function loadAdmin(){
  if(!ME||ME.role!=="admin"){ toast("Только для администратора.","bad"); showPage("search"); return; }
  const d=await api("/api/admin/users");
  $("#admin-count").textContent="· "+d.users.length;
  $("#admin-users").innerHTML=d.users.map(u=>{
    const quota=u.quota_bytes==null?"без лимита":fmtBytes(u.quota_bytes);
    return '<div class="admin-row" data-uid="'+esc(u.id)+'">'+
      '<div class="admin-id"><div class="ae">'+esc(u.email)+(u.name?' <span class="hint">'+esc(u.name)+'</span>':'')+'</div>'+
      '<div class="am">'+(u.role==="admin"?'<span class="badge-role">админ</span> ':'')+
      (u.blocked?'<span class="badge-blocked">заблокирован</span> ':'')+
      'занято '+fmtBytes(u.used_bytes)+' · квота '+quota+'</div></div>'+
      '<label class="hint" style="display:flex;align-items:center;gap:6px">квота, МБ '+
      '<input type="number" min="0" step="1" data-quota value="'+(u.quota_mb||0)+'" '+(u.role==="admin"?'disabled':'')+'></label>'+
      '<button class="btn small" data-save-quota '+(u.role==="admin"?'disabled':'')+'>Сохранить</button>'+
      '<button class="btn small" data-block>'+(u.blocked?"Разблокировать":"Блокировать")+'</button>'+
      '<button class="btn small" data-reset>Сбросить пароль</button>'+
      '<button class="btn small danger" data-del '+(u.role==="admin"?'disabled':'')+'>Удалить</button>'+
      '</div>';
  }).join("")||'<div class="empty">Пользователей нет.</div>';
  $$("#admin-users .admin-row").forEach(row=>{
    const uid=row.dataset.uid;
    const q=row.querySelector("[data-quota]");
    row.querySelector("[data-save-quota]").onclick=async()=>{
      try{ await api("/api/admin/users/"+uid+"/quota",{method:"POST",body:JSON.stringify({quota_mb:Number(q.value)||0})});
        toast("Квота обновлена.","ok"); await loadAdmin(); await loadMe(); renderUserArea();
      }catch(e){ toast(e.message,"bad"); }
    };
    row.querySelector("[data-block]").onclick=async()=>{
      const blocked=row.querySelector("[data-block]").textContent==="Блокировать";
      try{ await api("/api/admin/users/"+uid+"/block",{method:"POST",body:JSON.stringify({blocked})});
        toast(blocked?"Пользователь заблокирован.":"Пользователь разблокирован.","ok"); await loadAdmin();
      }catch(e){ toast(e.message,"bad"); }
    };
    row.querySelector("[data-reset]").onclick=async()=>{
      if(!await confirmBox("Сбросить пароль?","Будет сгенерирован временный пароль — передайте его пользователю."))return;
      try{ const r=await api("/api/admin/users/"+uid+"/reset_password",{method:"POST",body:"{}"});
        await confirmBox("Временный пароль",r.password); await loadAdmin();
      }catch(e){ toast(e.message,"bad"); }
    };
    row.querySelector("[data-del]").onclick=async()=>{
      if(!await confirmBox("Удалить аккаунт?","Аккаунт и все его статьи будут удалены безвозвратно."))return;
      try{ await api("/api/admin/users/"+uid,{method:"DELETE"}); toast("Аккаунт удалён.","ok"); await loadAdmin(); }
      catch(e){ toast(e.message,"bad"); }
    };
  });
}

/* ---------- старт ---------- */
async function bootApp(){
  await refreshState();
  const cfg=await api("/api/config");CFG=cfg;
  renderUserArea();
  applyDefaultViews();
  routeHash();
  if(S.job&&S.job.state==="running")attachJob(S.job.id);
}
(async function init(){
  try{
    const me=await loadMe();
    if(ACCOUNTS&&!ME){ showAuthGate(); setAuthMode("login"); return; }
    await bootApp();
  }catch(e){
    document.body.insertAdjacentHTML("beforeend",'<div class="warn-banner" style="margin:20px">Сервер не отвечает: '+esc(e.message)+"</div>");
  }
})();
