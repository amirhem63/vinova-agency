/* Vinova language switch (English / فارسی).
   The site is a Framer export: Framer re-renders the page after load, so
   translations are applied to the rendered DOM and re-applied whenever
   Framer updates it. The chosen language is remembered in localStorage;
   ?lang=fa or ?lang=en in the URL also sets it. */
(function () {
  'use strict';

  var KEY = 'vinova-lang';
  var params = new URLSearchParams(location.search);
  var fromUrl = params.get('lang');
  var stored = null;
  try { stored = localStorage.getItem(KEY); } catch (e) {}
  var lang = fromUrl === 'fa' || fromUrl === 'en' ? fromUrl : (stored === 'fa' ? 'fa' : 'en');
  try { localStorage.setItem(KEY, lang); } catch (e) {}

  var root = document.documentElement;
  var isFa = lang === 'fa';
  if (isFa) {
    root.setAttribute('lang', 'fa');
    root.setAttribute('dir', 'rtl');
    root.classList.add('lang-fa', 'lang-fa-pending');
  }

  /* ── Switch buttons ─────────────────────────────────────── */
  var GLOBE = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9.25"/><path d="M2.75 12h18.5M12 2.75c2.5 2.6 3.75 5.7 3.75 9.25S14.5 18.65 12 21.25M12 2.75C9.5 5.35 8.25 8.45 8.25 12s1.25 6.65 3.75 9.25"/></svg>';

  function makeSwitch(variant) {
    var a = document.createElement('a');
    a.className = 'vn-lang-switch vn-lang-switch--' + variant;
    a.setAttribute('data-vn-lang', variant);
    a.href = '#';
    a.setAttribute('lang', isFa ? 'en' : 'fa');
    a.setAttribute('dir', isFa ? 'ltr' : 'rtl');
    a.setAttribute('aria-label', isFa ? 'Switch to English' : 'تغییر زبان به فارسی');
    a.innerHTML = GLOBE + '<span>' + (isFa ? 'English' : 'فارسی') + '</span>';
    a.addEventListener('click', function (e) {
      e.preventDefault();
      try { localStorage.setItem(KEY, isFa ? 'en' : 'fa'); } catch (err) {}
      var url = new URL(location.href);
      url.searchParams.delete('lang');
      location.href = url.toString();
    });
    return a;
  }

  function findText(scope, re) {
    var w = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
    var n;
    while ((n = w.nextNode())) { if (re.test(n.nodeValue.trim())) return n.parentElement; }
    return null;
  }

  /* Footer: under the Linkedin / Instagram links */
  function placeFooterSwitch() {
    if (document.querySelector('[data-vn-lang="footer"]')) return;
    var insta = Array.prototype.find.call(document.querySelectorAll('a[href*="instagram.com"]'), function (a) {
      return !a.closest('[data-framer-name="Menu"]');
    });
    if (!insta) return;
    var column = insta.closest('[data-framer-name="Links"]') || insta.parentElement;
    var wrap = document.createElement('div');
    wrap.className = 'vn-lang-wrap vn-lang-wrap--footer';
    wrap.appendChild(makeSwitch('footer'));
    column.appendChild(wrap);
  }

  window.VinovaLang = { makeSwitch: makeSwitch, lang: lang };

  /* ── Translation ────────────────────────────────────────── */
  var dict = window.VINOVA_FA || {};
  var norm = function (s) { return s.replace(/\s+/g, ' ').trim(); };

  /* Text changes applied in every language (requested edits to the live wording) */
  var OVERRIDES = {
    'Projects (18)': 'Projects'
  };
  function applyOverrides(scope) {
    var w = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
    var n;
    while ((n = w.nextNode())) {
      var key = norm(n.nodeValue);
      if (key && OVERRIDES.hasOwnProperty(key)) n.nodeValue = OVERRIDES[key];
    }
  }

  function translateNode(n) {
    var key = norm(n.nodeValue);
    if (!key || !dict.hasOwnProperty(key)) return;
    if (dict[key] === '') { n.nodeValue = ''; return; }
    var lead = n.nodeValue.match(/^\s*/)[0], trail = n.nodeValue.match(/\s*$/)[0];
    n.nodeValue = lead + dict[key] + trail;
    if (n.parentElement) n.parentElement.classList.add('vn-fa');
  }

  function translateTree(scope) {
    var w = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
    var n;
    while ((n = w.nextNode())) translateNode(n);
    if (scope.querySelectorAll) {
      scope.querySelectorAll('input[placeholder], textarea[placeholder]').forEach(function (el) {
        var k = norm(el.placeholder);
        if (dict.hasOwnProperty(k)) { el.placeholder = dict[k]; el.classList.add('vn-fa'); }
      });
    }
  }

  /* Keep logos, numbers and other short Latin-only groups (e.g. "VINOVA®", "1.5M+", "+28%")
     in left-to-right order inside the mirrored layout. */
  var ARABIC = /[\u0600-\u06FF]/;
  function isolateLatin(scope) {
    var w = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
    var n, seen = new Set();
    while ((n = w.nextNode())) {
      var t = n.nodeValue.trim();
      if (!t || ARABIC.test(t) || !n.parentElement || seen.has(n.parentElement)) continue;
      var el = n.parentElement;
      seen.add(el);
      // climb only through wrappers that tightly hug the text (not layout columns)
      while (el.parentElement && el.parentElement !== document.body) {
        var pe = el.parentElement, pt = pe.textContent.trim();
        if (!pt || ARABIC.test(pt) || pt.length > 40) break;
        var r = document.createRange(); r.selectNodeContents(pe);
        if (pe.getBoundingClientRect().width > r.getBoundingClientRect().width + 40) break;
        el = pe;
      }
      if (el.getAttribute('dir') === 'ltr') continue;
      el.setAttribute('dir', 'ltr');
      // keep the block on the right-hand side, as the mirrored layout expects
      var cs = getComputedStyle(el);
      if (cs.textAlign !== 'center') el.style.textAlign = 'right';
      if (/flex/.test(cs.display) && cs.justifyContent !== 'center') {
        if (/column/.test(cs.flexDirection)) el.style.alignItems = 'flex-end';
        else el.style.justifyContent = 'flex-end';
      }
    }
  }

  /* Persian words are wider than the English ones: shrink large display text that overflows its box */
  function fitDisplayText() {
    document.querySelectorAll('.vn-fa').forEach(function (el) {
      var size = parseFloat(getComputedStyle(el).fontSize);
      if (size < 40 || el.dataset.vnFit) return;
      // the box that actually clips the text: nearest ancestor with hidden/clipped overflow
      var clip = el.parentElement;
      while (clip && clip !== document.body) {
        var ov = getComputedStyle(clip).overflow;
        if (ov !== 'visible') break;
        clip = clip.parentElement;
      }
      if (!clip || clip === document.body) return;
      var avail = clip.getBoundingClientRect().width;
      var range = document.createRange(); range.selectNodeContents(el);
      var need = range.getBoundingClientRect().width;
      if (avail > 0 && need > avail + 2) {
        el.style.fontSize = Math.floor(size * (avail / need) * 0.95) + 'px';
        el.dataset.vnFit = '1';
      }
    });
  }

  var scheduled = false;
  function refresh() {
    scheduled = false;
    applyOverrides(document.body);
    if (isFa) { translateTree(document.body); isolateLatin(document.body); fitDisplayText(); }
    placeFooterSwitch();
  }
  function schedule() {
    // Framer updates the DOM often (counters, hovers); batch our passes to at most ~6 per second
    if (!scheduled) { scheduled = true; setTimeout(refresh, 160); }
  }

  function start() {
    refresh();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true, characterData: true });
    if (isFa) {
      // reveal once Framer has rendered and the first translation pass has run
      var reveal = function () { refresh(); root.classList.remove('lang-fa-pending'); };
      window.addEventListener('load', function () { setTimeout(reveal, 150); });
      setTimeout(reveal, 2500); // safety net
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
