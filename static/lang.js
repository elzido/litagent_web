/* litagent: переключение языка интерфейса RU ⇄ EN.
   Загружается после lang-dict.js. Переводит видимый текст и атрибуты placeholder/title;
   динамический контент отслеживается MutationObserver. Кнопка — в правом верхнем углу. */
(function () {
'use strict';
var KEY = 'litagent_lang';
var SEP = ' \u2194 ';            /* « ↔ » */
var CYR = /[А-Яа-яЁё]/;

var EXACT = {}, WILD = [], FRAGS = [];   /* ru -> en; [regex, ru, en]; [ruRe, ru, en] для фраз */
(function build() {
  var raw = (window.LITAGENT_DICT || '').split('\n');
  for (var i = 0; i < raw.length; i++) {
    var line = raw[i], at = line.indexOf(SEP);
    if (at <= 0) continue;
    var ru = line.slice(0, at).trim(), en = line.slice(at + SEP.length).trim();
    if (!ru || !en) continue;
    ru = ru.replace(/\u27F7/g, '\u2194');      /* «⟷» — экранированная стрелка внутри ключа */
    var isWord = function (ch) { return /[0-9A-Za-zА-Яа-яЁё]/.test(ch || ''); };
    var escRe = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
    var WRE = '[0-9A-Za-z\u0410-\u044f\u0451]';   /* класс «буква/цифра» для границ */
    /* Токены ключа: "{}" — любой фрагмент, "{n}" — только число (иначе «с»-секунды
       режут слова: «Всё считается» -> «Всё sчитается»). */
    var hasPh = /{}|\{n\}/.test(ru);
    var longestLit = (function () {              /* быстрый зонд: самый длинный буквальный кусок ключа */
      var best = '';
      ru.split(/\{\}|\{n\}/).forEach(function (p) { p = p.trim(); if (p.length > best.length) best = p; });
      return best.length >= 3 ? best : '';
    })();
    if (hasPh) {
      var toks = ru.split(/(\{\}|\{n\})/);
      var rxsrc = '', g = 0, gmap = [];
      for (var w = 0; w < toks.length; w++) {
        if (toks[w] === '{}' || toks[w] === '{n}') {
          /* хвостовой шаблон — до конца строки, иначе (.+?) съест 1 символ и оставит хвост RU */
          var tail = w === toks.length - 1;
          rxsrc += tail ? '([^\\n]+)' : (toks[w] === '{}' ? '(.+?)' : '([0-9]+(?:[.,][0-9]+)?)');
          gmap.push(++g);
        }
        else rxsrc += escRe(toks[w]);
      }
      WILD.push([new RegExp('^' + rxsrc + '$'), en, ru.length, longestLit]);
      /* чип для вставки внутрь больших строк: границы слов у буквенных концов сегментов */
      var chipsrc = '';
      for (var w = 0; w < toks.length; w++) {
        if (toks[w] === '{}' || toks[w] === '{n}') {
          var tailc = w === toks.length - 1;
          chipsrc += tailc ? '([^\\n]+)' : (toks[w] === '{}' ? '(.+?)' : '([0-9]+(?:[.,][0-9]+)?)');
          continue;
        }
        var seg = toks[w];
        if (!seg) continue;
        if (w === 0 && isWord(seg.charAt(0))) chipsrc += '(?<!' + WRE + ')';                    /* границы только на внешних концах ключа, иначе «Образец{n» не склеить */
        chipsrc += escRe(seg);
        if (w === toks.length - 1 && isWord(seg.charAt(seg.length - 1))) chipsrc += '(?!' + WRE + ')';
      }
      var ep = en.split(/(\{\}|\{n\})/);
      var rep = '', gi = 0;
      for (var q = 0; q < ep.length; q++) {
        if (ep[q] === '{}' || ep[q] === '{n}') rep += '$' + (++gi);
        else rep += ep[q].replace(/\$/g, '$$$$');
      }
      FRAGS.push([new RegExp(chipsrc, 'g'), rep, ru.length, longestLit]);
    } else {
      EXACT[ru] = en;
      /* чипы: не резать слова изнутри; однословники добавляем в чипы только если они длинные/термины —
         иначе короткое слово («ошибка», «риск», «итог») подставится внутрь непереведённого предложения и даст смесь RU/EN */
      if (ru.indexOf(' ') >= 0 || ru.length >= 12) {
        var body = escRe(ru);
        var lft = isWord(ru.charAt(0)) ? '(?<!' + WRE + ')' : '';
        var rgt = isWord(ru.charAt(ru.length - 1)) ? '(?!' + WRE + ')' : '';
        FRAGS.push([new RegExp(lft + body + rgt, 'g'), en, ru.length, longestLit || ru]);
      }
    }
  }
  WILD.sort(function (a, b) { return b[2] - a[2]; });
  FRAGS.sort(function (a, b) { return b[2] - a[2]; });   /* длинные фразы раньше коротких */
  for (var z = 0; z < FRAGS.length; z++) FRAGS[z].push(FRAGS[z][3] ? FRAGS[z][3].charAt(0) : '');   /* [4] — первый символ зонда */
})();

function lang() {
  /* язык версии сайта: префикс /ru → ru; чистая ссылка (без префикса) → en; ?lang= для iframe модулей */
  var p = location.pathname;
  if (/^\/ru(\/|$)/.test(p)) return 'ru';
  var m = /[?&]lang=(ru|en)/.exec(location.search);
  if (m) return m[1];
  return 'en';
}
window.langQs = function () { return '?lang=' + (lang() === 'en' ? 'en' : 'ru'); };

function chipFragments(text) {
  var out = text, guard = 0;
  while (CYR.test(out) && guard++ < 14) {
    var before = out;
    var have = {};                               /* алфавит строки: O(1)-отсев чипов до indexOf/regex */
    for (var c = 0; c < out.length; c++) have[out.charAt(c)] = 1;
    for (var i = 0; i < FRAGS.length; i++) {
      var f = FRAGS[i];
      if (f[3] && (!have[f[4]] || out.indexOf(f[3]) < 0)) continue;   /* зонд: без буквального куска чип не матчит */
      f[0].lastIndex = 0;                        /* глобальный regex: test() двигает lastIndex — сбрасываем */
      if (f[0].test(out)) {
        f[0].lastIndex = 0;
        if (f[1].indexOf('$') >= 0) out = out.replace(f[0], f[1]);          /* групповая подстановка {}-шаблона */
        else out = out.replace(f[0], function () { return f[1]; });         /* $ в тексте не трактуем */
      }
      f[0].lastIndex = 0;
    }
    if (out === before) break;
  }
  return out;
}
function lookup(text) {
  var t = text.trim();
  if (!CYR.test(t)) return null;
  t = t.replace(/\s+/g, ' ');
  if (EXACT[t]) return chipFragments(text.replace(text.trim(), function () { return EXACT[t]; }));
  for (var i = 0; i < WILD.length; i++) {
    if (WILD[i][3] && t.indexOf(WILD[i][3]) < 0) continue;
    var m = WILD[i][0].exec(t);
    if (m) {
      var out = WILD[i][1], parts = out.split(/\{\}|\{n\}/);
      var res = '';
      for (var k = 0; k < parts.length; k++) res += parts[k] + (m[k + 1] || '');
      return chipFragments(text.indexOf(t) >= 0 ? text.replace(t, function () { return res; }) : res);
    }
  }
  var chipped = chipFragments(t);                          /* остаток: пофразовая замена */
  if (chipped !== t) return text.indexOf(t) >= 0 ? text.replace(t, function () { return chipped; }) : chipped;   /* 
 в тексте: нормализованный t туда не вставляется — берём chipped как есть */
  return null;
}

var MUT = false;                 /* игнорируем собственные изменения DOM */
var touched = [];                /* [[node, оригинал]] для возврата на RU */

function trNode(n) {
  if (lang() !== 'en') return;
  var v = n.nodeValue;
  if (!v || !CYR.test(v)) return;
  var r = lookup(v);
  if (r !== null && r !== v) { touched.push([n, v]); MUT = true; n.nodeValue = r; MUT = false; }
}
function trAttr(el) {
  if (lang() !== 'en') return;
  var attrs = ['placeholder', 'title', 'aria-label'];
  for (var i = 0; i < attrs.length; i++) {
    var a = attrs[i], v = el.getAttribute && el.getAttribute(a);
    if (v && CYR.test(v)) {
      var r = lookup(v);
      if (r !== null) { touched.push([el, a, v]); MUT = true; el.setAttribute(a, r); MUT = false; }
    }
  }
}
function walk(root) {
  if (!root) return;
  if (root.nodeType === 3) { trNode(root); return; }
  if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
  if (root.nodeType === 1) trAttr(root);
  var w = (root.ownerDocument || document).createTreeWalker(root, 5 /* element|text */, null);
  var n;
  while ((n = w.nextNode())) {
    if (n.nodeType === 3) {
      var p = n.parentElement;
      if (!p || p.tagName === 'SCRIPT' || p.tagName === 'STYLE') continue;
      trNode(n);
    } else trAttr(n);
  }
}
function restore() {
  for (var i = 0; i < touched.length; i++) {
    var t = touched[i];
    try {
      if (t[0].nodeType === 3) { MUT = true; t[0].nodeValue = t[1]; MUT = false; }
      else if (t[0].setAttribute) { MUT = true; t[0].setAttribute(t[1], t[2]); MUT = false; }
    } catch (e) { }
  }
  touched = [];
}
function applyAll() {
  if (lang() === 'en') walk(document);
}

var obs = new MutationObserver(function (recs) {
  if (MUT || lang() !== 'en') return;
  for (var i = 0; i < recs.length; i++) {
    var r = recs[i];
    if (r.type === 'childList') for (var j = 0; j < r.addedNodes.length; j++) walk(r.addedNodes[j]);
    else if (r.type === 'characterData') trNode(r.target);
  }
});

function setLang(v) {
  try { localStorage.setItem(KEY, v); } catch (e) { }
  /* черновик сообщения не теряем при переходе между языковыми версиями */
  try {
    var inp = document.getElementById('chat-input');
    if (inp && inp.value) sessionStorage.setItem('litagent_draft', inp.value);
  } catch (e) { }
  var p = location.pathname;
  var base = p.startsWith('/ru') ? (p.slice(3) || '/') : p;
  var target = v === 'ru' ? (base === '/' ? '/ru' : '/ru' + base) : (base === '/' ? '/' : base);
  if (location.pathname !== target) {
    location.href = target;      // отдельная языковая версия: перезагрузка с сохранением страницы
    return;
  }
  restore();
  document.documentElement.lang = v;
  if (v === 'en') applyAll();
  updateBtn();
}
function updateBtn() {
  var b = document.getElementById('litagent-langbtn');
  if (b) b.textContent = lang() === 'en' ? 'EN' : 'RU';   /* кнопка показывает текущий язык */
}
function injectBtn() {
  if (window.top !== window.self) return;      /* внутри iframe кнопка не нужна */
  var b = document.createElement('button');
  b.id = 'litagent-langbtn';
  b.textContent = lang() === 'en' ? 'EN' : 'RU';
  b.title = 'Переключить язык интерфейса / Switch interface language';
  b.style.cssText = 'position:fixed;top:16px;right:12px;z-index:99999;font:12.5px/1 "Segoe UI",sans-serif;' +
    'padding:7px 12px;border-radius:16px;cursor:pointer;background:#202733;color:#dce3ec;border:1px solid #384254';
  b.onmouseenter = function () { b.style.borderColor = '#e0a437'; };
  b.onmouseleave = function () { b.style.borderColor = '#384254'; };
  b.onclick = function () { setLang(lang() === 'en' ? 'ru' : 'en'); };
  document.body.appendChild(b);
}

window.addEventListener('storage', function (e) {          /* переключение в другой вкладке/окне */
  if (e.key === KEY) { restore(); if (e.newValue === 'en') applyAll(); updateBtn(); }
});
window.LITAGENT_RELANG = setLang;
window.LITAGENT_LOOKUP = lookup;
window.LITAGENT_LANG = lang;
/* нативные alert/confirm модулей: на EN показываем перевод (иначе всплывает русский) */
(function () {
  var _alert = window.alert, _confirm = window.confirm;
  function tr(m) { if (lang() !== 'en' || !m) return m; var r = lookup(String(m)); return r == null ? String(m) : r; }
  window.alert = function (m) { return _alert.call(window, tr(m)); };
  window.confirm = function (m) { return _confirm.call(window, tr(m)); };
})();

function init() {
  document.documentElement.lang = lang();
  injectBtn();
  applyAll();
  fixTopLinks();
  restoreDraft();
  obs.observe(document, { childList: true, characterData: true, subtree: true });
}
/* внутри iframe модуля: ссылки на страницы ведут на языковую версию родителя (реальные пути, без #) */
function fixTopLinks() {
  if (window.top === window.self) return;
  var pref = '';
  try { pref = window.top.location.pathname.startsWith('/ru') ? '/ru' : ''; } catch (e) { return; }
  var as = document.querySelectorAll('a[href^="/#"]');
  for (var i = 0; i < as.length; i++) {
    var page = as[i].getAttribute('href').replace(/^\/#/, '').split('/')[0] || '';
    as[i].setAttribute('href', pref + '/' + page);
  }
}
function restoreDraft() {
  try {
    var d = sessionStorage.getItem('litagent_draft');
    var inp = document.getElementById('chat-input');
    if (d && inp && !inp.value) { inp.value = d; sessionStorage.removeItem('litagent_draft'); }
  } catch (e) { }
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
})();
