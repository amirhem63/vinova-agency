/* Homepage logo strip under the hero: the original five logos plus seven more,
   in the same grey style and the same endlessly scrolling layout.
   Replaces Framer's ticker (adding items to it directly breaks its loop). */
(function () {
  'use strict';

  var FRAMER = 'https://framerusercontent.com/images/';
  var LOGOS = [
    // original logos (same files as the live site)
    { name: 'Shopify Plus', src: FRAMER + 'TX70hDFI5f88uRspIEI6UenyoOM.png', box: true },
    { name: 'FWA', src: FRAMER + 'DbxTpmYF4nIdJZAeHyqgaWmORqM.png', box: true },
    { name: 'Awwwards', src: FRAMER + 'zDRNQTx1JfhK0RmKe9RvE4VDo.png', box: true },
    { name: 'Yotpo', src: FRAMER + 'EF2BwWueLyWffeDrMGycRg6us.png', box: true },
    { name: 'Trustpilot', src: FRAMER + 'nu19Utqmh2yUtzZn1OyIXginbQ.png', box: true },
    // added
    { name: 'JLR', src: '/custom/logos/jlr.png', h: 40 },
    { name: 'BMW', src: '/custom/logos/bmw.png', h: 44 },
    { name: 'Rains', src: '/custom/logos/rains.png', h: 28 },
    { name: 'Holland Cooper', src: '/custom/logos/holland-cooper.png', h: 13 },
    { name: 'NHS', src: '/custom/logos/nhs.png', h: 30 },
    { name: 'Marex', src: '/custom/logos/marex.png', h: 30 },
    { name: 'Compare the Market', src: '/custom/logos/comparethemarket.png', h: 40 },
    { name: 'Cartier', src: '/custom/logos/cartier.png', h: 34 }
  ];

  function track(hidden) {
    var ul = document.createElement('ul');
    ul.className = 'vn-logos-track';
    if (hidden) ul.setAttribute('aria-hidden', 'true');
    LOGOS.forEach(function (l) {
      var li = document.createElement('li');
      li.className = 'vn-logos-cell';
      var img = document.createElement('img');
      img.src = l.src;
      img.alt = hidden ? '' : l.name;
      img.loading = 'lazy';
      img.decoding = 'async';
      if (l.box) img.className = 'vn-logos-box';
      else img.style.setProperty('--h', l.h + 'px');
      li.appendChild(img);
      ul.appendChild(li);
    });
    return ul;
  }

  function place() {
    var hero = document.querySelector('section[data-framer-name="Hero"]');
    if (!hero) return;
    var ticker = hero.nextElementSibling;
    if (!ticker || ticker.hasAttribute('data-vn-logos')) return;
    if (ticker.previousElementSibling && ticker.previousElementSibling !== hero) return;
    ticker.classList.add('vn-logos-hidden');
    if (hero.parentElement.querySelector('[data-vn-logos]')) return;
    var strip = document.createElement('section');
    strip.className = 'vn-logos';
    strip.setAttribute('data-vn-logos', '');
    strip.setAttribute('aria-label', 'Brands');
    var rail = document.createElement('div');
    rail.className = 'vn-logos-rail';
    rail.appendChild(track(false));
    rail.appendChild(track(true));
    strip.appendChild(rail);
    hero.parentElement.insertBefore(strip, ticker);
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
