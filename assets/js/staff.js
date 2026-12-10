/* FRAGRANT MC — Staff page ("Meet the Staff")
   Reads CONFIG.staff and CONFIG.rankStyles from assets/js/config.js.
   Each member: name, ranks[], motd, and optional status / tz / activity (see config.js).

   Characters are drawn as a front-facing bust (head, body and arms) straight from the
   player's skin, so every card looks the same.

   Per-member options:
     bedrock: true            Bedrock player (names starting with "." are detected automatically)
     gamertag: "Xbox Name"    if their Xbox gamertag differs from the name shown
     slim: true / false       force thin (Alex) or wide (Steve) arms if they look wrong
     skinTexture: "url.png"   use this raw skin PNG (64x64 skin file) instead of looking it up
     skin: "url.png"          use this ready-made picture as-is (old behaviour, no bust drawing)

   Names with no Java account are also tried as Bedrock automatically
   (turn this off with CONFIG.autoDetectBedrock = false). */
(() => {
  const C = (typeof CONFIG !== 'undefined') ? CONFIG : window.CONFIG;
  const list = document.getElementById('staff-list');
  if (!C || !list) return;

  const esc = window.FM?.esc || (v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const styles = C.rankStyles || {};
  const staff = Array.isArray(C.staff) ? C.staff : [];
  const FALLBACK = '#7cffb2';
  const colorOf = r => styles[String(r).toUpperCase()]?.color || FALLBACK;
  const pretty = r => { const k = String(r).toUpperCase(); return styles[k]?.label || (k === 'HEADADMIN' ? 'HeadAdmin' : k.charAt(0) + k.slice(1).toLowerCase()); };
  const STATUS = { online: 'Online', idle: 'Away', dnd: 'Busy', offline: 'Offline' };
  const isBedrockEntry = m => m.bedrock === true || !!m.gamertag || String(m.name || '').startsWith('.');

  /* ----- styles for the bust figure ----- */
  if (!document.getElementById('st-figure-css')) {
    const css = document.createElement('style');
    css.id = 'st-figure-css';
    css.textContent = `
      .st-stage{position:relative;overflow:hidden;min-height:170px}
      .st-stage .st-dot{z-index:3}
      .st-stage .st-figure{position:absolute;left:50%;top:var(--fig-top,7%);height:var(--fig-zoom,118%);width:auto;z-index:1;
        transform:translateX(-50%);image-rendering:pixelated;opacity:0;
        filter:drop-shadow(0 6px 10px rgba(0,0,0,.45));
        transition:opacity .35s ease,transform .3s ease}
      .st-stage .st-figure.is-ready{opacity:1}
      .st-card:hover .st-figure,.st-card:focus-visible .st-figure{transform:translateX(-50%) translateY(-5px) scale(1.03)}
      @media (prefers-reduced-motion:reduce){.st-stage .st-figure{transition:none}}`;
    document.head.appendChild(css);
  }

  /* ----- header stats ----- */
  const roleOrder = Object.keys(styles);
  const usedRoles = [...new Set(staff.flatMap(m => (m.ranks || ['STAFF']).map(r => String(r).toUpperCase())))];
  usedRoles.sort((a, b) => (roleOrder.indexOf(a) + 1 || 99) - (roleOrder.indexOf(b) + 1 || 99));
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  set('st-count', staff.length);
  set('st-roles', usedRoles.length);
  set('st-roles-sub', usedRoles.length > 1 ? `From ${pretty(usedRoles[0])} to ${pretty(usedRoles[usedRoles.length - 1])}` : (usedRoles[0] ? pretty(usedRoles[0]) : ''));
  set('st-lead', `${C.serverName} is supported by owners, developers, moderators, helpers and supporters who keep the world running smoothly.`);

  if (!staff.length) { list.innerHTML = '<div class="st-empty">No team members are listed yet.</div>'; return; }

  list.innerHTML = staff.map((m, i) => {
    const ranks = (Array.isArray(m.ranks) && m.ranks.length ? m.ranks : ['STAFF']).map(r => String(r).toUpperCase());
    const main = ranks[0];
    const name = esc(m.name || 'Staff Member');
    const status = STATUS[m.status] ? m.status : 'online';
    const enc = encodeURIComponent(m.name || 'Steve');
    const activity = m.activity || styles[main]?.activity || 'On the team';
    /* With a ready-made picture (m.skin) show it directly; otherwise draw the bust on a canvas
       and keep the <img> hidden as a last-resort fallback (plain face). */
    const figure = m.skin
      ? `<img class="st-skin" src="${esc(m.skin)}" alt="${name}'s Minecraft skin" loading="lazy" decoding="async">`
      : `<canvas class="st-figure" data-i="${i}" role="img" aria-label="${name}'s Minecraft skin"></canvas>
         <img class="st-skin is-face" alt="${name}'s Minecraft skin" decoding="async" style="display:none" data-avatar="https://mc-heads.net/avatar/${enc}/160">`;
    return `
      <article class="st-card" style="--rank:${esc(colorOf(main))};--i:${i}" tabindex="0">
        <div class="st-stage">
          <span class="st-dot ${status}" title="${STATUS[status]}"><span class="sr-only">${STATUS[status]}</span></span>
          ${figure}
        </div>
        <div class="st-info">
          <h3>${name}</h3>
          <div class="st-roles">${ranks.map(r => `<span class="st-role" style="--c:${esc(colorOf(r))}">${esc(pretty(r))}</span>`).join('')}</div>
          <p>${esc(m.motd || `Proud to be part of the ${C.serverName} team.`)}</p>
          <div class="st-foot">
            <span class="st-act"><i aria-hidden="true">✦</i>${esc(activity)}</span>
            ${m.tz ? `<span class="st-tz"><svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>${esc(m.tz)}</span>` : ''}
          </div>
        </div>
      </article>`;
  }).join('');

  /* ===================== skin lookup ===================== */
  const GEYSER = 'https://api.geysermc.org/v2';
  const CACHE_KEY = 'fm-skins2';
  const cache = (() => { try { return JSON.parse(sessionStorage.getItem(CACHE_KEY) || '{}'); } catch { return {}; } })();
  const saveCache = () => { try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(cache)); } catch { /* storage blocked */ } };

  async function getJSON(url, ms = 7000) {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), ms);
    try {
      const r = await fetch(url, { signal: ctl.signal });
      return { status: r.status, data: r.ok ? await r.json() : null };
    } finally { clearTimeout(t); }
  }

  /* Bedrock skin via GeyserMC: gamertag -> xuid -> texture id (+ whether arms are slim) */
  async function bedrockInfo(gamertag) {
    try {
      const x = await getJSON(`${GEYSER}/xbox/xuid/${encodeURIComponent(gamertag)}`);
      const xuid = x.data?.xuid;
      if (!xuid) return null;
      const s = await getJSON(`${GEYSER}/skin/${xuid}`);
      return s.data?.texture_id ? { id: s.data.texture_id, slim: s.data.is_steve === false } : null;
    } catch { return null; }
  }

  /* true = Java account exists, false = no Java account, null = couldn't tell */
  async function javaExists(name) {
    if (!/^[A-Za-z0-9_]{3,16}$/.test(name)) return false;
    try {
      const r = await getJSON(`https://api.ashcon.app/mojang/v2/user/${encodeURIComponent(name)}`);
      return r.status === 200 ? true : r.status === 404 ? false : null;
    } catch { return null; }
  }

  /* Returns { urls: [skin png urls to try in order], slim: true/false/null } */
  async function resolveSkin(m) {
    const name = String(m.name || 'Steve');
    const javaUrl = `https://mc-heads.net/skin/${encodeURIComponent(name)}`;
    if (m.skinTexture) return { urls: [m.skinTexture], slim: m.slim ?? null };

    const key = name.toLowerCase();
    let info = cache[key];
    if (info === undefined) {
      if (isBedrockEntry(m)) info = await bedrockInfo(m.gamertag || name.replace(/^\./, ''));
      else if (C.autoDetectBedrock !== false && (await javaExists(name)) === false) info = await bedrockInfo(name);
      else info = null;
      cache[key] = info; saveCache();
    }
    if (info?.id) {
      return {
        urls: [`https://textures.minecraft.net/texture/${info.id}`, `https://mc-heads.net/skin/${info.id}`],
        slim: m.slim ?? info.slim
      };
    }
    return { urls: [javaUrl], slim: m.slim ?? null };
  }

  function loadImg(url, cors, ms = 8000) {
    return new Promise((res, rej) => {
      const im = new Image();
      const t = setTimeout(() => { im.src = ''; rej(new Error('timeout')); }, ms);
      if (cors) im.crossOrigin = 'anonymous';
      im.onload = () => { clearTimeout(t); im.naturalWidth ? res(im) : rej(new Error('empty')); };
      im.onerror = () => { clearTimeout(t); rej(new Error('load')); };
      im.src = url;
    });
  }
  /* Try with CORS first (lets us detect slim arms); if the host refuses, load it plainly. */
  async function loadSkin(urls) {
    for (const url of urls) {
      try { return { img: await loadImg(url, true), readable: true }; } catch { /* try plain */ }
      try { return { img: await loadImg(url, false), readable: false }; } catch { /* next url */ }
    }
    throw new Error('no skin');
  }

  /* Slim (Alex) skins leave columns 54-55 of the arm area transparent. */
  function detectSlim(img) {
    try {
      const k = img.naturalWidth / 64;
      if (img.naturalHeight < img.naturalWidth) return false; // old 64x32 skins are always wide
      const c = document.createElement('canvas');
      c.width = img.naturalWidth; c.height = img.naturalHeight;
      const x = c.getContext('2d');
      x.drawImage(img, 0, 0);
      const a = x.getImageData(Math.floor(54 * k), Math.floor(24 * k), Math.ceil(2 * k), 1).data;
      for (let p = 3; p < a.length; p += 4) if (a[p] !== 0) return false;
      return true;
    } catch { return false; }
  }

  /* ===================== 3D bust drawing =====================
     Head, body and both arms are drawn as real 3D boxes, turned slightly to the side and seen
     a little from above (like the reference). Change the angle with
     CONFIG.skinAngle = { yaw: 25, pitch: 12 }  (degrees). */
  const ANG = C.skinAngle || {};
  const YAW = (ANG.yaw ?? 25) * Math.PI / 180;
  const PITCH = (ANG.pitch ?? 12) * Math.PI / 180;
  const U = 14;   // canvas pixels per skin pixel
  const rot = ([x, y, z]) => {
    const x1 = x * Math.cos(YAW) + z * Math.sin(YAW), z1 = -x * Math.sin(YAW) + z * Math.cos(YAW);
    return [x1, y * Math.cos(PITCH) - z1 * Math.sin(PITCH), y * Math.sin(PITCH) + z1 * Math.cos(PITCH)];
  };

  /* Boxes in skin pixels (y up, body bottom at y=0), listed back to front.
     uv = where the part starts on the skin file, ov = its outer layer, g = how far the outer layer sticks out. */
  function partsFor(aw, legacy) {
    return [
      { x0: 4, x1: 4 + aw, y0: 0, y1: 12, z0: -2, z1: 2, w: aw, h: 12, d: 4,
        uv: legacy ? [40, 16] : [32, 48], mirror: legacy, ov: legacy ? null : [48, 48], g: 0.25 },   // far arm
      { x0: -4, x1: 4, y0: 0, y1: 12, z0: -2, z1: 2, w: 8, h: 12, d: 4,
        uv: [16, 16], ov: legacy ? null : [16, 32], g: 0.25 },                                     // body
      { x0: -4, x1: 4, y0: 12, y1: 20, z0: -4, z1: 4, w: 8, h: 8, d: 8,
        uv: [0, 0], ov: [32, 0], g: 0.5 },                                                         // head
      { x0: -4 - aw, x1: -4, y0: 0, y1: 12, z0: -2, z1: 2, w: aw, h: 12, d: 4,
        uv: [40, 16], ov: legacy ? null : [40, 32], g: 0.25 }                                      // near arm
    ];
  }

  /* The visible faces of one box: front, both sides and top (Minecraft skin layout). */
  function facesOf(b, uv, g, mirror) {
    const [u, v] = uv, { w, h, d } = b;
    const X0 = b.x0 - g, X1 = b.x1 + g, Y0 = b.y0 - g, Y1 = b.y1 + g, Z0 = b.z0 - g, Z1 = b.z1 + g;
    let f = [
      { n: [0, 0, 1],  r: [u + d, v + d, w, h],     tl: [X0, Y1, Z1], tr: [X1, Y1, Z1], bl: [X0, Y0, Z1], shade: 0 },
      { n: [-1, 0, 0], r: [u, v + d, d, h],         tl: [X0, Y1, Z0], tr: [X0, Y1, Z1], bl: [X0, Y0, Z0], shade: 0.22 },
      { n: [1, 0, 0],  r: [u + d + w, v + d, d, h], tl: [X1, Y1, Z1], tr: [X1, Y1, Z0], bl: [X1, Y0, Z1], shade: 0.22 },
      { n: [0, 1, 0],  r: [u + d, v, w, d],         tl: [X0, Y1, Z0], tr: [X1, Y1, Z0], bl: [X0, Y1, Z1], shade: -0.06 }
    ];
    if (mirror) { // old 64x32 skins reuse the right arm, flipped
      const L = f[1].r; f[1].r = f[2].r; f[2].r = L;
      f = f.map(x => ({ ...x, tl: x.tr, tr: x.tl, bl: x.bl.map((c, i) => c + x.tr[i] - x.tl[i]) }));
    }
    return f.filter(x => rot(x.n)[2] > 0.01);
  }

  function drawBust(canvas, img, slim) {
    const k = img.naturalWidth / 64;
    const legacy = img.naturalHeight < img.naturalWidth;
    const parts = partsFor(slim ? 3 : 4, legacy);

    // fixed frame (based on wide arms) so every card is framed the same
    const pts = [];
    partsFor(4, false).forEach(b => {
      const g = b.ov ? b.g : 0;
      for (const x of [b.x0 - g, b.x1 + g]) for (const y of [b.y0 - g, b.y1 + g]) for (const z of [b.z0 - g, b.z1 + g]) pts.push(rot([x, y, z]));
    });
    const minX = Math.min(...pts.map(p => p[0])), maxX = Math.max(...pts.map(p => p[0]));
    const minY = Math.min(...pts.map(p => p[1])), maxY = Math.max(...pts.map(p => p[1]));
    const PAD = 0.5;
    canvas.width = Math.round((maxX - minX + PAD * 2) * U);
    canvas.height = Math.round((maxY - minY + PAD) * U);
    const toScreen = p => { const q = rot(p); return [(q[0] - minX + PAD) * U, (maxY - q[1] + PAD) * U]; };

    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const tmp = document.createElement('canvas');
    const tctx = tmp.getContext('2d');

    const drawFace = f => {
      const [sx, sy, sw, sh] = f.r;
      tmp.width = Math.max(1, Math.round(sw * k)); tmp.height = Math.max(1, Math.round(sh * k));
      tctx.imageSmoothingEnabled = false;
      tctx.globalCompositeOperation = 'source-over';
      tctx.clearRect(0, 0, tmp.width, tmp.height);
      tctx.drawImage(img, sx * k, sy * k, sw * k, sh * k, 0, 0, tmp.width, tmp.height);
      if (f.shade) { // darken the sides, lighten the top, only where the skin has pixels
        tctx.globalCompositeOperation = 'source-atop';
        tctx.fillStyle = f.shade > 0 ? `rgba(0,0,0,${f.shade})` : `rgba(255,255,255,${-f.shade})`;
        tctx.fillRect(0, 0, tmp.width, tmp.height);
      }
      const P = toScreen(f.tl), R = toScreen(f.tr), B = toScreen(f.bl);
      const e = 0.012; // tiny overlap so no seams show between faces
      const ex = [(R[0] - P[0]) * (1 + 2 * e), (R[1] - P[1]) * (1 + 2 * e)];
      const ey = [(B[0] - P[0]) * (1 + 2 * e), (B[1] - P[1]) * (1 + 2 * e)];
      const ox = P[0] - (R[0] - P[0] + B[0] - P[0]) * e, oy = P[1] - (R[1] - P[1] + B[1] - P[1]) * e;
      ctx.setTransform(ex[0] / tmp.width, ex[1] / tmp.width, ey[0] / tmp.height, ey[1] / tmp.height, ox, oy);
      ctx.drawImage(tmp, 0, 0);
    };

    for (const b of parts) {
      facesOf(b, b.uv, 0, b.mirror).forEach(drawFace);          // base layer
      if (b.ov) facesOf(b, b.ov, b.g, false).forEach(drawFace); // outer layer
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  function showFace(canvas) {
    const img = canvas.parentElement?.querySelector('img.st-skin');
    canvas.remove();
    if (img && img.dataset.avatar) { img.style.display = ''; img.src = img.dataset.avatar; }
  }

  staff.forEach(async (m, i) => {
    const canvas = list.querySelector(`canvas.st-figure[data-i="${i}"]`);
    if (!canvas) return; // member uses a ready-made picture
    try {
      const skin = await resolveSkin(m);
      const { img, readable } = await loadSkin(skin.urls);
      const slim = typeof skin.slim === 'boolean' ? skin.slim : (readable ? detectSlim(img) : false);
      drawBust(canvas, img, slim);
      canvas.classList.add('is-ready');
    } catch {
      showFace(canvas);
    }
  });
})();
