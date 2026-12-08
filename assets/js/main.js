/* =========================================================
   FRAGRANT MC — Shared layout (header, footer, loader,
   copy-IP button, live server status). Used on every page.
   ========================================================= */
(() => {
  const C = CONFIG;
  const page = document.body.dataset.page || 'home';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  window.FM = { esc };

  /* ---------- Menu items ---------- */
  const NAV = [
    ['home', 'Home', 'index.html'],
    ['howto', 'How to Play', 'howto.html'],
    ['vote', 'Vote', 'vote.html'],
    ['online', 'Online', 'online.html'],
    ['leaderboards', 'Leaderboards', 'leaderboards.html'],
    ['commands', 'Commands', 'commands.html'],
    ['staff', 'Staff', 'staff.html'],
    ['rules', 'Rules', 'rules.html'],
    ['faq', 'FAQ', 'faq.html']
  ];

  /* ---------- Loading screen ---------- */
  document.body.insertAdjacentHTML('afterbegin', `
    <a class="skip-link" href="#main">Skip to content</a>
    <div class="embers" aria-hidden="true">${Array.from({ length: 14 }, (_, i) =>
      `<i style="--x:${(i * 47) % 100}%;--s:${2 + (i * 7) % 4}px;--d:${9 + (i * 5) % 11}s;--delay:${-((i * 3) % 14)}s;--dx:${((i * 13) % 40) - 20}px"></i>`).join('')}</div>
    <div class="loader" id="loader">
      <div class="loader-inner">
        <img src="assets/images/loading.png" alt="">
        <strong>${esc(C.serverName)}</strong>
        <div class="loader-bar"></div>
        <small>Loading</small>
      </div>
    </div>
    <header class="header">
      <nav class="nav container" aria-label="Main navigation">
        <a class="brand" href="index.html">
          <img src="assets/images/logo.png" alt="">
          <span>${esc(C.serverName)}</span>
        </a>
        <button class="menu-toggle" type="button" aria-expanded="false">Menu</button>
        <div class="nav-links" id="nav-links">
          ${NAV.map(([id, label, href]) => `<a href="${href}" class="${id === page ? 'active' : ''}">${label}</a>`).join('')}
          <a href="store.html" class="${page === 'store' ? 'active' : ''}" style="display:none" data-mobile-store>Store</a>
        </div>
        <div class="nav-right">
          <a class="btn btn-primary btn-sm" href="store.html">🛒 Store</a>
        </div>
      </nav>
    </header>`);

  const mainEl = document.querySelector('main');
  if (mainEl) mainEl.id = 'main';

  const loader = document.getElementById('loader');
  window.addEventListener('load', () => loader.classList.add('done'));
  setTimeout(() => loader.classList.add('done'), 3000);

  /* ---------- Mobile menu ---------- */
  const toggle = document.querySelector('.menu-toggle');
  const links = document.getElementById('nav-links');
  const mobileStore = document.querySelector('[data-mobile-store]');
  const syncMobileStore = () => { mobileStore.style.display = window.innerWidth <= 1160 ? '' : 'none'; };
  syncMobileStore();
  window.addEventListener('resize', syncMobileStore);
  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Close' : 'Menu';
  });

  const closeMenu = () => {
    links.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.textContent = 'Menu';
  };
  links.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && links.classList.contains('open')) { closeMenu(); toggle.focus(); } });

  const header = document.querySelector('.header');
  const syncHeader = () => header.classList.toggle('scrolled', window.scrollY > 24);
  syncHeader();
  window.addEventListener('scroll', syncHeader, { passive: true });

  /* ---------- Footer + floating IP + toast ---------- */
  document.body.insertAdjacentHTML('beforeend', `
    <footer class="footer">
      <div class="container">
        <div class="footer-grid">
          <div class="footer-about">
            <img src="assets/images/logo.png" alt="">
            <div>
              <strong>${esc(C.serverName)}</strong>
              <small>A world worth coming back to.</small>
              <p>A semi-vanilla survival world for Java and Bedrock players.</p>
              <span class="footer-ip">${esc(C.serverAddress)} &nbsp;|&nbsp; Bedrock port ${esc(C.bedrockPort)}</span>
              <div class="footer-btns">
                <a class="btn btn-discord btn-sm" href="${esc(C.discordUrl)}" target="_blank" rel="noopener">Discord</a>
                <a class="btn btn-ghost btn-sm" href="store.html">Store</a>
              </div>
            </div>
          </div>
          <div>
            <h4>Navigate</h4>
            <div class="footer-links">
              <a href="howto.html">How to Play</a>
              <a href="store.html">Store</a>
              <a href="vote.html">Vote</a>
              <a href="online.html">Online</a>
              <a href="leaderboards.html">Leaderboards</a>
              <a href="staff.html">Staff</a>
            </div>
          </div>
          <div>
            <h4>Support</h4>
            <div class="footer-links">
              <a href="rules.html">Rules</a>
              <a href="faq.html">FAQ</a>
              <a href="${esc(C.discordUrl)}" target="_blank" rel="noopener">Report a Bug</a>
              <a href="${esc(C.discordUrl)}" target="_blank" rel="noopener">Discord</a>
            </div>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© ${new Date().getFullYear()} ${esc(C.serverName)}. All rights reserved.</span>
          <span>Not affiliated with Mojang AB or Microsoft.</span>
        </div>
      </div>
    </footer>
    <div class="dock" id="dock">
      <button class="ip-chip js-copy-ip" type="button" aria-label="Copy server IP ${esc(C.serverAddress)}">
        <span>⧉</span>
        <span><strong>Copy IP</strong><small>${esc(C.serverAddress)}</small></span>
      </button>
    </div>
    <div class="toast" id="toast" role="status" aria-live="polite"></div>`);

  /* ---------- Toast ---------- */
  const toast = document.getElementById('toast');
  let timer;
  FM.toast = msg => {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove('show'), 2200);
  };

  /* ---------- Copy helper ---------- */
  FM.copy = async (text, okMsg) => {
    try {
      await navigator.clipboard.writeText(text);
      FM.toast(okMsg || 'Copied!');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch {}
      ta.remove();
      FM.toast(ok ? (okMsg || 'Copied!') : text);
    }
    if (window.FMAudio) FMAudio.play('copy');
  };

  /* Any element with class js-copy-ip copies the IP; data-copy="text" copies that text */
  document.addEventListener('click', e => {
    const custom = e.target.closest('[data-copy]');
    if (custom) { FM.copy(custom.dataset.copy, custom.dataset.copyMsg || 'Copied!'); return; }
    if (!e.target.closest('.js-copy-ip')) return;
    FM.copy(C.serverAddress, 'Server IP copied! See you in game.');
  });

  /* ---------- Fill simple placeholders ---------- */
  document.querySelectorAll('[data-fill]').forEach(el => {
    const key = el.dataset.fill;
    if (key in C) el.textContent = C[key];
  });
  document.querySelectorAll('[data-discord]').forEach(el => { el.href = C.discordUrl; });

  /* ---------- Hide broken images (so missing files don't look broken) ---------- */
  document.addEventListener('error', e => {
    if (e.target.tagName === 'IMG') e.target.style.visibility = 'hidden';
  }, true);

  /* ---------- Live server status (mcstatus.io) ---------- */
  const pills = document.querySelectorAll('.js-status');
  if (pills.length) {
    const set = (cls, text) => pills.forEach(p => {
      p.classList.remove('online', 'offline');
      if (cls) p.classList.add(cls);
      p.querySelector('.js-status-text').textContent = text;
    });
    fetch(`https://api.mcstatus.io/v2/status/java/${C.serverAddress}:${C.javaPort}`)
      .then(r => { if (!r.ok) throw 0; return r.json(); })
      .then(d => {
        if (d.online) {
          set('online', `Online now · ${d.players.online} playing`);
          document.querySelectorAll('[data-online]').forEach(el => { el.textContent = `${d.players.online}${d.players.max ? ' / ' + d.players.max : ''}`; });
        } else {
          set('offline', 'Server is offline');
        }
      })
      .catch(() => set(null, 'Status unavailable'));
  }
})();
