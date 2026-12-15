/* Fragrant MC - login / create account / suggestions box
 * Drop-in script: add <script src="assets/js/auth.js"></script> before </body>.
 * Talks to your Cloudflare Worker API. Minecraft IGN + password only.
 *
 * Optional hooks in your HTML:
 *   <button id="fmc-auth-btn"></button>   your own Login button (the script fills in its text and clicks)
 *   <div id="fmc-suggestions"></div>      where the suggestion form + list should appear
 * If #fmc-auth-btn is missing, a small floating Login button is added top-right.
 */
(function () {
  'use strict';

  var API = 'https://restless-lab-c6a1.mharjobalmes5.workers.dev';
  var KEY = 'fragrant_auth';
  var session = null; // { ign, token }

  /* ---------- storage ---------- */
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.token && s.ign) session = s;
    } catch (e) {}
  }
  function store() {
    try {
      if (session) localStorage.setItem(KEY, JSON.stringify(session));
      else localStorage.removeItem(KEY);
    } catch (e) {}
  }

  /* ---------- api ---------- */
  function api(path, opts) {
    opts = opts || {};
    var headers = {};
    if (opts.body) headers['Content-Type'] = 'application/json';
    if (session) headers['Authorization'] = 'Bearer ' + session.token;
    return fetch(API + path, {
      method: opts.method || 'GET',
      headers: headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (data) {
        if (!r.ok) {
          var err = new Error(data.error || 'Something went wrong.');
          err.status = r.status;
          throw err;
        }
        return data;
      });
    });
  }
  function errText(e) {
    return e && e.status ? e.message : "Can't reach the server. Please try again later.";
  }

  /* ---------- tiny DOM helper (text only, never innerHTML with user data) ---------- */
  function el(tag, props, kids) {
    var n = document.createElement(tag);
    props = props || {};
    Object.keys(props).forEach(function (k) {
      if (k === 'class') n.className = props[k];
      else if (k === 'text') n.textContent = props[k];
      else n.setAttribute(k, props[k]);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }

  /* ---------- styles ---------- */
  var css = [
    ':root{--fmc-bg:#14161c;--fmc-card:#1d2029;--fmc-line:#2d3140;--fmc-text:#eef0f5;--fmc-dim:#9aa1b2;--fmc-accent:#7ee0a1;--fmc-accent-text:#0d1a12;--fmc-bad:#ff7a7a}',
    '.fmc-float{position:fixed;top:14px;right:14px;z-index:9998}',
    '.fmc-btn{font:600 14px/1 system-ui,sans-serif;background:var(--fmc-accent);color:var(--fmc-accent-text);border:0;border-radius:10px;padding:11px 16px;cursor:pointer}',
    '.fmc-btn:hover{filter:brightness(1.08)}',
    '.fmc-btn[disabled]{opacity:.6;cursor:wait}',
    '.fmc-btn.ghost{background:transparent;color:var(--fmc-text);border:1px solid var(--fmc-line)}',
    '.fmc-overlay{position:fixed;inset:0;background:rgba(0,0,0,.6);display:none;align-items:center;justify-content:center;z-index:9999;padding:16px}',
    '.fmc-overlay.open{display:flex}',
    '.fmc-modal{position:relative;width:100%;max-width:380px;background:var(--fmc-card);color:var(--fmc-text);border:1px solid var(--fmc-line);border-radius:16px;padding:24px;font:15px/1.4 system-ui,sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.5)}',
    '.fmc-modal h3{margin:0 0 14px;font-size:20px}',
    '.fmc-close{position:absolute;top:10px;right:12px;background:none;border:0;color:var(--fmc-dim);font-size:24px;cursor:pointer;line-height:1}',
    '.fmc-tabs{display:flex;gap:6px;margin-bottom:16px}',
    '.fmc-tabs button{flex:1;background:var(--fmc-bg);color:var(--fmc-dim);border:1px solid var(--fmc-line);border-radius:10px;padding:9px;font:600 14px system-ui,sans-serif;cursor:pointer}',
    '.fmc-tabs button.on{color:var(--fmc-text);border-color:var(--fmc-accent)}',
    '.fmc-modal label{display:block;margin:0 0 12px;color:var(--fmc-dim);font-size:13px}',
    '.fmc-modal input,.fmc-box textarea,.fmc-box select{display:block;width:100%;box-sizing:border-box;margin-top:5px;background:var(--fmc-bg);color:var(--fmc-text);border:1px solid var(--fmc-line);border-radius:10px;padding:11px 12px;font:15px system-ui,sans-serif}',
    '.fmc-modal input:focus,.fmc-box textarea:focus,.fmc-box select:focus{outline:2px solid var(--fmc-accent);outline-offset:0}',
    '.fmc-note{color:var(--fmc-dim);font-size:12.5px;margin:2px 0 12px}',
    '.fmc-err{color:var(--fmc-bad);font-size:13.5px;min-height:18px;margin:0 0 10px}',
    '.fmc-modal .fmc-btn{width:100%}',
    '.fmc-box{color:var(--fmc-text);font:15px/1.45 system-ui,sans-serif;max-width:720px;margin:0 auto}',
    '.fmc-box h3{margin:0 0 6px;font-size:22px}',
    '.fmc-form{background:var(--fmc-card);border:1px solid var(--fmc-line);border-radius:14px;padding:16px;margin:14px 0 20px}',
    '.fmc-form textarea{min-height:90px;resize:vertical}',
    '.fmc-row{display:flex;gap:10px;align-items:flex-end;margin-top:10px;flex-wrap:wrap}',
    '.fmc-row label{flex:1;min-width:140px;margin:0;color:var(--fmc-dim);font-size:13px}',
    '.fmc-row .fmc-btn{width:auto;min-width:120px}',
    '.fmc-item{background:var(--fmc-card);border:1px solid var(--fmc-line);border-radius:12px;padding:12px 14px;margin-bottom:10px}',
    '.fmc-item .top{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:4px}',
    '.fmc-item .who{font-weight:700}',
    '.fmc-item .stars{color:var(--fmc-accent);letter-spacing:2px}',
    '.fmc-item .when{color:var(--fmc-dim);font-size:12.5px}',
    '.fmc-item p{margin:0;white-space:pre-wrap;word-wrap:break-word;overflow-wrap:anywhere}',
    '.fmc-dim{color:var(--fmc-dim)}'
  ].join('\n');

  /* ---------- modal ---------- */
  var overlay, modal, authBtns = [];
  var mode = 'login'; // 'login' | 'register'

  function buildModal() {
    overlay = el('div', { 'class': 'fmc-overlay', role: 'dialog', 'aria-modal': 'true' });
    modal = el('div', { 'class': 'fmc-modal' });
    overlay.appendChild(modal);
    overlay.addEventListener('mousedown', function (e) { if (e.target === overlay) closeModal(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });
    document.body.appendChild(overlay);
  }

  function renderModal() {
    modal.textContent = '';
    modal.appendChild(el('button', { 'class': 'fmc-close', 'aria-label': 'Close', text: '×' })).onclick = closeModal;

    if (session) {
      modal.appendChild(el('h3', { text: 'Your account' }));
      modal.appendChild(el('p', { 'class': 'fmc-note', text: 'Logged in as ' + session.ign }));
      var out = modal.appendChild(el('button', { 'class': 'fmc-btn ghost', text: 'Log out' }));
      out.onclick = function () { session = null; store(); closeModal(); refreshAll(); };
      return;
    }

    modal.appendChild(el('h3', { text: mode === 'login' ? 'Login' : 'Create account' }));

    var tabs = modal.appendChild(el('div', { 'class': 'fmc-tabs' }));
    var tLogin = tabs.appendChild(el('button', { type: 'button', 'class': mode === 'login' ? 'on' : '', text: 'Login' }));
    var tReg = tabs.appendChild(el('button', { type: 'button', 'class': mode === 'register' ? 'on' : '', text: 'Create account' }));
    tLogin.onclick = function () { mode = 'login'; renderModal(); };
    tReg.onclick = function () { mode = 'register'; renderModal(); };

    var form = modal.appendChild(el('form', { novalidate: 'novalidate' }));
    var pw2 = null;
    var ign = el('input', { type: 'text', name: 'ign', autocomplete: 'username', maxlength: '17', placeholder: 'Your Minecraft IGN', autocapitalize: 'off', spellcheck: 'false' });
    var pw = el('input', { type: 'password', name: 'password', autocomplete: mode === 'login' ? 'current-password' : 'new-password', maxlength: '72', placeholder: mode === 'login' ? 'Password' : 'At least 6 characters' });
    form.appendChild(el('label', { text: mode === 'login' ? 'IGN' : 'Minecraft IGN' }, [ign]));
    form.appendChild(el('label', { text: 'Password' }, [pw]));
    if (mode === 'register') {
      pw2 = el('input', { type: 'password', name: 'confirm', autocomplete: 'new-password', maxlength: '72', placeholder: 'Type the password again' });
      form.appendChild(el('label', { text: 'Confirm Password' }, [pw2]));
      form.appendChild(el('p', { 'class': 'fmc-note', text: 'Java or Bedrock, premium or cracked. Type your IGN exactly as it shows in-game. Use a password you don’t use in-game. There is no email and no password reset, so remember it.' }));
    }
    var err = form.appendChild(el('p', { 'class': 'fmc-err' }));
    var go = form.appendChild(el('button', { type: 'submit', 'class': 'fmc-btn', text: mode === 'login' ? 'Login' : 'Create account' }));

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      err.textContent = '';
      if (mode === 'register' && pw.value !== pw2.value) {
        err.textContent = 'Passwords do not match.';
        return;
      }
      go.disabled = true;
      api(mode === 'login' ? '/api/login' : '/api/register', {
        method: 'POST',
        body: { ign: ign.value.trim(), password: pw.value }
      }).then(function (d) {
        session = { ign: d.ign, token: d.token };
        store();
        closeModal();
        refreshAll();
      }).catch(function (ex) {
        err.textContent = errText(ex);
      }).then(function () { go.disabled = false; });
    });

    setTimeout(function () { ign.focus(); }, 30);
  }

  function openModal(m) {
    if (m) mode = m;
    renderModal();
    overlay.classList.add('open');
  }
  function closeModal() { overlay.classList.remove('open'); }

  /* ---------- login button(s) ---------- */
  function updateButtons() {
    authBtns.forEach(function (b) { b.textContent = session ? session.ign : 'Login'; });
  }
  function setupButtons() {
    var mine = document.querySelectorAll('#fmc-auth-btn, [data-fmc-auth]');
    if (mine.length) {
      Array.prototype.forEach.call(mine, function (b) { authBtns.push(b); });
    } else {
      var wrap = el('div', { 'class': 'fmc-float' });
      var b = el('button', { 'class': 'fmc-btn', type: 'button' });
      wrap.appendChild(b);
      document.body.appendChild(wrap);
      authBtns.push(b);
    }
    authBtns.forEach(function (b) {
      b.addEventListener('click', function (e) { e.preventDefault(); openModal(); });
    });
    updateButtons();
  }

  /* ---------- feedback widget ---------- */
  var fbRoot = null;

  function stars(n) {
    n = Math.max(0, Math.min(5, n | 0));
    return '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n);
  }

  function renderFeedback() {
    if (!fbRoot) return;
    fbRoot.textContent = '';
    var box = el('div', { 'class': 'fmc-box' });
    box.appendChild(el('h3', { text: 'Suggestions' }));

    if (session) {
      var form = el('form', { 'class': 'fmc-form', novalidate: 'novalidate' });
      form.appendChild(el('div', { 'class': 'fmc-dim', text: 'Posting as ' + session.ign }));
      var ta = el('textarea', { maxlength: '500', placeholder: 'Write your suggestion for the server…' });
      form.appendChild(ta);
      var row = form.appendChild(el('div', { 'class': 'fmc-row' }));
      var send = row.appendChild(el('button', { type: 'submit', 'class': 'fmc-btn', text: 'Submit suggestion' }));
      var err = form.appendChild(el('p', { 'class': 'fmc-err' }));
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        err.textContent = '';
        send.disabled = true;
        api('/api/feedback', { method: 'POST', body: { message: ta.value } })
          .then(function () { ta.value = ''; loadList(list); })
          .catch(function (ex) {
            if (ex.status === 401) { session = null; store(); refreshAll(); return; }
            err.textContent = errText(ex);
          })
          .then(function () { send.disabled = false; });
      });
      box.appendChild(form);
    } else {
      var p = el('p', { 'class': 'fmc-dim', text: 'Log in with your Minecraft IGN to send a suggestion. ' });
      var l = el('button', { type: 'button', 'class': 'fmc-btn', text: 'Login / Create account' });
      l.onclick = function () { openModal(); };
      box.appendChild(p);
      box.appendChild(l);
      box.appendChild(el('div', { style: 'height:18px' }));
    }

    var list = el('div');
    box.appendChild(list);
    fbRoot.appendChild(box);
    loadList(list);
  }

  function loadList(list) {
    api('/api/feedback?limit=30').then(function (items) {
      list.textContent = '';
      if (!items.length) {
        list.appendChild(el('p', { 'class': 'fmc-dim', text: 'No suggestions yet. Be the first!' }));
        return;
      }
      items.forEach(function (it) {
        var top = el('div', { 'class': 'top' }, [
          el('span', { 'class': 'who', text: it.ign }),
          it.rating ? el('span', { 'class': 'stars', text: stars(it.rating) }) : null,
          el('span', { 'class': 'when', text: new Date(it.time).toLocaleDateString() })
        ]);
        list.appendChild(el('div', { 'class': 'fmc-item' }, [top, el('p', { text: it.message })]));
      });
    }).catch(function () {
      list.textContent = '';
      list.appendChild(el('p', { 'class': 'fmc-dim', text: 'Couldn’t load suggestions right now.' }));
    });
  }

  /* ---------- refresh + start ---------- */
  function refreshAll() {
    updateButtons();
    renderFeedback();
  }

  function start() {
    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    load();
    buildModal();
    setupButtons();
    fbRoot = document.getElementById('fmc-suggestions') || document.getElementById('fmc-feedback');
    renderFeedback();

    // check the saved login is still valid
    if (session) {
      api('/api/me').catch(function (e) {
        if (e.status === 401) { session = null; store(); refreshAll(); }
      });
    }
  }

  window.FragrantAuth = {
    open: openModal,
    user: function () { return session ? session.ign : null; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
