/* =========================================================
   FRAGRANT MC — Audio
   1) Button sound effects (generated with the Web Audio API,
      so there are no sound files to upload)
   2) The vinyl music player in the bottom-right corner.
      Music keeps playing between pages in the same tab.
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
    off(p)   { tone('sine', 784 * p, 784 * p, 0.12, 0.1); tone('sine', 523 * p, 523 * p, 0.18, 0.1, 0.07); }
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

  document.addEventListener('click', e => {
    const el = e.target.closest(SFX_TARGETS);
    if (!el || el.disabled || el.dataset.nosfx !== undefined) return;
    const copies = el.closest('.js-copy-ip, [data-copy]');          // the copy sound is played by FM.copy
    const link = el.closest('a[href]');

    /* Same-tab page links: let the sound start before the page changes */
    if (link && !e.defaultPrevented && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      const url = new URL(link.href, location.href);
      const internal = url.origin === location.origin && !link.target && !link.hasAttribute('download');
      const samePage = url.pathname === location.pathname && url.search === location.search;
      if (internal && !samePage && sfxOn && ctx && ctx.state === 'running') {
        e.preventDefault();
        play('nav');
        setTimeout(() => { location.href = link.href; }, 130);
        return;
      }
    }
    if (!copies) play(link && !link.target ? 'nav' : 'click');
  });

  /* =======================================================
     2) MUSIC PLAYER
     ======================================================= */
  const dock = document.getElementById('dock');
  const tracks = (musicCfg.tracks || []).filter(t => t && t.src);
  if (!musicCfg.enabled || !tracks.length || !dock) return;

  const prefs = local.get('fm-music-prefs', { vol: musicCfg.volume, muted: false });
  const live = session.get('fm-music-live', { on: false, t: 0, i: 0, ts: 0 });
  let index = Math.min(live.i || 0, tracks.length - 1);

  const player = document.createElement('div');
  player.className = 'player';
  player.innerHTML = `
    <div class="player-panel" id="player-panel" role="group" aria-label="Music settings">
      <div class="pp-title"><span class="pp-note" aria-hidden="true">♪</span><span id="pp-track"></span></div>
      <label class="pp-row"><span>Music</span><input id="pp-vol" type="range" min="0" max="100" aria-label="Music volume"></label>
      <div class="pp-btns">
        ${tracks.length > 1 ? '<button type="button" id="pp-prev" aria-label="Previous track">⏮</button>' : ''}
        <button type="button" id="pp-mute" aria-pressed="false">Mute</button>
        ${tracks.length > 1 ? '<button type="button" id="pp-next" aria-label="Next track">⏭</button>' : ''}
        <button type="button" id="pp-sfx" aria-pressed="true">SFX on</button>
      </div>
    </div>
    <div class="player-hint" id="player-hint" role="status">🎵 Click the record to play music</div>
    <div class="vinyl-wrap">
      <span class="arm" aria-hidden="true"></span>
      <button class="vinyl" id="vinyl" type="button" aria-label="Play music" aria-pressed="false" data-nosfx>
        <span class="disc"><span class="disc-label"><img src="assets/images/mascot-small.png" alt=""></span></span>
      </button>
      <button class="player-more" id="player-more" type="button" aria-label="Music settings" aria-expanded="false" aria-controls="player-panel">⋯</button>
    </div>`;
  dock.insertBefore(player, dock.firstChild);

  const $ = id => document.getElementById(id);
  const vinyl = $('vinyl'), vol = $('pp-vol'), muteBtn = $('pp-mute'), sfxBtn = $('pp-sfx'), more = $('player-more');
  const trackName = $('pp-track'), hint = $('player-hint');

  const audio = new Audio();
  audio.preload = 'auto';
  audio.loop = tracks.length === 1;

  function applyVolume() {
    audio.volume = prefs.muted ? 0 : Math.max(0, Math.min(1, prefs.vol));
    vol.value = Math.round(prefs.vol * 100);
    muteBtn.textContent = prefs.muted ? 'Unmute' : 'Mute';
    muteBtn.setAttribute('aria-pressed', String(!!prefs.muted));
  }
  function renderSfx() {
    sfxBtn.textContent = sfxOn ? 'SFX on' : 'SFX off';
    sfxBtn.setAttribute('aria-pressed', String(sfxOn));
  }
  function save() {
    session.set('fm-music-live', { on: live.on, t: audio.currentTime || 0, i: index, ts: Date.now() });
  }
  function load(i, startAt = 0) {
    index = (i + tracks.length) % tracks.length;
    audio.src = tracks[index].src;
    trackName.textContent = tracks[index].title || 'Music';
    if (startAt > 0) {
      audio.addEventListener('loadedmetadata', () => {
        const d = audio.duration;
        audio.currentTime = isFinite(d) && d > 0 ? startAt % d : startAt;
      }, { once: true });
    }
  }
  function tryPlay() {
    const p = audio.play();
    if (p && p.catch) p.catch(() => {
      /* Autoplay blocked: start on the visitor's first click or key press */
      const resume = () => { if (live.on && audio.paused) audio.play().catch(() => {}); };
      document.addEventListener('pointerdown', resume, { once: true });
      document.addEventListener('keydown', resume, { once: true });
    });
  }

  audio.addEventListener('playing', () => {
    player.classList.add('playing');
    vinyl.setAttribute('aria-pressed', 'true');
    vinyl.setAttribute('aria-label', 'Pause music');
  });
  audio.addEventListener('pause', () => {
    player.classList.remove('playing');
    vinyl.setAttribute('aria-pressed', 'false');
    vinyl.setAttribute('aria-label', 'Play music');
  });
  audio.addEventListener('ended', () => { load(index + 1); tryPlay(); });
  audio.addEventListener('error', () => {
    console.warn('[FRAGRANT MC] Music file not found:', tracks[index].src, '— add it to assets/audio/ or edit CONFIG.music in assets/js/config.js');
    player.hidden = true;
  });

  vinyl.addEventListener('click', () => {
    hideHint();
    if (audio.paused) { live.on = true; tryPlay(); play('on'); }
    else { live.on = false; audio.pause(); play('off'); }
    save();
  });

  /* Settings panel: opens on hover (mouse) or with the ⋯ button (touch / keyboard) */
  more.addEventListener('click', () => {
    const open = player.classList.toggle('open');
    more.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', e => {
    if (!player.contains(e.target) && player.classList.contains('open')) {
      player.classList.remove('open');
      more.setAttribute('aria-expanded', 'false');
    }
  });
  vol.addEventListener('input', () => { prefs.vol = vol.value / 100; prefs.muted = false; applyVolume(); local.set('fm-music-prefs', prefs); });
  muteBtn.addEventListener('click', () => { prefs.muted = !prefs.muted; applyVolume(); local.set('fm-music-prefs', prefs); });
  sfxBtn.addEventListener('click', () => {
    sfxOn = !sfxOn; local.set('fm-sfx', sfxOn); renderSfx();
    if (sfxOn) { ensureCtx(); play('click'); }
  });
  const prev = $('pp-prev'), next = $('pp-next');
  if (prev) prev.addEventListener('click', () => { load(index - 1); live.on = true; tryPlay(); save(); });
  if (next) next.addEventListener('click', () => { load(index + 1); live.on = true; tryPlay(); save(); });

  /* One-time hint for first-time visitors */
  function hideHint() { hint.classList.remove('show'); local.set('fm-music-hint', true); }
  if (!local.get('fm-music-hint', false) && !live.on) {
    setTimeout(() => { if (audio.paused) hint.classList.add('show'); }, 2500);
    setTimeout(() => hint.classList.remove('show'), 10000);
  }

  /* Keep the song going when moving to another page of the site */
  applyVolume();
  renderSfx();
  const elapsed = live.on && live.ts ? (Date.now() - live.ts) / 1000 : 0;
  load(index, (live.t || 0) + elapsed);
  if (live.on) tryPlay();
  setInterval(() => { if (!audio.paused) save(); }, 1000);
  window.addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
})();
