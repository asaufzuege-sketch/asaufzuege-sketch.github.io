/* SmartHockey language handling.
   - Language = ?lang=xx, else the visitor's saved choice, else the browser language, else English.
   - Pages with <html data-i18n-page> carry their own translations (lang.js) and switch instantly.
   - Older pages are translated by Google Translate through the googtrans cookie. */
(function () {
  var SUP = ['de', 'en', 'ru', 'sv', 'fi', 'fr', 'es'];
  var NAMES = { de: 'Deutsch', en: 'English', ru: 'Русский', sv: 'Svenska', fi: 'Suomi', fr: 'Français', es: 'Español' };
  var FLAGS = { de: '🇩🇪', en: '🇬🇧', ru: '🇷🇺', sv: '🇸🇪', fi: '🇫🇮', fr: '🇫🇷', es: '🇪🇸' };
  function ok(l) { return l && SUP.indexOf(l) >= 0; }
  function detect() {
    var q = (location.search.match(/[?&]lang=([a-z]{2})/) || [])[1];
    if (ok(q)) { try { localStorage.setItem('sh-lang', q); } catch (e) {} return q; }
    try { var s = localStorage.getItem('sh-lang'); if (ok(s)) return s; } catch (e) {}
    var L = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || navigator.userLanguage || 'en'];
    for (var i = 0; i < L.length; i++) { var c = String(L[i]).slice(0, 2).toLowerCase(); if (ok(c)) return c; }
    return 'en';
  }
  var lang = detect();
  var root = document.documentElement;
  var native = root.hasAttribute('data-i18n-page');
  window.SH_LANG = lang;

  function setGT(l) {
    var v = l === 'de' ? '' : '/de/' + l;
    var exp = l === 'de' ? ';expires=Thu, 01 Jan 1970 00:00:00 GMT' : '';
    document.cookie = 'googtrans=' + v + ';path=/' + exp;
    var h = location.hostname.replace(/^www\./, '');
    if (h.indexOf('.') > 0) document.cookie = 'googtrans=' + v + ';path=/;domain=.' + h + exp;
  }
  // older pages: Google Translate reads this cookie when it starts
  setGT(native ? 'de' : lang);

  function t(k) {
    var S = window.SH_STRINGS || {};
    if (S[lang] && S[lang][k] != null) return S[lang][k];
    return S.de && S.de[k] != null ? S.de[k] : null;
  }
  window.SH_t = t;

  function apply() {
    // older pages: Google translates the content, header/footer/cookie notice use our own texts
    var scope = native ? '' : 'header [data-i18n], footer [data-i18n], #cookie-banner [data-i18n], .i18n-own [data-i18n], ';
    if (!native) {
      var shells = document.querySelectorAll('header, footer, #cookie-banner, .i18n-own');
      for (var s = 0; s < shells.length; s++) { shells[s].setAttribute('translate', 'no'); shells[s].classList.add('notranslate'); }
      var only = document.querySelectorAll(scope.slice(0, -2));
      for (var o = 0; o < only.length; o++) { var ov = t(only[o].getAttribute('data-i18n')); if (ov != null) only[o].innerHTML = ov; }
      var oa = document.querySelectorAll('header [data-i18n-attr]');
      for (var q = 0; q < oa.length; q++) { var pp = oa[q].getAttribute('data-i18n-attr').split(';'); for (var r = 0; r < pp.length; r++) { var kv2 = pp[r].split(':'); var w2 = t(kv2[1]); if (w2 != null) oa[q].setAttribute(kv2[0], w2); } }
      return;
    }
    root.lang = lang;
    var els = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < els.length; i++) { var v = t(els[i].getAttribute('data-i18n')); if (v != null) els[i].innerHTML = v; }
    var at = document.querySelectorAll('[data-i18n-attr]');
    for (var j = 0; j < at.length; j++) {
      var parts = at[j].getAttribute('data-i18n-attr').split(';');
      for (var p = 0; p < parts.length; p++) { var kv = parts[p].split(':'); var w = t(kv[1]); if (w != null) at[j].setAttribute(kv[0], w); }
    }
    var tk = root.getAttribute('data-title-key'); if (tk && t(tk)) document.title = t(tk);
    var hide = document.querySelectorAll('[data-hide-if-empty]');
    for (var h = 0; h < hide.length; h++) hide[h].style.display = hide[h].textContent.trim() ? '' : 'none';
  }
  function menu() {
    var d = document.getElementById('lang-dropdown'); if (!d) return;
    d.innerHTML = '';
    SUP.forEach(function (l) {
      var a = document.createElement('a'); a.href = '#'; a.textContent = FLAGS[l] + ' ' + NAMES[l];
      if (l === lang) a.className = 'active-lang';
      a.setAttribute('lang', l);
      a.onclick = function (e) { e.preventDefault(); d.classList.remove('open'); window.SH_setLang(l); };
      d.appendChild(a);
    });
    var c = document.getElementById('lang-code'); if (c) c.textContent = lang.toUpperCase();
  }
  window.SH_setLang = function (l) {
    if (!ok(l)) return;
    try { localStorage.setItem('sh-lang', l); } catch (e) {}
    if (native) { lang = l; window.SH_LANG = l; apply(); menu(); }
    else { setGT(l); location.reload(); }
  };
  window.SH_applyLang = function () { apply(); menu(); };
  document.addEventListener('DOMContentLoaded', window.SH_applyLang);
})();
