/* Homepage "Where we help" — keeps the production Services section design
   (dark navy, VINOVA® bar, large lines that light up one at a time while scrolling,
   {01} numbers with purple braces) with new content. Replaces Branding / Digital Product /
   E-commerce / Digital Marketing. */
(function () {
  'use strict';

  var CONTENT = {
    label: 'Services',
    heading: 'Where we help',
    items: [
      { title: 'Products that grew faster than their UX',
        body: 'Workflows built for ten users now serve thousands. We untangle complexity and create experiences that scale.' },
      { title: 'Internal tools that people avoid using',
        body: 'Dashboard sprawl, unclear information hierarchy, no clear primary action. We redesign from the user back.' },
      { title: 'Websites that don\'t reflect the product',
        body: 'Your product has evolved but your site still leads with outdated positioning. We align the two.' },
      { title: 'AI features that need a human layer',
        body: 'You\'re shipping AI capabilities. We design the interaction model — how users understand, trust and control them.' }
    ]
  };

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }

  function build() {
    var wrap = el('div', 'vn-help');
    wrap.setAttribute('data-vn-help', '');

    var bar = el('div', 'vn-help-bar');
    var logo = el('span', 'vn-help-logo', 'VINOVA');
    logo.appendChild(el('sup', '', '®'));
    var label = el('span', 'vn-help-label');
    label.appendChild(el('span', 'vn-help-corner'));
    label.appendChild(el('span', '', CONTENT.label));
    bar.appendChild(logo);
    bar.appendChild(label);

    var heading = el('h2', 'vn-help-heading', CONTENT.heading);

    var list = el('ol', 'vn-help-list');
    CONTENT.items.forEach(function (it, i) {
      var li = el('li', 'vn-help-item');
      var head = el('div', 'vn-help-item-head');
      head.appendChild(el('h3', 'vn-help-title', it.title));
      var num = el('span', 'vn-help-num');
      num.setAttribute('aria-hidden', 'true');
      num.appendChild(el('span', 'vn-help-brace', '{'));
      num.appendChild(el('span', 'vn-help-n', ('0' + (i + 1)).slice(-2)));
      num.appendChild(el('span', 'vn-help-brace', '}'));
      head.appendChild(num);
      li.appendChild(head);
      li.appendChild(el('p', 'vn-help-body', it.body));
      li.addEventListener('mouseenter', function () { setActive(li); hovering = true; });
      li.addEventListener('mouseleave', function () { hovering = false; });
      list.appendChild(li);
    });

    wrap.appendChild(bar);
    wrap.appendChild(heading);
    wrap.appendChild(list);
    return wrap;
  }

  /* One active line at a time: the one nearest the middle of the screen (as on the live site) */
  var hovering = false;
  function setActive(li) {
    var items = li.parentElement.children;
    for (var i = 0; i < items.length; i++) items[i].classList.toggle('is-active', items[i] === li);
  }
  function updateActive() {
    if (hovering) return;
    document.querySelectorAll('.vn-help-list').forEach(function (list) {
      var mid = window.innerHeight * 0.5, best = null, bestD = Infinity;
      Array.prototype.forEach.call(list.children, function (li) {
        var r = li.getBoundingClientRect();
        var d = Math.abs(r.top + r.height / 2 - mid);
        if (d < bestD) { bestD = d; best = li; }
      });
      if (best) setActive(best);
    });
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; updateActive(); }); }
  }, { passive: true });

  function place() {
    document.querySelectorAll('section[data-framer-name="Services"]').forEach(function (sec) {
      if (sec.querySelector('[data-vn-help]')) return;
      sec.classList.add('vn-help-host');
      sec.appendChild(build());
      updateActive();
    });
  }

  function start() {
    place();
    var pending = false;
    new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; place(); }, 200);
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
