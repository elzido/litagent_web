/* litagent: результаты модулей (CSV/Markdown/копирование) скачиваются на языке интерфейса.
   Инжектится сервером в страницы модулей при lang=en после lang.js.
   Перехватывает конструктор Blob(text/*) и clipboard.writeText: текст переводится словарём. */
(function () {
  'use strict';
  if (typeof window.LITAGENT_LOOKUP !== 'function') return;
  if ((window.langQs ? window.langQs() : '?lang=ru').indexOf('en') < 0) return;
  var tr = window.LITAGENT_LOOKUP;
  function trText(t) {
    return String(t).split('\n').map(function (ln) {
      var r = tr(ln);
      return r == null ? ln : r;
    }).join('\n');
  }
  var OrigBlob = window.Blob;
  window.Blob = function (parts, opts) {
    if (opts && /^text\//.test(opts.type || '') && Array.isArray(parts)) {
      parts = parts.map(function (p) { return typeof p === 'string' ? trText(p) : p; });
    }
    return new OrigBlob(parts, opts);
  };
  window.Blob.prototype = OrigBlob.prototype;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    var origWrite = navigator.clipboard.writeText.bind(navigator.clipboard);
    navigator.clipboard.writeText = function (t) { return origWrite(trText(t)); };
  }
})();
