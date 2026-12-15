/* =========================================================
   FRAGRANT MC — Page scripts
   Everything that used to be inline on each page. All pages
   live in index.html now, so each block just fills its own view.
   Views that need to start/stop work (Online) use FM.hooks.
   ========================================================= */
(() => {
  const C = CONFIG, esc = FM.esc;
  const $ = id => document.getElementById(id);

  /* ======================= HOME ======================= */
  (() => {
    $('copy-port').dataset.copy = String(C.bedrockPort);

    const tabs = [...document.querySelectorAll('.join-tab')];
    const showTab = tab => tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      $(t.getAttribute('aria-controls')).hidden = !on;
    });
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => showTab(t));
      t.addEventListener('keydown', e => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        showTab(next); next.focus();
      });
    });

    /* Hide the floating Copy IP chip while the join panel is on screen */
    const join = document.querySelector('.join');
    if (join && 'IntersectionObserver' in window)
      new IntersectionObserver(([e]) => document.body.classList.toggle('join-visible', e.isIntersecting), { threshold: .6 }).observe(join);

    /* Gentle parallax on the hero landscape */
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const layers = [...document.querySelectorAll('.hero-scene .layer')];
      const hero = document.querySelector('.hero');
      let ticking = false;
      const update = () => {
        const y = Math.min(window.scrollY, hero.offsetHeight);
        layers.forEach(l => l.style.transform = `translateY(${(-y * l.dataset.speed).toFixed(1)}px)`);
        ticking = false;
      };
      window.addEventListener('scroll', () => { if (!ticking && document.body.dataset.page === 'home') { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    }
  })();

  /* ======================= HOW TO PLAY ======================= */
  (() => {
    const box = $('steps');
    /* {ip} = Bedrock address on the Bedrock tab, main address on Java */
    const fill = (t, ed) => String(t)
      .replace(/\{ip\}/g, esc(ed === 'bedrock' ? (C.bedrockAddress || C.serverAddress) : C.serverAddress))
      .replace(/\{port\}/g, esc(C.bedrockPort));

    /* Bedrock steps live here and override config.js. One click per step. */
    const BEDROCK_STEPS = [
      { title: 'Press Play',           text: 'Launch Minecraft: Bedrock Edition and press <b>Play</b>.',                           image: 'assets/images/howto/bedrock-1.png' },
      { title: 'Open Servers',         text: 'After pressing Play, click the <b>Servers</b> tab.',                                 image: 'assets/images/howto/bedrock-2.png' },
      { title: 'Add Server',           text: 'Next, click <b>Add Server</b>.',                                                     image: 'assets/images/howto/bedrock-3.png' },
      { title: 'Enter server details', text: 'Server Name: anything you like. Server Address: <b>{ip}</b>. Port: <b>{port}</b>.', image: 'assets/images/howto/bedrock-4.png' },
      { title: 'Click Add &amp; Play', text: 'Click <b>Add &amp; Play</b>.',                                                       image: 'assets/images/howto/bedrock-5.png' }
    ];

    /* Closing slot after the last step (not numbered). Edit title / text / image here. */
    const WELCOME = {
      title: 'Welcome to the server, yeyy! 🎉',
      text: 'You are in! Explore, build and have fun.',
      image: 'assets/images/howto/welcome.png',
      closing: true
    };

    function render(ed) {
      const base = ed === 'bedrock' ? BEDROCK_STEPS : ((C.howToPlay && C.howToPlay[ed]) || []);
      const steps = [...base, WELCOME];
      let n = 0;
      box.innerHTML = steps.map(s => `
        <article class="card step">
          <figure class="slot">
            <img src="${esc(s.image || '')}" alt="${esc(s.title)} screenshot" loading="lazy">
            <div class="slot-ph"><b>📷 Screenshot slot</b>${C.showSlotHints ? `<small>${esc(s.image || '')}</small>` : ''}</div>
          </figure>
          <div>
            ${s.closing ? '' : `<span class="step-num">${++n}</span>`}
            <h3>${esc(s.title)}</h3>
            <p>${fill(s.text, ed)}</p>
          </div>
        </article>`).join('');
      box.querySelectorAll('.slot img').forEach(img => {
        const done = () => { if (img.naturalWidth) img.parentElement.classList.add('has-img'); };
        if (img.complete) done(); else img.addEventListener('load', done);
      });
    }

    const edTabs = [...document.querySelectorAll('.edition-tabs .tab')];
    const pick = tab => {
      edTabs.forEach(t => { const on = t === tab; t.classList.toggle('active', on); t.setAttribute('aria-selected', String(on)); });
      render(tab.dataset.ed);
    };
    edTabs.forEach(tab => tab.addEventListener('click', () => pick(tab)));

    const addr = document.querySelector('[data-copy-addr]'), port = document.querySelector('[data-copy-port]');
    addr.dataset.copy = C.bedrockAddress; addr.dataset.copyMsg = 'Bedrock address copied!';
    port.dataset.copy = String(C.bedrockPort); port.dataset.copyMsg = 'Bedrock port copied!';

    /* #/howto/bedrock opens the Bedrock tab */
    pick(edTabs.find(t => t.dataset.ed === (/\/bedrock$/i.test(location.hash) ? 'bedrock' : 'java')));
  })();

  /* ======================= VOTE ======================= */
  $('vote-list').innerHTML = C.voteSites.map((v, i) => `
    <article class="card vote-card">
      <div class="vote-num">${i + 1}</div>
      <h3>${esc(v.name)}</h3>
      <p>${esc(v.reward)}</p>
      <a class="btn btn-primary btn-sm" href="${esc(v.url)}" target="_blank" rel="noopener">${esc(v.label || 'Vote now')} ↗</a>
    </article>`).join('');

  /* ======================= COMMANDS ======================= */
  (() => {
    const COMMANDS = [
      { category: 'Starter', command: '/spawn', description: 'Return to server spawn.' },
      { category: 'Starter', command: '/rules', description: 'Read the server rules.' },
      { category: 'Starter', command: '/kit', description: 'View available kits.' },
      { category: 'Starter', command: '/help', description: 'View help topics.' },
      { category: 'Teleportation', command: '/rtp', description: 'Teleport to a random location.' },
      { category: 'Teleportation', command: '/pwarp', description: 'Visit player warps.' },
      { category: 'Teleportation', command: '/tpa', description: 'Request to teleport to a player.' },
      { category: 'Teleportation', command: '/tpaccept', description: 'Accept a teleport request.' },
      { category: 'Teleportation', command: '/tpadeny', description: 'Deny a teleport request.' },
      { category: 'Teleportation', command: '/back', description: 'Return to your previous location, including your death location if supported.' },
      { category: 'Economy', command: '/balance', description: 'Check your money balance.' },
      { category: 'Economy', command: '/pay', description: 'Send money to another player.' },
      { category: 'Economy', command: '/sell', description: 'Use the server selling feature, if enabled.' },
      { category: 'Shops', command: '/shop', description: 'Open the server shop.' },
      { category: 'Shops', command: '/sellgui', description: 'Open the selling GUI.' },
      { category: 'Shops', command: '/scrollshop', description: 'Open the custom enchantment scroll shop.' },
      { category: 'Shops', command: '/ce', description: 'Open the custom enchantment shop.' },
      { category: 'Shops', command: '/claimshop', description: 'Open the claim shop.' },
      { category: 'Shops', command: '/ah', description: 'Browse the player auction house, if enabled.' },
      { category: 'Claims', command: '/trust', description: 'Give another player access to your claim.' },
      { category: 'Claims', command: '/claims', description: 'View claim help.' },
      { category: 'Player settings', command: '/nv', description: 'Toggle night vision, if enabled for players.' },
      { category: 'Player settings', command: '/pvp', description: 'Toggle your PvP setting where supported.' },
      { category: 'Player settings', command: '/settings', description: 'Open the server settings GUI.' },
      { category: 'Social', command: '/msg', description: 'Send a private message.' },
      { category: 'Social', command: '/warp', description: 'View or travel to server warps.' },
      { category: 'Duels', command: '/duel <player>', description: 'Challenge another player to a duel.' },
      { category: 'Duels', command: '/party create', description: 'Create a new party.' },
      { category: 'Duels', command: '/party join <leader>', description: 'Join a party using the party leader\'s name.' },
      { category: 'Duels', command: '/party leave', description: 'Leave your current party.' },
      { category: 'Dungeons', command: '/dungeon open', description: 'Open the dungeon menu.' },
      { category: 'Dungeons', command: '/dungeon join <code>', description: 'Join a dungeon using its code.' },
      { category: 'Dungeons', command: '/dungeon start', description: 'Start the dungeon run.' },
      { category: 'Dungeons', command: '/dungeon exit', description: 'Leave the dungeon you are in.' },
      { category: 'Support', command: '/needstaff', description: 'Request assistance from online staff.' },
      { category: 'Progression', command: '/rank', description: 'Open the grindable ranks menu.' },
      { category: 'Progression', command: '/premranks', description: 'Open the premium ranks menu.' },
      { category: 'Utility', command: '/graves', description: 'Open your graves record or grave menu.' },
      { category: 'Flight', command: '/cflyshop', description: 'Open the claim flight shop.' },
      { category: 'Flight', command: '/tflyshop', description: 'Open the temporary flight shop.' },
      { category: 'Flight', command: '/tempfly', description: 'Use or check your temporary flight.' },
      { category: 'Flight', command: '/cfly', description: 'Toggle flight inside your claim.' }
    ];
    const search = $('command-search'), filter = $('command-filter'), list = $('commands-list'), count = $('command-count'), none = $('no-commands');
    filter.innerHTML += [...new Set(COMMANDS.map(c => c.category))].map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('');

    function render() {
      const term = search.value.trim().toLowerCase(), cat = filter.value;
      const out = COMMANDS.filter(i => (cat === 'all' || i.category === cat) && `${i.command} ${i.description} ${i.category}`.toLowerCase().includes(term));
      list.innerHTML = out.map(i => `
        <article class="card command-card">
          <code>${esc(i.command)}</code>
          <p>${esc(i.description)}</p>
          <span class="command-category">${esc(i.category)}</span>
        </article>`).join('');
      count.textContent = `Showing ${out.length} of ${COMMANDS.length} commands`;
      none.hidden = out.length !== 0;
    }
    search.addEventListener('input', render);
    filter.addEventListener('change', render);
    render();
  })();

  /* ======================= ONLINE ======================= */
  (() => {
    const status = $('server-status'), statusText = $('server-status-text'), count = $('online-count');
    const playerList = $('players'), refreshButton = $('refresh');
    const address = C.serverAddress, javaPort = C.javaPort;
    let timer = null;

    $('server-address').textContent = address;
    $('bedrock-port').textContent = C.bedrockPort;

    const setStatus = (state, message) => { status.classList.remove('online', 'offline', 'checking'); status.classList.add(state); statusText.textContent = message; };
    const showMessage = message => {
      playerList.replaceChildren();
      const span = document.createElement('span'); span.className = 'muted'; span.textContent = message; playerList.appendChild(span);
    };

    function renderPlayers(list, isOnline) {
      playerList.replaceChildren();
      if (!isOnline) return showMessage('No players online.');
      if (!Array.isArray(list) || !list.length) return showMessage('The server is online, but no player names were returned.');
      list.forEach(item => {
        const name = typeof item === 'string' ? item : (item && (item.name_clean || item.name_raw)) || 'Player';
        const chip = document.createElement('span'); chip.className = 'player-chip';
        const avatar = document.createElement('img');
        avatar.src = 'https://mc-heads.net/avatar/' + encodeURIComponent(name) + '/26';
        avatar.alt = ''; avatar.loading = 'lazy'; avatar.onerror = () => avatar.remove();
        const label = document.createElement('span'); label.textContent = name;
        chip.append(avatar, label); playerList.appendChild(chip);
      });
    }

    async function loadStatus(silent) {
      refreshButton.disabled = true;
      if (!silent) {
        refreshButton.textContent = 'Refreshing…';
        setStatus('checking', 'Checking server…');
        count.textContent = '— / —';
        showMessage('Loading player list…');
      }
      try {
        const r = await fetch('https://api.mcstatus.io/v2/status/java/' + encodeURIComponent(address + ':' + javaPort));
        if (!r.ok) throw new Error('Status request failed');
        const d = await r.json();
        if (d.online) {
          setStatus('online', 'FRAGRANT MC is online');
          count.textContent = (d.players?.online ?? 0) + ' / ' + (d.players?.max ?? '—');
          renderPlayers(d.players?.list, true);
        } else {
          setStatus('offline', 'FRAGRANT MC is offline');
          count.textContent = 'Offline';
          renderPlayers([], false);
        }
      } catch {
        setStatus('checking', 'Status unavailable');
        count.textContent = '— / —';
        showMessage('Could not retrieve the server status. Please try again.');
      } finally {
        $('last-checked').textContent = 'Last checked: ' + new Date().toLocaleTimeString();
        refreshButton.disabled = false;
        refreshButton.textContent = 'Refresh status ↻';
      }
    }

    refreshButton.addEventListener('click', () => loadStatus());
    $('copy-address').addEventListener('click', () => FM.copy(address, 'Server address copied!'));

    /* Only checks the server while the Online page is open */
    FM.hooks.online = {
      enter() {
        loadStatus();
        clearInterval(timer);
        timer = setInterval(() => { if (!document.hidden && !refreshButton.disabled) loadStatus(true); }, 30000);
      },
      leave() { clearInterval(timer); timer = null; }
    };
    if (document.body.dataset.page === 'online') FM.hooks.online.enter();   // opened directly via #/online
  })();
})();
