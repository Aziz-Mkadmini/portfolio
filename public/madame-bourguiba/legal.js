/* Remplit les infos de la boutique (config.js) dans les pages légales. */
(() => {
  const b = (window.PERLE_CONFIG || {}).boutique || {};
  document.querySelectorAll('[data-cfg]').forEach(el => {
    const v = b[el.dataset.cfg];
    el.textContent = Array.isArray(v) ? v.join(' / ') : (v || '—');
  });
})();
