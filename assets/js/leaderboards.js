/* =========================================================
   FRAGRANT MC — Leaderboards page
   Reads CONFIG.leaderboard.dataUrl (see assets/data/README.txt)
   ========================================================= */
(() => {
  const C = CONFIG, L = C.leaderboard, { esc } = FM;
  const cats = L.categories;
  const $ = id => document.getElementById(id);
  let active = cats[0].id;
  let data = null;
  const full = !!$('lb-tabs');

  const fmt = {
    currency: n => C.currency + Math.round(n).toLocaleString(),
    number: n => Math.round(n).toLocaleString(),
    duration: s => {
      const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
      return h ? `${h.toLocaleString()}h ${m}m` : `${m}m`;
    }
  };
  const show = (cat, v) => (fmt[cat.format] || fmt.number)(Number(v) || 0);
  const head = (name, size) => `https://mc-heads.net/avatar/${encodeURIComponent(name)}/${size}`;
  /* Accepts plain names ("Steve") or objects ({ "name": "Steve", "value": 12 }) */
  const rows = id => ((data && data.boards && data.boards[id]) || []).slice(0, 10)
    .map(p => typeof p === 'string' ? { name: p } : p).filter(p => p && p.name);
  const hasVal = p => p.value !== undefined && p.value !== null && p.value !== '';
  const valHtml = (cat, p) => hasVal(p) ? `${esc(show(cat, p.value))} <small>${esc(cat.unit)}</small>` : '';

  function renderChamps() {
    const html = cats.map(cat => {
      const top = rows(cat.id)[0];
      return `<article class="card champ">
        <div class="champ-title"><span aria-hidden="true">${cat.icon}</span>${esc(cat.title)}</div>
        ${top ? `
          <div class="champ-head"><img src="${head(top.name, 96)}" alt="" loading="lazy"></div>
          <span class="champ-name">${esc(top.name)}</span>
          <span class="champ-value">${valHtml(cat, top)}</span>`
        : '<div class="champ-empty">No data yet</div>'}
      </article>`;
    }).join('');
    document.querySelectorAll('.js-champs').forEach(el => { el.innerHTML = html; });   // home + leaderboards views
  }

  function renderTabs() {
    $('lb-tabs').innerHTML = cats.map(c =>
      `<button class="tab ${c.id === active ? 'active' : ''}" type="button" role="tab" aria-selected="${c.id === active}" data-id="${esc(c.id)}">${c.icon} ${esc(c.title)}</button>`).join('');
  }

  function renderTable() {
    const cat = cats.find(c => c.id === active);
    const list = rows(active);
    const max = list.length ? Number(list[0].value) || 0 : 0;
    $('lb-table').innerHTML = list.length ? list.map((p, i) => `
      <div class="lb-row">
        ${max && hasVal(p) ? `<span class="lb-bar" style="width:${Math.max(6, (Number(p.value) / max) * 100)}%"></span>` : ''}
        <span class="lb-rank">#${i + 1}</span>
        <img src="${head(p.name, 34)}" alt="" loading="lazy">
        <span class="lb-name">${esc(p.name)}</span>
        <span class="lb-val">${valHtml(cat, p)}</span>
      </div>`).join('') : '<p class="muted" style="margin:14px;text-align:center">No data yet for this category.</p>';
  }

  if (full) $('lb-tabs').addEventListener('click', e => {
    const t = e.target.closest('.tab');
    if (!t) return;
    active = t.dataset.id;
    renderTabs(); renderTable();
  });

  async function load() {
    try {
      const r = await fetch(L.dataUrl + (L.dataUrl.includes('?') ? '&' : '?') + 't=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) throw new Error('bad status');
      data = await r.json();
    } catch {
      if (!data) {
        data = { boards: {} };
        if (full) $('lb-table').innerHTML = '<p class="muted" style="margin:14px;text-align:center">Leaderboard data is unavailable right now. Please try again later.</p>';
      }
    }
    renderChamps();
    if (!full) return;
    $('demo-banner').hidden = !(data && data.demo);
    renderTabs(); renderTable();
    const when = data && data.updated ? new Date(data.updated) : null;
    $('lb-meta').textContent = when && !isNaN(when) ? 'Last updated: ' + when.toLocaleString() : '';
  }

  load();
  if (L.refreshSeconds) setInterval(load, L.refreshSeconds * 1000);
})();
