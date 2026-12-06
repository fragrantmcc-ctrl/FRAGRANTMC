/* =========================================================
   FRAGRANT MC — Staff page
   Builds a small 3D Minecraft character for every staff
   member out of their real skin (pure CSS, no libraries).
   The right arm waves; hovering shows their MOTD.
   Edit staff in assets/js/config.js  (CONFIG.staff)
   ========================================================= */
(() => {
  const C = CONFIG;
  const { esc } = FM;
  const U = 6;                       // screen pixels per Minecraft skin pixel

  /* ---------- one box (cube) with the skin mapped onto its 6 faces ---------- */
  function cube(parent, url, skinH, ox, oy, w, h, d, cls) {
    const c = document.createElement('div');
    c.className = 'mc-cube ' + (cls || '');
    const faces = [
      // x,   y,    texture w,h, transform,                                     shade
      [ox + d,         oy + d, w, h, `translateZ(${d * U / 2}px)`,                   1],
      [ox + 2 * d + w, oy + d, w, h, `rotateY(180deg) translateZ(${d * U / 2}px)`,   .8],
      [ox,             oy + d, d, h, `rotateY(-90deg) translateZ(${w * U / 2}px)`,   .88],
      [ox + d + w,     oy + d, d, h, `rotateY(90deg) translateZ(${w * U / 2}px)`,    .88],
      [ox + d,         oy,     w, d, `rotateX(90deg) translateZ(${h * U / 2}px)`,    1.12],
      [ox + d + w,     oy,     w, d, `rotateX(-90deg) translateZ(${h * U / 2}px)`,   .6]
    ];
    faces.forEach(([x, y, tw, th, tf, shade]) => {
      const f = document.createElement('div');
      f.className = 'mc-face';
      const W = tw * U, H = th * U;
      f.style.cssText =
        `width:${W}px;height:${H}px;margin:${-H / 2}px 0 0 ${-W / 2}px;` +
        `background-image:url("${url}");background-size:${64 * U}px ${skinH * U}px;` +
        `background-position:${-x * U}px ${-y * U}px;transform:${tf};filter:brightness(${shade})`;
      c.appendChild(f);
    });
    parent.appendChild(c);
    return c;
  }

  /* a body part = base box + (optional) overlay box such as hat / jacket */
  function part(parent, url, skinH, spec) {
    const [x, y, w, h, d] = spec.box;
    const p = document.createElement('div');
    p.className = 'mc-part ' + (spec.cls || '');
    p.style.cssText = `left:${x * U}px;top:${y * U}px;width:${w * U}px;height:${h * U}px`;
    cube(p, url, skinH, spec.tex[0], spec.tex[1], w, h, d);
    if (spec.over) cube(p, url, skinH, spec.over[0], spec.over[1], w, h, d, 'ov ' + (spec.hat ? 'hat' : ''));
    parent.appendChild(p);
  }

  function buildFigure(host, url, img, slim) {
    const skinH = 64 * img.naturalHeight / img.naturalWidth;
    const modern = skinH > 48;                 // old 64x32 skins have no left arm/leg or overlays
    const aw = slim ? 3 : 4;
    const mc = document.createElement('div');
    mc.className = 'mc';
    mc.style.cssText = `width:${16 * U}px;height:${32 * U}px`;
    const rot = document.createElement('div');
    rot.className = 'mc-rot';
    mc.appendChild(rot);

    const parts = [
      { box: [4, 0, 8, 8, 8],   tex: [0, 0],   over: [32, 0], hat: true, cls: 'mc-head' },
      { box: [4, 8, 8, 12, 4],  tex: [16, 16], over: modern && [16, 32] },
      { box: [4, 20, 4, 12, 4], tex: [0, 16],  over: modern && [0, 32] },
      { box: [8, 20, 4, 12, 4], tex: modern ? [16, 48] : [0, 16], over: modern && [0, 48] },
      { box: [4 - aw, 8, aw, 12, 4], tex: [40, 16], over: modern && [40, 32], cls: 'mc-arm-r' },
      { box: [12, 8, aw, 12, 4],     tex: modern ? [32, 48] : [40, 16], over: modern && [48, 48], cls: 'mc-arm-l' }
    ];
    parts.forEach(p => part(rot, url, skinH, p));
    host.appendChild(mc);
  }

  /* try each skin source in turn, then fall back to a flat picture */
  function loadSkin(m, host) {
    const enc = encodeURIComponent(m.name);
    const sources = m.skin ? [m.skin] : [
      `https://mc-heads.net/skin/${enc}`,
      `https://minotar.net/skin/${enc}`
    ];
    const next = i => {
      if (i >= sources.length) {
        host.innerHTML = `<img class="mc-flat" src="https://mc-heads.net/body/${enc}/220" alt="${esc(m.name)}">`;
        return;
      }
      const img = new Image();
      img.onload = () => {
        if (img.naturalWidth < 64 || img.naturalHeight < 32) return next(i + 1);
        buildFigure(host, encodeURI(sources[i]), img, !!m.slim);
      };
      img.onerror = () => next(i + 1);
      img.src = sources[i];
    };
    next(0);
  }

  /* ---------- page ---------- */
  const styleFor = r => C.rankStyles[String(r).toUpperCase()] || { color: '#a46bff', hearts: 7 };
  const list = document.getElementById('staff-list');

  if (!C.staff.length) {
    list.innerHTML = '<div class="card staff-empty" style="text-align:center">No staff listed yet. Interested? Apply on our Discord.</div>';
    return;
  }

  list.innerHTML = `<div class="stage-row">${C.staff.map((m, i) => {
    const ranks = (m.ranks && m.ranks.length ? m.ranks : ['STAFF']).map(r => String(r).toUpperCase());
    const main = styleFor(ranks[0]);
    const hearts = Math.max(1, Math.min(10, m.hearts ?? Math.max(...ranks.map(r => styleFor(r).hearts))));
    const motd = m.motd || 'Proud to be part of the FRAGRANT MC community.';
    return `
      <div class="staff-col" tabindex="0" style="--rank:${esc(main.color)};--delay:${(-i * 0.7).toFixed(1)}s"
           aria-label="${esc(m.name)}, ${esc(ranks.join(' and '))}. Message of the day: ${esc(motd)}">
        <div class="np-wrap">
          <div class="staff-motd"><small>Message of the day</small><p>${esc(motd)}</p></div>
          <div class="nameplate">${esc(m.name)}</div>
        </div>
        <div class="mc-stage" data-i="${i}"></div>
        <div class="staff-card">
          <strong>${esc(m.name)}</strong>
          <div class="badges">${ranks.map(r => `<span class="badge" style="--c:${esc(styleFor(r).color)}">${esc(r)}</span>`).join('')}</div>
          <div class="hearts" role="img" aria-label="${hearts} of 10 hearts">${
            Array.from({ length: 10 }, (_, k) => `<span class="${k < hearts ? 'on' : 'off'}">♥</span>`).join('')}</div>
        </div>
        <div class="slab" aria-hidden="true"></div>
      </div>`;
  }).join('')}</div>`;

  list.querySelectorAll('.mc-stage').forEach(host => loadSkin(C.staff[Number(host.dataset.i)], host));
})();
