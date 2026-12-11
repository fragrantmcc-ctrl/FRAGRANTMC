/* =========================================================
   FRAGRANT MC — Audio
   1) Button sound effects (generated with the Web Audio API,
      so there are no sound files to upload)
   2) The background-music panel (bottom-left). Type or click
      /playsound to play and /stop sound to stop. It can be hidden
      to a small ♪ icon. The site is a single page, so the music
      never restarts when you change pages.
   Settings live in assets/js/config.js  (CONFIG.music, CONFIG.sfx)
   ========================================================= */
(() => {
  const C = (typeof CONFIG !== 'undefined' && CONFIG) || {};
  const musicCfg = Object.assign({ enabled: true, volume: 0.35, tracks: [] }, C.music);
  const sfxCfg = Object.assign({ enabled: true, volume: 0.5 }, C.sfx);

  /* Browser storage can be blocked, so every read/write is guarded */
  const local = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };
  const session = {
    get(k, d) { try { const v = JSON.parse(sessionStorage.getItem(k)); return v ?? d; } catch { return d; } },
    set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };

  /* =======================================================
     1) SOUND EFFECTS
     ======================================================= */
  let ctx = null, master = null, noiseBuf = null;
  let sfxOn = local.get('fm-sfx', sfxCfg.enabled !== false);
  let lastHover = 0;

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = sfxCfg.volume;
      master.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.05), ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(type, f0, f1, dur, vol, delay = 0) {
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.03);
  }

  function tick(vol, delay = 0) {
    const src = ctx.createBufferSource();
    const g = ctx.createGain();
    const f = ctx.createBiquadFilter();
    f.type = 'highpass'; f.frequency.value = 2200;
    g.gain.value = vol;
    src.buffer = noiseBuf;
    src.connect(f); f.connect(g); g.connect(master);
    src.start(ctx.currentTime + delay);
  }

  const SOUNDS = {
    hover(p) { tone('sine', 1250 * p, 1500 * p, 0.045, 0.05); },
    click(p) { tone('triangle', 540 * p, 250 * p, 0.09, 0.2); tick(0.05); },
    nav(p)   { tone('sine', 480 * p, 880 * p, 0.12, 0.14); tone('triangle', 880 * p, 1320 * p, 0.1, 0.07, 0.05); tick(0.04); },
    copy(p)  { [660, 880, 1320].forEach((f, i) => tone('sine', f * p, f * p, 0.14, 0.12, i * 0.06)); },
    on(p)    { tone('sine', 523 * p, 523 * p, 0.14, 0.12); tone('sine', 784 * p, 784 * p, 0.2, 0.12, 0.08); },
    off(p)   { tone('sine', 784 * p, 784 * p, 0.12, 0.1); tone('sine', 523 * p, 523 * p, 0.18, 0.1, 0.07); },
    /* Store buttons only: a bright two-note "coin" ping */
    store(p) { tone('square', 988 * p, 988 * p, 0.07, 0.07); tone('square', 1319 * p, 1319 * p, 0.28, 0.07, 0.075); tone('sine', 2637 * p, 2637 * p, 0.3, 0.05, 0.075); tick(0.04); }
  };

  function play(name) {
    if (!sfxOn || !ctx || ctx.state !== 'running') return;
    const fn = SOUNDS[name];
    if (fn) fn(1 + (Math.random() - 0.5) * 0.08);
  }
  window.FMAudio = { play, get sfxOn() { return sfxOn; } };

  /* Browsers only allow sound after the visitor has interacted once */
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev =>
    document.addEventListener(ev, ensureCtx, { passive: true }));

  const SFX_TARGETS = 'a[href], button, summary, [role="button"], .tab, .server-option, select, label.btn';

  document.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse') return;
    const el = e.target.closest(SFX_TARGETS);
    if (!el || el.disabled || el.dataset.nosfx !== undefined || el.contains(e.relatedTarget)) return;
    const now = performance.now();
    if (now - lastHover < 45) return;
    lastHover = now;
    play('hover');
  });

  /* The Store button: any link to #/store, plus the buy buttons on the store page */
  const isStoreEl = el => {
    const a = el.closest('a[href]');
    if (a) return /^#\/store\b/.test(a.getAttribute('href') || '');
    return !!el.closest('[data-add], #checkout, #modal-add');
  };

  document.addEventListener('click', e => {
    const el = e.target.closest(SFX_TARGETS);
    if (!el || el.disabled || el.dataset.nosfx !== undefined) return;
    if (isStoreEl(el)) { play('store'); return; }
    if (el.closest('.js-copy-ip, [data-copy]')) return;          // the copy sound is played by FM.copy
    const link = el.closest('a[href]');
    play(link && !link.target ? 'nav' : 'click');
  });

  /* =======================================================
     2) MUSIC PANEL
     ======================================================= */
  const tracks = (musicCfg.tracks || []).filter(t => t && t.src);
  if (!musicCfg.enabled || !tracks.length) return;

  const prefs = local.get('fm-music-prefs', { vol: musicCfg.volume });
  const ui = local.get('fm-music-ui', { hidden: window.innerWidth < 600 });     // panel hidden → only the ♪ icon shows
  let off = local.get('fm-music-off', false);                                   // visitor typed /stop sound last time
  let index = 0;

  const root = document.createElement('div');
  root.className = 'mp';
  root.id = 'mp';
  root.innerHTML = `
    <button class="mp-fab" id="mp-fab" type="button" aria-label="Show music panel" title="Music" data-nosfx>
      <span class="mp-eq" aria-hidden="true"><i></i><i></i><i></i></span>
      <span class="mp-note" aria-hidden="true">♪</span>
    </button>
    <section class="mp-panel" id="mp-panel" aria-label="Background music">
      <header class="mp-head">
        <span class="mp-eq" aria-hidden="true"><i></i><i></i><i></i></span>
        <div class="mp-titles">
          <strong>Music</strong>
          <small id="mp-track">—</small>
        </div>
        <button class="mp-hide" id="mp-hide" type="button" aria-label="Hide music panel" title="Hide">–</button>
      </header>

      <div class="mp-log" id="mp-log" role="log" aria-live="polite"></div>

      <div class="mp-cmds">
        <button type="button" data-cmd="playsound"><code>/playsound</code><span>Play</span></button>
        <button type="button" data-cmd="stop sound"><code>/stop sound</code><span>Stop</span></button>
        <button type="button" data-cmd="ping" style="grid-column:1 / -1"><code>/ping</code><span>Check your ping</span></button>
      </div>

      <form class="mp-form" id="mp-form" autocomplete="off">
        <span aria-hidden="true">&gt;</span>
        <input id="mp-in" type="text" maxlength="40" spellcheck="false" placeholder="/playsound  /stop sound  /ping" aria-label="Type a music command">
        <button type="submit" aria-label="Send command">↵</button>
      </form>

      <div class="mp-foot">
        <label>Vol <input id="mp-vol" type="range" min="0" max="100" aria-label="Music volume"></label>
        <button type="button" id="mp-sfx" aria-pressed="true">SFX on</button>
      </div>
    </section>`;
  document.body.appendChild(root);
  if (document.body.classList.contains('gated')) { root.setAttribute('inert', ''); root.dataset.gi = '1'; }

  const $ = id => document.getElementById(id);
  const fab = $('mp-fab'), hideBtn = $('mp-hide'), log = $('mp-log'), input = $('mp-in');
  const vol = $('mp-vol'), sfxBtn = $('mp-sfx'), trackName = $('mp-track');

  const audio = new Audio();
  audio.preload = 'auto';
  audio.loop = tracks.length === 1;

  /* ---------- little chat log ---------- */
  function say(text, cls) {
    const line = document.createElement('div');
    line.className = 'mp-line' + (cls ? ' ' + cls : '');
    line.textContent = text;
    log.appendChild(line);
    while (log.children.length > 40) log.firstChild.remove();
    log.scrollTop = log.scrollHeight;
  }

  /* ---------- show / hide ---------- */
  function setHidden(h, focus) {
    ui.hidden = h; local.set('fm-music-ui', ui);
    root.classList.toggle('is-hidden', h);
    fab.setAttribute('aria-expanded', String(!h));
    if (focus) (h ? fab : input).focus({ preventScroll: true });
  }
  hideBtn.addEventListener('click', () => { setHidden(true, true); play('off'); });
  fab.addEventListener('click', () => { setHidden(false, true); play('on'); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !ui.hidden && root.contains(document.activeElement)) setHidden(true, true); });

  /* ---------- audio ---------- */
  function load(i) {
    index = (i + tracks.length) % tracks.length;
    audio.src = tracks[index].src;
    trackName.textContent = tracks[index].title || 'Music';
  }
  function applyVolume() {
    audio.volume = Math.max(0, Math.min(1, prefs.vol));
    vol.value = Math.round(prefs.vol * 100);
  }
  function renderSfx() { sfxBtn.textContent = sfxOn ? 'SFX on' : 'SFX off'; sfxBtn.setAttribute('aria-pressed', String(sfxOn)); }

  function startMusic(quiet) {
    off = false; local.set('fm-music-off', false);
    const p = audio.play();
    if (p && p.catch) p.catch(() => {
      say('Your browser blocked the sound. Click anywhere, then type /playsound.', 'warn');
    });
    if (!quiet) play('on');
  }
  function stopMusic() {
    off = true; local.set('fm-music-off', true);
    audio.pause();
    try { audio.currentTime = 0; } catch {}
  }

  audio.addEventListener('playing', () => { root.classList.add('playing'); say('Now playing: ' + (tracks[index].title || 'Music'), 'ok'); });
  audio.addEventListener('pause', () => root.classList.remove('playing'));
  audio.addEventListener('ended', () => { load(index + 1); audio.play().catch(() => {}); });
  audio.addEventListener('error', () => {
    say('Music file not found: ' + tracks[index].src, 'warn');
    console.warn('[FRAGRANT MC] Music file not found:', tracks[index].src, '— add it to assets/audio/ or edit CONFIG.music in assets/js/config.js');
  });

  /* ---------- commands ---------- */
  function run(raw) {
    const text = raw.trim();
    if (!text) return;
    say('> ' + text, 'me');
    const cmd = text.replace(/^\/+/, '').toLowerCase().replace(/\s+/g, ' ');

    if (cmd === 'playsound' || cmd === 'play sound' || cmd === 'play') {
      if (!audio.paused) { say('The music is already playing.'); return; }
      startMusic();
    } else if (cmd === 'stop sound' || cmd === 'stopsound' || cmd === 'stop') {
      if (audio.paused) { say('The music is already stopped.'); return; }
      stopMusic(); play('off'); say('Music stopped. Type /playsound to play it again.');
    } else if (cmd === 'next' && tracks.length > 1) {
      load(index + 1); startMusic(true);
    } else if (/^volume \d{1,3}$/.test(cmd)) {
      prefs.vol = Math.min(100, Number(cmd.split(' ')[1])) / 100;
      applyVolume(); local.set('fm-music-prefs', prefs); say('Volume set to ' + Math.round(prefs.vol * 100) + '%.');
    } else if (cmd === 'ping') {
      if (typeof window.getPing !== 'function') { say('Ping is not set up.', 'warn'); return; }
      say('Measuring ping…');
      const pending = log.lastChild;
      window.getPing().then(ms => {
        pending.textContent = 'Your ping: ' + ms + ' ms';
        pending.className = 'mp-line ok';
        if (window.pingColor) pending.style.color = window.pingColor(ms);
      }).catch(() => {
        pending.textContent = 'Ping unavailable. Try again later.';
        pending.className = 'mp-line warn';
      });
    } else if (cmd === 'help' || cmd === '?') {
      say('/playsound  – play the music');
      say('/stop sound  – stop the music');
      say('/ping  – check your ping');
      say('/volume <0-100>  – change the volume' + (tracks.length > 1 ? '   /next  – next song' : ''));
    } else {
      say('Unknown command. Try /playsound, /stop sound or /ping.', 'warn');
    }
  }

  $('mp-form').addEventListener('submit', e => { e.preventDefault(); run(input.value); input.value = ''; });
  root.querySelector('.mp-cmds').addEventListener('click', e => {
    const b = e.target.closest('[data-cmd]');
    if (b) run('/' + b.dataset.cmd);
  });
  vol.addEventListener('input', () => { prefs.vol = vol.value / 100; applyVolume(); local.set('fm-music-prefs', prefs); });
  sfxBtn.addEventListener('click', () => {
    sfxOn = !sfxOn; local.set('fm-sfx', sfxOn); renderSfx();
    if (sfxOn) { ensureCtx(); play('click'); }
  });

  /* ---------- start ---------- */
  load(0);
  applyVolume();
  renderSfx();
  setHidden(!!ui.hidden);
  say('Music panel ready. Type /help for commands.');

  /* The visitor just passed the verification (a real click), so the browser lets us start the music now */
  document.addEventListener('fm:entered', () => {
    if (off) { say('Music is off. Type /playsound to turn it on.'); return; }
    startMusic(true);
  }, { once: true });

  window.FMAudio.music = { play: () => run('/playsound'), stop: () => run('/stop sound') };
})();
