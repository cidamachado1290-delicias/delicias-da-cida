/* FLOW Natal 2026: desloca a seção renderizada no catálogo, sem alterar products.js. */
(function () {
  'use strict';
  function init() {
    const source = document.getElementById('homeProductGroups');
    const target = document.getElementById('natal-live-products');
    const status = document.getElementById('natal-loading');
    if (!source || !target) return;
    let transferred = false;
    let observer;
    function transfer() {
      if (transferred) return;
      const section = source.querySelector('.catalog-section-chocotones-especiais');
      if (!section) return;
      transferred = true;
      target.appendChild(section);
      if (status) status.remove();
      if (observer) observer.disconnect();
    }
    observer = new MutationObserver(transfer);
    observer.observe(source, {childList: true});
    transfer();
    window.setTimeout(function () {
      if (!transferred && status) status.textContent = 'Confira os destaques acima ou explore o catálogo completo.';
      if (observer) observer.disconnect();
    }, 20000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
