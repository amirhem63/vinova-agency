/* Homepage "About" block — replaces the "Let's talk / Vinova helps you…" section content.
   The image is a placeholder until a photo is chosen (set IMAGE to a file path to use one). */
(function () {
  'use strict';

  var IMAGE = '/custom/images/paria-kia-about.jpg';
  var CONTENT = {
    eyebrow: 'ABOUT',
    title: 'Founder-led. Specialist by design.',
    body: 'Vinova is a product design consultancy based in the UK. We work directly with founders, product teams and businesses that need clear thinking applied to complex digital problems. Our engagements are small by design — focused, senior-led and genuinely collaborative.',
    note: 'Our work spans B2B software, fintech and AI-powered products. Engagements are senior-led and kept intentionally small.',
    caption: 'Founder introduction — coming soon'
  };

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    e.className = cls;
    if (text) e.textContent = text;
    return e;
  }

  function build() {
    var wrap = el('div', 'vn-about');
    wrap.setAttribute('data-vn-about', '');
    var text = el('div', 'vn-about-text');
    text.setAttribute('data-vn-reveal', '');
    text.appendChild(el('p', 'vn-about-eyebrow', CONTENT.eyebrow));
    text.appendChild(el('h2', 'vn-about-title', CONTENT.title));
    text.appendChild(el('p', 'vn-about-body', CONTENT.body));
    text.appendChild(el('p', 'vn-about-note', CONTENT.note));
    var fig = el('figure', 'vn-about-media');
    fig.setAttribute('data-vn-reveal', '');
    var box = el('div', 'vn-about-image');
    if (IMAGE) {
      var img = document.createElement('img');
      img.src = IMAGE; img.alt = 'Paria Kia in a working session with a client team'; img.loading = 'lazy';
      box.appendChild(img);
    } else {
      box.setAttribute('role', 'img');
      box.setAttribute('aria-label', CONTENT.caption);
    }
    fig.appendChild(box);
    if (!IMAGE) fig.appendChild(el('figcaption', 'vn-about-caption', CONTENT.caption));
    wrap.appendChild(text);
    wrap.appendChild(fig);
    return wrap;
  }

  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { threshold: 0.15 }) : null;

  function place() {
    document.querySelectorAll('section[data-framer-name="Numbers"]').forEach(function (sec) {
      if (sec.querySelector('[data-vn-about]')) return;
      sec.classList.add('vn-about-host');
      var block = build();
      sec.appendChild(block);
      block.querySelectorAll('[data-vn-reveal]').forEach(function (r) { io ? io.observe(r) : r.classList.add('is-in'); });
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
