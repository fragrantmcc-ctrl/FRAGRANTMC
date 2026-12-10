/* =========================================================
   FRAGRANT MC — Store page
   Login with Minecraft username, category tabs, product
   cards, "Transaction Bag" (cart). Checkout copies the order
   and opens Discord, where staff handle payment by ticket.
   ========================================================= */
(() => {
  const C = CONFIG;
  const { esc } = FM;
  const money = n => C.currency + n.toLocaleString();

  /* Browser storage can be blocked, so every read/write is guarded */
  const store = {
    get(k, fallback) { try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };

  let username = store.get('fm-user', '');
  let bag = store.get('fm-bag', []);
  let category = 'all';

  /* ---------- Tabs ---------- */
  const tabs = document.getElementById('tabs');
  tabs.innerHTML = [{ id: 'all', name: 'All' }, ...C.categories]
    .map(c => `<button class="tab ${c.id === 'all' ? 'active' : ''}" type="button" data-cat="${esc(c.id)}">${esc(c.name)}</button>`).join('');
  tabs.addEventListener('click', e => {
    const t = e.target.closest('.tab');
    if (!t) return;
    category = t.dataset.cat;
    tabs.querySelectorAll('.tab').forEach(x => x.classList.toggle('active', x === t));
    renderProducts();
  });

  /* ---------- Products ---------- */
  function renderProducts() {
    document.getElementById('products').innerHTML = C.products
      .filter(p => category === 'all' || p.category === category)
      .map(p => `
        <article class="card product${p.perks ? ' has-info' : ''}">
          <div class="product-img"${p.perks ? ` data-info="${esc(p.id)}" role="button" tabindex="0" aria-label="View perks of ${esc(p.name)}"` : ''}><img src="${esc(p.image)}" alt="${esc(p.name)}"></div>
          <div class="product-body">
            <h3>${esc(p.name)}</h3>
            <span class="price">${money(p.price)}</span>
            <p>${esc(p.desc)}</p>
            <div class="product-actions">
              ${p.perks ? `<button class="btn btn-ghost btn-sm" type="button" data-info="${esc(p.id)}">View perks</button>` : ''}
              <button class="btn btn-primary btn-sm" type="button" data-add="${esc(p.id)}">Add to cart</button>
            </div>
          </div>
        </article>`).join('');
  }

  /* ---------- Login ---------- */
  function renderLogin() {
    const box = document.getElementById('login-box');
    if (username) {
      box.innerHTML = `
        <h3>Logged in</h3>
        <div class="logged-in">
          <img src="https://mc-heads.net/avatar/${encodeURIComponent(username)}/36" alt="">
          <strong>${esc(username)}</strong>
        </div>
        <button class="btn btn-ghost btn-sm btn-block" type="button" id="logout">Log out</button>`;
      document.getElementById('logout').onclick = () => { username = ''; store.set('fm-user', ''); renderLogin(); };
    } else {
      box.innerHTML = `
        <h3>Login</h3>
        <p>Use your Minecraft username before shopping.</p>
        <input class="field" id="username" placeholder="Minecraft username" maxlength="16" autocomplete="off">
        <button class="btn btn-primary btn-block" type="button" id="login">Login</button>`;
      const input = document.getElementById('username');
      const go = () => {
        const v = input.value.trim();
        if (!/^[A-Za-z0-9_.]{3,16}$/.test(v)) { FM.toast('Enter a valid Minecraft username'); return; }
        username = v; store.set('fm-user', v); renderLogin();
      };
      document.getElementById('login').onclick = go;
      input.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    }
  }

  /* ---------- Bag ---------- */
  function saveBag() { store.set('fm-bag', bag); renderBag(); }
  function renderBag() {
    const items = document.getElementById('bag-items');
    const count = bag.reduce((n, i) => n + i.qty, 0);
    document.getElementById('bag-count').textContent = count;
    if (!bag.length) {
      items.innerHTML = '<p class="muted" style="margin:0">Cart is currently empty</p>';
      document.getElementById('bag-total').hidden = true;
      document.getElementById('checkout').hidden = true;
      return;
    }
    items.innerHTML = bag.map((i, idx) => {
      const p = C.products.find(x => x.id === i.id);
      if (!p) return '';
      return `<div class="bag-item">
        <div><strong>${esc(p.name)} × ${i.qty}</strong><small>${esc(i.server)} · ${money(p.price * i.qty)}</small></div>
        <button type="button" data-remove="${idx}" aria-label="Remove">×</button>
      </div>`;
    }).join('');
    const total = bag.reduce((s, i) => s + (C.products.find(x => x.id === i.id)?.price || 0) * i.qty, 0);
    document.getElementById('bag-total').hidden = false;
    document.getElementById('bag-total-value').textContent = money(total);
    document.getElementById('checkout').hidden = false;
  }

  function addToBag(id, server) {
    const found = bag.find(i => i.id === id && i.server === server);
    if (found) found.qty++; else bag.push({ id, server, qty: 1 });
    saveBag();
    FM.toast('Added to your bag');
  }

  /* ---------- "Which server is this for?" modal ---------- */
  const modal = document.getElementById('server-modal');
  let pendingId = null, chosen = null;
  function askServer(id) {
    pendingId = id; chosen = null;
    document.getElementById('server-options').innerHTML = C.servers
      .map(s => `<button class="server-option" type="button" data-server="${esc(s)}">${esc(s)}</button>`).join('');
    modal.classList.add('open');
  }
  modal.addEventListener('click', e => {
    const opt = e.target.closest('.server-option');
    if (opt) {
      chosen = opt.dataset.server;
      modal.querySelectorAll('.server-option').forEach(o => o.classList.toggle('selected', o === opt));
    }
    if (e.target === modal || e.target.id === 'modal-cancel') modal.classList.remove('open');
    if (e.target.id === 'modal-add') {
      if (!chosen) { FM.toast('Pick a server first'); return; }
      addToBag(pendingId, chosen);
      modal.classList.remove('open');
    }
  });

  const info = document.createElement('div');
  info.className = 'modal info-modal';
  info.innerHTML = '<div class="card modal-box info-box" role="dialog" aria-modal="true" aria-labelledby="info-title"></div>';
  document.body.appendChild(info);
  const infoBox = info.firstElementChild;
  function openInfo(id) {
    const p = C.products.find(x => x.id === id);
    if (!p) return;
    const perks = p.perks || [];
    infoBox.innerHTML = `
      <button class="info-close" type="button" data-info-close aria-label="Close">×</button>
      <div class="info-top">
        <img src="${esc(p.image)}" alt="">
        <div>
          <h3 id="info-title">${esc(p.name)}</h3>
          <span class="price">${money(p.price)}</span>
          ${p.duration ? `<small class="muted">${esc(p.duration)}</small>` : ''}
        </div>
      </div>
      <p class="info-text">${esc(p.details || p.desc)}</p>
      <h4 class="info-h">Perks</h4>
      ${perks.length
        ? `<ul class="info-perks">${perks.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`
        : `<p class="muted">The full perk list isn't posted here yet. Ask staff in our Discord.</p>`}
      <div class="modal-actions">
        <button class="btn btn-ghost btn-sm" type="button" data-info-close>Close</button>
        <button class="btn btn-primary btn-sm" type="button" data-add="${esc(p.id)}" data-info-close>Add to cart</button>
      </div>`;
    info.classList.add('open');
    infoBox.querySelector('[data-info-close]').focus();
  }
  const closeInfo = () => info.classList.remove('open');
  info.addEventListener('click', e => { if (e.target === info) closeInfo(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && info.classList.contains('open')) closeInfo();
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.product-img[data-info]')) { e.preventDefault(); openInfo(e.target.dataset.info); }
  });

  /* ---------- Clicks: add / remove / checkout ---------- */
  document.addEventListener('click', async e => {
    const inf = e.target.closest('[data-info]');
    if (inf) { openInfo(inf.dataset.info); return; }
    if (e.target.closest('[data-info-close]') && !e.target.closest('[data-add]')) { closeInfo(); return; }
    const add = e.target.closest('[data-add]');
    if (add) {
      if (!username) { FM.toast('Please log in with your Minecraft username first'); document.getElementById('username')?.focus(); return; }
      if (info.classList.contains('open')) closeInfo();
      if (C.servers.length > 1) askServer(add.dataset.add);
      else addToBag(add.dataset.add, C.servers[0] || 'Server');
      return;
    }
    const rm = e.target.closest('[data-remove]');
    if (rm) { bag.splice(Number(rm.dataset.remove), 1); saveBag(); return; }

    if (e.target.id === 'checkout') {
      const lines = bag.map(i => {
        const p = C.products.find(x => x.id === i.id);
        return `- ${p.name} x${i.qty} (${i.server}) — ${money(p.price * i.qty)}`;
      });
      const total = bag.reduce((s, i) => s + C.products.find(x => x.id === i.id).price * i.qty, 0);
      const order = `${C.serverName} order\nUsername: ${username}\n${lines.join('\n')}\nTotal: ${money(total)}`;
      try { await navigator.clipboard.writeText(order); FM.toast('Order copied! Paste it in your Discord ticket.'); }
      catch { FM.toast('Open a Discord ticket and list your items.'); }
      window.open(C.discordUrl, '_blank', 'noopener');
    }
  });

  renderProducts();
  renderLogin();
  renderBag();
})();
