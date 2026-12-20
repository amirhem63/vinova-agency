/* Homepage hero — inserts the new hero content into Framer's Hero section.
   Framer re-renders after load, so the content is re-added if it disappears. */
(function () {
  'use strict';

  var CONTENT = {
    eyebrow: 'PRODUCT & UX DESIGN CONSULTANCY',
    title: 'Clearer digital experiences for complex products',
    body: 'We help B2B software teams and ambitious businesses research, design and build products that work — without overcomplicating the process',
    primary: 'Start the project',
    secondary: 'How we work'
  };

  // Scroll targets, found by their heading (English or Farsi)
  function scrollToHeading(texts) {
    var el = Array.prototype.find.call(document.querySelectorAll('h1, h2, h3, p'), function (e) {
      return e.offsetParent && texts.indexOf(e.textContent.replace(/\s+/g, ' ').trim()) !== -1;
    });
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function button(label, variant, targets) {
    var a = document.createElement('a');
    a.href = '#';
    a.className = 'vn-hero-btn vn-hero-btn--' + variant;
    a.textContent = label;
    a.addEventListener('click', function (e) { e.preventDefault(); scrollToHeading(targets); });
    return a;
  }

  function build() {
    var wrap = document.createElement('div');
    wrap.className = 'vn-hero';
    wrap.setAttribute('data-vn-hero', '');
    var eyebrow = document.createElement('p'); eyebrow.className = 'vn-hero-eyebrow'; eyebrow.textContent = CONTENT.eyebrow;
    var title = document.createElement('h1'); title.className = 'vn-hero-title'; title.textContent = CONTENT.title;
    var body = document.createElement('p'); body.className = 'vn-hero-body'; body.textContent = CONTENT.body;
    var ctas = document.createElement('div'); ctas.className = 'vn-hero-ctas';
    var contact = document.createElement('a');
    contact.href = '/contact.html';
    contact.className = 'vn-hero-btn vn-hero-btn--primary';
    contact.textContent = CONTENT.primary;
    ctas.appendChild(contact);
    ctas.appendChild(button(CONTENT.secondary, 'ghost', ['Our process', 'فرآیند ما']));
    wrap.appendChild(eyebrow); wrap.appendChild(title); wrap.appendChild(body); wrap.appendChild(ctas);
    return wrap;
  }

  function place() {
    document.querySelectorAll('section[data-framer-name="Hero"]').forEach(function (hero) {
      if (hero.querySelector('[data-vn-hero]')) return;
      var tint = document.createElement('div');
      tint.className = 'vn-hero-tint';
      tint.setAttribute('aria-hidden', 'true');
      hero.appendChild(tint);
      hero.appendChild(build());
    });
  }

  // Floating "Free Consultation" button: the Framer export has no valid link → send it to the Contact page
  function fixConsultation() {
    document.querySelectorAll('.framer-1pudmrv-container a').forEach(function (a) {
      if (a.getAttribute('href') === '/contact.html') return;
      a.setAttribute('href', '/contact.html');
      a.removeAttribute('target');
    });
  }

  function start() {
    place();
    fixConsultation();
    var pending = false;
    new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; place(); fixConsultation(); }, 200);
    }).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
