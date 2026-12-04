/* Flow OS | Natal 2026: codigo isolado em /natal/ */
(function () {
  'use strict';
  const motionDisabled = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function ready() {
    const source = document.getElementById('homeProductGroups');
    const target = document.getElementById('natal-live-products');
    const status = document.getElementById('natal-loading');
    if (source && target) {
      let transferred = false;
      const observer = new MutationObserver(() => {
        if (transferred) return;
        const seasonal = source.querySelector('.catalog-section-chocotones-especiais');
        if (!seasonal) return;
        transferred = true;
        target.appendChild(seasonal);
        if (status) status.remove();
        observer.disconnect();
      });
      observer.observe(source, { childList: true });
      const existing = source.querySelector('.catalog-section-chocotones-especiais');
      if (existing) {
        transferred = true;
        target.appendChild(existing);
        if (status) status.remove();
        observer.disconnect();
      }
      window.setTimeout(() => {
        if (!transferred && status) status.textContent = 'Confira os destaques de Natal acima ou explore o catálogo completo.';
        observer.disconnect();
      }, 20000);
    }
    // As artes oficiais ja trazem preco e copy. Nao duplicar no HTML.
    const scroll = document.getElementById('natal-products-scroll');
    const slides = scroll ? Array.from(scroll.querySelectorAll('.natal-product-art')) : [];
    const counter = document.getElementById('natal-counter');
    const prev = document.getElementById('natal-prev');
    const next = document.getElementById('natal-next');
    function current() {
      if (!scroll || !slides.length) return 0;
      let idx = 0, distance = Infinity;
      for (let i = 0; i < slides.length; i++) {
        const d = Math.abs(slides[i].offsetLeft - slides[0].offsetLeft - scroll.scrollLeft);
        if (d < distance) { distance = d; idx = i; }
      }
      return idx;
    }
    function update() {
      if (!counter) return;
      const i = current();
      counter.textContent = `${i + 1} de ${slides.length}`;
      if (prev) prev.disabled = i === 0;
      if (next) next.disabled = i === slides.length - 1;
    }
    function move(delta) {
      if (!scroll || !slides.length) return;
      const idx = Math.max(0, Math.min(slides.length - 1, current() + delta));
      scroll.scrollTo({ left: slides[idx].offsetLeft - slides[0].offsetLeft, behavior: motionDisabled ? 'instant' : 'smooth' });
    }
    if (prev) prev.addEventListener('click', () => move(-1));
    if (next) next.addEventListener('click', () => move(1));
    if (scroll) scroll.addEventListener('scroll', update, { passive: true });
    update();
    const nav = document.getElementById('nav');
    const toggle = document.querySelector('.nav-toggle');
    const peek = document.getElementById('natal-peek');
    function syncMenu() {
      const open = !!(nav && nav.classList.contains('open'));
      document.body.classList.toggle('natal-menu-open', open);
      if (peek && open) peek.classList.remove('is-visible');
    }
    if (nav) {
      new MutationObserver(syncMenu).observe(nav, { attributes: true, attributeFilter: ['class'] });
      nav.addEventListener('click', (event) => {
        const link = event.target.closest('a[href^="/natal/#"]');
        if (!link) return;
        nav.classList.remove('open');
        if (toggle) {
          toggle.setAttribute('aria-expanded', 'false');
          toggle.setAttribute('aria-label', 'Abrir menu');
        }
        syncMenu();
      });
    }
    syncMenu();
    // Santa appears occasionally, never blocks clicking or typing.
    // No animation when reduced motion / hidden tab / menu open.
    if (peek && !motionDisabled) {
      function visit() {
        if (document.hidden || document.body.classList.contains('natal-menu-open')) return;
        peek.classList.add('is-visible');
        window.setTimeout(() => peek.classList.remove('is-visible'), 4300);
      }
      window.setTimeout(visit, 9000);
      window.setInterval(visit, 34000);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready);
  else ready();
})();
