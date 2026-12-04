/* Flow OS | Natal 2026: codigo isolado em /natal/ */
(function () {
  'use strict';
  const motionDisabled = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function ready() {
    // Marketing values are page-only. Source catalog and Supabase remain untouched.
    function applyNatalPrices(section) {
      const offers = [
        { words: ['brigadeiro', 'trufado'], old: 'R$ 114,90', offer: 'R$ 99,99' },
        { words: ['choconinho'], old: 'R$ 114,90', offer: 'R$ 105,00' },
        { words: ['ninho', 'nutella'], old: 'R$ 129,90', offer: 'R$ 114,90' }
      ];
      const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
      section.querySelectorAll('.product-card').forEach(card => {
        const name = normalize(card.querySelector('.product-body h3')?.textContent);
        const compact = name.replace(/\s+/g, '');
        const offer = name.includes('ninho') && name.includes('nutella') ? offers[2] : compact.includes('choconinho') ? offers[1] : offers[0].words.every(word => name.includes(word)) ? offers[0] : null;
        if (!offer || card.querySelector('.natal-promo-prices')) return;
        const price = card.querySelector('.price-label');
        if (!price) return;
        const old = document.createElement('span');
        old.className = 'natal-promo-old';
        old.textContent = offer.old;
        const now = document.createElement('strong');
        now.className = 'natal-promo-new';
        now.textContent = offer.offer;
        const prices = document.createElement('span');
        prices.className = 'natal-promo-prices';
        prices.append(old, now);
        const note = document.createElement('small');
        note.className = 'natal-promo-caption';
        note.textContent = 'Preço especial de Natal · consulte disponibilidade';
        price.replaceWith(prices);
        prices.after(note);
        // Preserve existing product-detail link; WhatsApp carries the correct offer.
        const contact = card.querySelector('.product-actions a[href^="https://wa.me/"]');
        if (contact) {
          const msg = `Olá, Cida! Gostaria de encomendar ${card.querySelector('.product-body h3')?.textContent || 'o chocotone'} pelo preço especial de Natal de ${offer.offer}. Poderia confirmar a disponibilidade?`;
          contact.href = `https://wa.me/5567981032677?text=${encodeURIComponent(msg)}`;
        }
      });
    }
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
        applyNatalPrices(seasonal);
        if (status) status.remove();
        observer.disconnect();
      });
      observer.observe(source, { childList: true });
      const existing = source.querySelector('.catalog-section-chocotones-especiais');
      if (existing) {
        transferred = true;
        target.appendChild(existing);
        applyNatalPrices(existing);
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
    const pause = document.getElementById('natal-play-pause');
    let timer = null;
    let userPaused = false;
    let inView = false;
    let hovering = false;
    let focusWithin = false;
    let index = 0;
    const delay = () => window.matchMedia('(max-width: 900px)').matches ? 3000 : 4000;
    function nearest() {
      if (!scroll || !slides.length) return 0;
      let candidate = 0, distance = Number.POSITIVE_INFINITY;
      slides.forEach((slide, i) => {
        const d = Math.abs(slide.offsetLeft - slides[0].offsetLeft - scroll.scrollLeft);
        if (d < distance) { distance = d; candidate = i; }
      });
      return candidate;
    }
    function update() {
      if (!slides.length) return;
      index = nearest();
      if (counter) counter.textContent = `${index + 1} de ${slides.length}`;
      if (prev) prev.disabled = false;
      if (next) next.disabled = false;
    }
    function go(target) {
      if (!scroll || !slides.length) return;
      index = (target + slides.length) % slides.length;
      scroll.scrollTo({left: slides[index].offsetLeft - slides[0].offsetLeft, behavior: motionDisabled ? 'auto' : 'smooth'});
      if (counter) counter.textContent = `${index + 1} de ${slides.length}`;
    }
    function stop() {
      if (timer !== null) { window.clearTimeout(timer); timer = null; }
    }
    function schedule() {
      stop();
      if (motionDisabled || userPaused || !inView || hovering || focusWithin || document.hidden || slides.length < 2) return;
      timer = window.setTimeout(() => { go(index + 1); schedule(); }, delay());
    }
    if (prev) prev.addEventListener('click', () => { go(index - 1); schedule(); });
    if (next) next.addEventListener('click', () => { go(index + 1); schedule(); });
    if (pause) pause.addEventListener('click', () => {
      userPaused = !userPaused;
      pause.textContent = userPaused ? '▶' : 'Ⅱ';
      pause.setAttribute('aria-pressed', String(userPaused));
      pause.setAttribute('aria-label', userPaused ? 'Retomar carrossel' : 'Pausar carrossel');
      schedule();
    });
    if (scroll) {
      let settling;
      scroll.addEventListener('scroll', () => {
        window.clearTimeout(settling);
        settling = window.setTimeout(update, 90);
      }, {passive:true});
      scroll.addEventListener('pointerenter', () => {hovering=true; stop();});
      scroll.addEventListener('pointerleave', () => {hovering=false; schedule();});
      scroll.addEventListener('focusin', () => {focusWithin=true; stop();});
      scroll.addEventListener('focusout', () => {focusWithin=false; schedule();});
      scroll.addEventListener('touchstart', () => stop(), {passive:true});
      scroll.addEventListener('touchend', () => { window.setTimeout(() => {update(); schedule();}, 450); }, {passive:true});
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(entries => { inView = entries[0].isIntersecting; schedule(); }, {threshold:.3}).observe(scroll);
      } else { inView = true; }
    }
    document.addEventListener('visibilitychange', schedule);
    window.addEventListener('resize', () => {update(); schedule();});
    update();
    schedule();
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
