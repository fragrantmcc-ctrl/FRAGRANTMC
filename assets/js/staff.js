/* FRAGRANT MC — Staff directory
   Reads the existing top-level CONFIG object from assets/js/config.js.
   Keep this script loaded AFTER config.js. */
(() => {
  const C = (typeof CONFIG !== 'undefined') ? CONFIG : window.CONFIG;
  const list = document.getElementById('staff-list');
  if (!C || !list) {
    console.error('[FRAGRANT MC] Staff directory: CONFIG or #staff-list was not found.');
    return;
  }

  const esc = window.FM?.esc || (value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char])));

  const rankStyles = C.rankStyles || {};
  const staff = Array.isArray(C.staff) ? C.staff : [];

  const rankColor = rank =>
    rankStyles[String(rank).toUpperCase()]?.color || '#7cffb2';

  if (!staff.length) {
    list.innerHTML = '<div class="staff-empty">No team members are listed yet.</div>';
    return;
  }

  list.innerHTML = staff.map((member, index) => {
    const ranks = (Array.isArray(member.ranks) && member.ranks.length
      ? member.ranks : ['STAFF']).map(rank => String(rank).toUpperCase());

    const primaryRank = ranks[0];
    const name = esc(member.name || 'Staff Member');
    const description = esc(member.motd || 'Proud to be part of the FRAGRANT MC community.');
    const avatar = member.skin || member.avatar ||
      `https://mc-heads.net/avatar/${encodeURIComponent(member.name || '')}/96`;

    return `
      <article class="staff-profile" style="--staff-rank:${esc(rankColor(primaryRank))}">
        <div class="staff-profile-top">
          <span class="staff-index">${String(index + 1).padStart(2, '0')}</span>
          <span class="staff-status"><i></i> Team member</span>
        </div>
        <div class="staff-identity">
          <div class="staff-avatar-wrap">
            <img class="staff-avatar" src="${esc(avatar)}"
                 alt="${name} Minecraft avatar" loading="lazy"
                 decoding="async" width="96" height="96">
          </div>
          <div class="staff-identity-text">
            <h3>${name}</h3>
            <div class="staff-badges">
              ${ranks.map(rank => `<span class="staff-badge">${esc(rank)}</span>`).join('')}
            </div>
          </div>
        </div>
        <div class="staff-profile-rule"></div>
        <p class="staff-motto">“${description}”</p>
        <div class="staff-profile-bottom">
          <span><b></b> FRAGRANT MC TEAM</span>
          <span>${esc(primaryRank)}</span>
        </div>
      </article>`;
  }).join('');
})();
