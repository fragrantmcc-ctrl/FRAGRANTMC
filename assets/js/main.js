/* =========================================================
   FRAGRANT MC — Shared layout (header, footer, entry gate,
   hash router, copy-IP button, live server status).
   The whole site is ONE page (index.html). Clicking a menu item
   only swaps the visible "view" — nothing reloads.
   ========================================================= */
(() => {
  const C = CONFIG;
  let page = 'home';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  window.FM = { esc };

  /* ---------- Menu items ---------- */
  const NAV = [
    ['home', 'Home', '#/'],
    ['about', 'About', '#/about'],
    ['howto', 'How to Play', '#/howto'],
    ['vote', 'Vote', '#/vote'],
    ['online', 'Online', '#/online'],
    ['chat', 'Live Chat', '#/chat'],
    ['leaderboards', 'Leaderboards', '#/leaderboards'],
    ['commands', 'Commands', '#/commands'],
    ['staff', 'Staff', '#/staff'],
    ['rules', 'Rules', '#/rules'],
    ['faq', 'FAQ', '#/faq']
  ];

  /* ---------- Loading screen ---------- */
  document.body.insertAdjacentHTML('afterbegin', `
    <a class="skip-link" href="#main" data-skip>Skip to content</a>
    <div class="embers" aria-hidden="true">${Array.from({ length: 14 }, (_, i) =>
      `<i style="--x:${(i * 47) % 100}%;--s:${2 + (i * 7) % 4}px;--d:${9 + (i * 5) % 11}s;--delay:${-((i * 3) % 14)}s;--dx:${((i * 13) % 40) - 20}px"></i>`).join('')}</div>
    <header class="header">
      <nav class="nav container" aria-label="Main navigation">
        <a class="brand" href="#/">
          <img src="assets/images/logo.png" alt="">
          <span>${esc(C.serverName)}</span>
        </a>
        <button class="menu-toggle" type="button" aria-expanded="false">Menu</button>
        <div class="nav-links" id="nav-links">
          ${NAV.map(([id, label, href]) => `<a href="${href}" data-route="${id}">${label}</a>`).join('')}
          <a href="/feedback.html">Feedback</a>
          <a href="#/store" data-route="store" style="display:none" data-mobile-store>Store</a>
        </div>
        <button class="menu-pill" id="menu-pill" type="button" aria-expanded="false" aria-controls="menu-panel" aria-label="Open menu">
          <span class="bars" aria-hidden="true"><i></i><i></i><i></i></span><span>MENU</span>
        </button>
        <div class="nav-right">
          <a class="btn btn-primary btn-sm" href="#/store" data-route="store">🛒 Store</a>
        </div>
        <div class="menu-panel" id="menu-panel" role="navigation" aria-label="Menu">
          ${[...NAV, ['store', '🛒 Store', '#/store']].map(([id, label, href], i) =>
            `<a href="${href}" style="--i:${i}" data-route="${id}">${label}</a>`).join('')}
          <a href="/feedback.html" style="--i:${NAV.length + 1}">Feedback</a>
        </div>
      </nav>
    </header>`);

  const mainEl = document.querySelector('main');
  if (mainEl) mainEl.id = 'main';

  /* =======================================================
     ENTRY GATE  —  10 second loading screen, then a simple
     human check. Settings: CONFIG.gate in assets/js/config.js
     ======================================================= */
  const G = Object.assign({ loadingSeconds: 5, verify: true, rememberVerified: true}, C.gate);
  const gate = document.getElementById('gate');
  const $g = id => document.getElementById(id);
  const gateKids = [...document.body.children].filter(el => el !== gate && el.tagName !== 'SCRIPT' && el.tagName !== 'NOSCRIPT');
  gateKids.forEach(el => { el.setAttribute('inert', ''); el.dataset.gi = '1'; });

const sess = {
  get(k) {
    try { return localStorage.getItem(k); }
    catch { return null; }
  },
  set(k, v) {
    try { localStorage.setItem(k, v); }
    catch {}
  }
};
  const LOAD_MSGS = ['Loading world…', 'Generating terrain…', 'Planting flowers…', 'Placing blocks…', 'Waking the villagers…', 'Almost ready…'];

  function openSite() {
    gate.classList.add('leaving');
    document.body.classList.remove('gated');
    document.querySelectorAll('[data-gi]').forEach(el => { el.removeAttribute('inert'); delete el.dataset.gi; });
    setTimeout(() => gate.remove(), 650);
    document.dispatchEvent(new CustomEvent('fm:entered'));   // audio.js starts the music here (we have a user click)
    const m = document.getElementById('main'); if (m) m.focus({ preventScroll: true });
  }

  function showStep(id) {
    ['gate-loading', 'gate-verify', 'gate-ok'].forEach(s => { $g(s).hidden = s !== id; });
  }

  function startVerify() {
    if (!G.verify || (G.rememberVerified && sess.get('fm-human') === '1')) { openSite(); return; }
    const ITEMS = [
      ['Diamond', '💎'], ['Sword', '🗡️'], ['Apple', '🍎'], ['Pickaxe', '⛏️'], ['Potion', '🧪'],
      ['Axe', '🪓'], ['Egg', '🥚'], ['Fish', '🐟'], ['Bow', '🏹'], ['Cake', '🎂']
    ];
    const grid = $g('gate-grid'), err = $g('gate-err');
    let shownAt = 0, fails = 0, locked = false, answer = null;

    function round() {
      const pool = ITEMS.slice().sort(() => Math.random() - .5).slice(0, 6);
      answer = pool[Math.floor(Math.random() * pool.length)];
      $g('gate-target').textContent = answer[0];
      grid.innerHTML = pool.map(([name, icon]) =>
        `<button type="button" class="gate-tile" data-name="${name}" aria-label="${name}"><span aria-hidden="true">${icon}</span></button>`).join('');
      shownAt = Date.now();
    }
    function fail(msg) {
      err.textContent = msg; err.hidden = false;
      grid.classList.remove('shake'); void grid.offsetWidth; grid.classList.add('shake');
    }
    grid.addEventListener('click', e => {
      const t = e.target.closest('.gate-tile');
      if (!t || locked) return;
      const tooFast = Date.now() - shownAt < 700;
      if ($g('gate-hp').value || tooFast || t.dataset.name !== answer[0]) {
        fails++;
        if (fails >= 3) {
          locked = true; let n = 5;
          const tick = () => { fail(`Too many tries. Wait ${n}s…`); if (n-- > 0) setTimeout(tick, 1000); else { locked = false; fails = 0; err.hidden = true; round(); } };
          tick();
        } else { fail('That is not it. Try again.'); round(); }
        return;
      }
      err.hidden = true;
      t.classList.add('right');
      sess.set('fm-human', '1');
      setTimeout(() => { showStep('gate-ok'); setTimeout(openSite, 800); }, 250);
    });
    round();
    showStep('gate-verify');
    const first = grid.querySelector('.gate-tile'); if (first) first.focus();
  }

  (function runLoading() {
    const total = Math.max(1, Number(G.loadingSeconds) || 10) * 1000;
    const t0 = performance.now(), fill = $g('gate-fill'), pct = $g('gate-pct'), sec = $g('gate-sec'), msg = $g('gate-msg');
    const bar = gate.querySelector('.gate-bar');
    let lastMsg = -1, finished = false;
    const step = () => {
      const p = Math.min(1, (performance.now() - t0) / total);
      const ease = p;                                     // linear: exactly 10 seconds
      fill.style.transform = `scaleX(${ease})`;
      pct.textContent = Math.floor(ease * 100) + '%';
      bar.setAttribute('aria-valuenow', String(Math.floor(ease * 100)));
      sec.textContent = Math.ceil((1 - p) * total / 1000) + 's';
      const mi = Math.min(LOAD_MSGS.length - 1, Math.floor(p * LOAD_MSGS.length));
      if (mi !== lastMsg) { lastMsg = mi; msg.textContent = LOAD_MSGS[mi]; }
      if (p < 1) requestAnimationFrame(step);
      else if (!finished) { finished = true; startVerify(); }
    };
    requestAnimationFrame(step);
    // requestAnimationFrame pauses in background tabs, so a timer is the safety net
    setTimeout(() => { if (!finished) { finished = true; fill.style.transform = 'scaleX(1)'; pct.textContent = '100%'; sec.textContent = '0s'; startVerify(); } }, total + 150);
  })();

  /* =======================================================
     ROUTER  —  #/staff, #/store … only swaps the visible view
     ======================================================= */
  const views = [...document.querySelectorAll('.view')];
  const viewMap = Object.fromEntries(views.map(v => [v.dataset.view, v]));
  FM.hooks = {};                        // FM.hooks.online = { enter(){}, leave(){} } …
  let current = null;

  const parseRoute = () => {
    const m = location.hash.match(/^#\/([a-z]*)/i);
    const r = m && m[1] ? m[1].toLowerCase() : 'home';
    return viewMap[r] ? r : 'home';
  };

  function show(route, first) {
    if (route === current) return;
    const prev = current;
    if (prev && FM.hooks[prev] && FM.hooks[prev].leave) FM.hooks[prev].leave();
    views.forEach(v => { v.hidden = v.dataset.view !== route; v.classList.remove('enter'); });
    const view = viewMap[route];
    void view.offsetWidth;
    view.classList.add('enter');
    current = page = route;
    document.body.dataset.page = route;
    document.title = view.dataset.title || C.serverName;
    document.querySelectorAll('[data-route]').forEach(a => {
      const on = a.dataset.route === route;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    window.scrollTo({ top: 0, behavior: 'auto' });
    closeMenu(); setPanel(false);
    if (FM.hooks[route] && FM.hooks[route].enter) FM.hooks[route].enter();
    window.dispatchEvent(new CustomEvent('fm:route', { detail: { route, first: !!first } }));
  }
  FM.go = route => { location.hash = route === 'home' ? '#/' : '#/' + route; };
  window.addEventListener('hashchange', () => { if (/^#\//.test(location.hash) || location.hash === '' ) show(parseRoute()); });

  document.addEventListener('click', e => {
    const skip = e.target.closest('[data-skip]');
    if (skip) { e.preventDefault(); const m = document.getElementById('main'); if (m) m.focus(); return; }
    // clicking the link of the page you are already on: just scroll up, no reload
    const a = e.target.closest('a[data-route]');
    if (a && a.dataset.route === current) { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  });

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

  /* ---------- Collapsing navbar (desktop only) ----------
     Scroll down  -> the links fold away into a compact MENU pill.
     Scroll up    -> the links slide back into place.
     Screens 1160px and smaller keep the normal mobile menu. */
  const pill = document.getElementById('menu-pill');
  const panel = document.getElementById('menu-panel');
  const wide = window.matchMedia('(min-width: 1161px)');
  const SHOW_AFTER = 260;         // px from the top before the navbar may collapse
  const DOWN_DIST = 140;          // px you must scroll DOWN (in one go) before it compresses
  const UP_DIST = 70;             // px you must scroll UP before it opens again
  let lastY = window.scrollY, ticking = false, dir = 0, anchor = lastY;

  const setPanel = open => {
    header.classList.toggle('menu-open', open);
    pill.setAttribute('aria-expanded', String(open));
    pill.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  const setCompact = on => {
    if (header.classList.contains('compact') === on) return;
    header.classList.toggle('compact', on);
    setPanel(false);
  };
    const onScroll = () => {
    ticking = false;
    const y = Math.max(0, window.scrollY);
    if (!wide.matches || y < SHOW_AFTER) { setCompact(false); lastY = y; anchor = y; dir = 0; return; }
    const d = y - lastY;
    if (d === 0) return;
    const nd = d > 0 ? 1 : -1;
    if (nd !== dir) { dir = nd; anchor = lastY; }   // direction changed: start measuring again
    lastY = y;
    if (dir === 1 && y - anchor > DOWN_DIST) setCompact(true);
    else if (dir === -1 && anchor - y > UP_DIST) setCompact(false);
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  wide.addEventListener('change', () => { setCompact(false); lastY = window.scrollY; });
  pill.addEventListener('click', e => { e.stopPropagation(); setPanel(!header.classList.contains('menu-open')); });
  panel.addEventListener('click', e => { if (e.target.closest('a')) setPanel(false); });
  document.addEventListener('click', e => { if (!panel.contains(e.target) && !pill.contains(e.target)) setPanel(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && header.classList.contains('menu-open')) { setPanel(false); pill.focus(); } });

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
                <a class="btn btn-ghost btn-sm" href="#/store">Store</a>
              </div>
            </div>
          </div>
          <div>
            <h4>Navigate</h4>
            <div class="footer-links">
              <a href="#/about">About</a>
              <a href="#/howto">How to Play</a>
              <a href="#/store">Store</a>
              <a href="#/vote">Vote</a>
              <a href="#/online">Online</a>
              <a href="#/leaderboards">Leaderboards</a>
              <a href="#/staff">Staff</a>
              <a href="#/chat">Live Chat</a>
            </div>
          </div>
          <div>
            <h4>Support</h4>
            <div class="footer-links">
              <a href="#/rules">Rules</a>
              <a href="#/faq">FAQ</a>
              <a href="/feedback.html">Feedback</a>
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
  /* ---------- Scroll reveal (replays every time) ----------
     Blocks of text, cards and screens glide into place when they scroll into
     view, and reset when they leave, so scrolling up and down plays it again. */
  (() => {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const SEL = [
      '.page-head > *', '.section-title', '.life-intro', '.life-item', '.community',
      '.grid > *', '.champs > *', '.rules > *', '.faq > *', '.step', '.connect-grid > *',
      '.commands-grid > *', '.commands-toolbar', '.edition-tabs', '.tabs', '.lb-tabs', '.lb-table',
      '.tips', '.online-layout > *', '.store-layout > div > *', '.footer-grid > *', '.staff-note',
      '.view > .section > .card', '.view > .section > p', '.view > .section > h2',
      '.about-group', '.about-community'
    ].join(',');
    const SKIP = '.hero, .header, .sidebar, [class*="staff-"], [class*="mc-"], .player, .dock, .loader, .modal';
    const DIRS = [['-80px', '0px', '-2deg'], ['0px', '70px', '0deg'], ['80px', '0px', '2deg'], ['0px', '-46px', '0deg']];
    const seen = new WeakSet();
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        const el = en.target;
        const big = en.intersectionRect.height > window.innerHeight * 0.35;   // very tall blocks
        if (en.isIntersecting && (en.intersectionRatio >= 0.12 || big)) el.classList.add('rv-in');
        else if (!en.isIntersecting) el.classList.remove('rv-in');            // fully out of view: reset
      });
    }, { threshold: [0, 0.05, 0.12, 0.25], rootMargin: '0px 0px -6% 0px' });

    function scan(root) {
      root.querySelectorAll(SEL).forEach(el => {
        if (seen.has(el) || el.closest(SKIP) || el.hidden) return;
        seen.add(el);
        const sibs = el.parentElement ? [...el.parentElement.children] : [el];
        const i = Math.max(0, sibs.indexOf(el));
        const isTitle = el.matches('.section-title, .page-head > *, .life-intro, h2');
        const [x, y, r] = isTitle ? ['-60px', '28px', '0deg'] : DIRS[(i + sibs.length) % 4];
        el.style.setProperty('--rx', x); el.style.setProperty('--ry', y); el.style.setProperty('--rr', r);
        el.style.setProperty('--rd', (Math.min(i, 6) * 0.07).toFixed(2) + 's');
        el.classList.add('rv');
        io.observe(el);
      });
    }
    const start = () => {
      scan(document);
      const main = document.querySelector('main');
      if (main) {
        let queued = false;
        new MutationObserver(() => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; scan(document); }); })
          .observe(main, { childList: true, subtree: true });
      }
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  })();

  /* ---------- Start on the page named in the address ---------- */
  show(parseRoute(), true);
})();
