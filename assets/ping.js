/* Network ping helper.
   - Fills any element with [data-ping] (Online page).
   - Exposes window.getPing() for the command panel (/ping). */
(function () {
  const SAMPLES = 5;
  const INTERVAL_MS = 10000;
  let running = false;

  function colorFor(ms) {
    return ms < 60 ? '#2ecc71' : ms < 150 ? '#f39c12' : '#e74c3c';
  }

  async function measure(url, samples) {
    const times = [];
    for (let i = 0; i < samples + 1; i++) {
      const t = performance.now();
      await fetch(url + (url.includes('?') ? '&' : '?') + 't=' + Date.now() + '-' + i, {
        cache: 'no-store',
        mode: 'cors'
      });
      if (i > 0) times.push(performance.now() - t);
    }
    times.sort((a, b) => a - b);
    return Math.round(times[Math.floor(times.length / 2)]);
  }

  window.getPing = function () {
    const url = (typeof CONFIG !== 'undefined' && CONFIG.pingUrl) || '';
    if (!url) return Promise.reject(new Error('Ping not set up'));
    return measure(url, 3);
  };
  window.pingColor = colorFor;

  async function update() {
    if (running) return;
    const els = Array.from(document.querySelectorAll('[data-ping]'));
    if (!els.some(el => el.offsetParent !== null)) return;
    running = true;
    try {
      const ms = await window.getPing();
      els.forEach(el => { el.textContent = ms + ' ms'; el.style.color = colorFor(ms); });
    } catch (e) {
      els.forEach(el => { el.textContent = 'Unavailable'; el.style.color = '#888'; });
    }
    running = false;
  }

  window.addEventListener('hashchange', () => setTimeout(update, 300));
  document.addEventListener('DOMContentLoaded', () => {
    update();
    setInterval(update, INTERVAL_MS);
  });
})();