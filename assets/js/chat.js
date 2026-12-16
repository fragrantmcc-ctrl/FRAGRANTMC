/* Live chat for the #/chat view. Read-only. Includes its own styles. */
(function () {
  var WS_URL = "wss://chat.fragrantmc.fun/ws";   // <-- your Worker WebSocket URL (keep whatever you already use)

  /* ---------- styles (injected, so style.css / caching can't break them) ---------- */
  var css = `
.card.mc-chat{max-width:860px;margin:0 auto;padding:0;overflow:hidden;border-radius:20px;
  background:#07110e;border:1px solid rgba(126,224,176,.14);box-shadow:0 24px 60px rgba(0,0,0,.4)}
.mc-chat .mc-chat-header{display:flex;align-items:center;gap:14px;padding:18px 22px;
  border-bottom:1px solid rgba(126,224,176,.12);
  background:radial-gradient(120% 160% at 0% 0%,rgba(126,224,176,.12),transparent 60%)}
.mc-chat .mc-chat-header::before{content:"";flex:none;width:42px;height:42px;border-radius:12px;
  background:linear-gradient(#5db84a 0 34%,#8a5a34 34% 100%);
  box-shadow:inset 0 -3px 0 rgba(0,0,0,.25),0 0 0 2px rgba(255,255,255,.85)}
.mc-chat .mc-chat-header>div{flex:1;min-width:0}
.mc-chat .mc-chat-header h2{margin:0;font-size:1.12rem;line-height:1.2}
.mc-chat .mc-chat-header p{margin:3px 0 0;font-size:.82rem;opacity:.6}

.mc-chat .chat-status{margin-left:auto;display:inline-flex;align-items:center;gap:8px;
  padding:6px 13px;border-radius:999px;font-size:.76rem;font-weight:700;white-space:nowrap;
  color:#e0b341;background:rgba(224,179,65,.12);border:1px solid rgba(224,179,65,.3)}
.mc-chat .chat-status-dot{width:8px;height:8px;border-radius:50%;background:currentColor}
.mc-chat .chat-status.live{color:#4cd964;background:rgba(76,217,100,.12);border-color:rgba(76,217,100,.32)}
.mc-chat .chat-status.offline{color:#ff7b72;background:rgba(229,83,75,.12);border-color:rgba(229,83,75,.32)}
.mc-chat .chat-status.live .chat-status-dot{animation:fcbPulse 2s infinite}
@keyframes fcbPulse{0%{box-shadow:0 0 0 0 rgba(76,217,100,.6)}70%{box-shadow:0 0 0 8px rgba(76,217,100,0)}100%{box-shadow:0 0 0 0 rgba(76,217,100,0)}}

.mc-chat .mc-chat-log{height:min(62vh,540px);overflow-y:auto;padding:12px 14px;
  display:flex;flex-direction:column;gap:2px;background:transparent;
  scrollbar-width:thin;scrollbar-color:rgba(126,224,176,.3) transparent}
.mc-chat .chat-row{display:flex;align-items:flex-start;gap:12px;padding:10px 12px;border-radius:12px;
  animation:fcbIn .25s ease-out;transition:background .15s}
.mc-chat .chat-row:hover{background:rgba(255,255,255,.045)}
@keyframes fcbIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.mc-chat .chat-avatar{flex:none;width:38px;height:38px;border-radius:50%;background-repeat:no-repeat;
  image-rendering:pixelated;box-shadow:0 0 0 2px rgba(255,255,255,.85)}
.mc-chat .chat-body{flex:1;min-width:0}
.mc-chat .chat-head{display:flex;align-items:baseline;flex-wrap:wrap;gap:10px}
.mc-chat .chat-name{font-family:"Pixelify Sans","Figtree",system-ui,sans-serif;font-weight:600;
  font-size:1.02rem;letter-spacing:.02em;color:var(--mint,#7ee0b0)}
.mc-chat .chat-meta{margin:0;font-size:.72rem;color:#8b9a94}
.mc-chat .chat-text{margin-top:3px;font-size:.97rem;line-height:1.5;color:#f1f5f3;overflow-wrap:anywhere}
.mc-chat .chat-empty{margin:auto;padding:48px 0;text-align:center;color:#8b9a94}

.mc-chat .mc-chat-footer{display:flex;justify-content:center;flex-wrap:wrap;gap:8px;text-align:center;
  padding:13px 22px;font-size:.76rem;color:#7d8d86;border-top:1px solid rgba(126,224,176,.12)}
.mc-chat .mc-chat-footer span+span::before{content:"·";margin-right:8px}

@media (max-width:560px){
  .mc-chat .mc-chat-header{padding:14px 16px;gap:10px}
  .mc-chat .mc-chat-header p{display:none}
  .mc-chat .chat-row{padding:8px;gap:10px}
  .mc-chat .chat-avatar{width:32px;height:32px}
}
@media (prefers-reduced-motion:reduce){
  .mc-chat .chat-row,.mc-chat .chat-status.live .chat-status-dot{animation:none}
}`;
  var styleEl = document.createElement("style");
  styleEl.id = "fcb-chat-styles";
  styleEl.textContent = css;
  document.head.appendChild(styleEl);

  /* ---------- chat logic ---------- */
  var log = document.getElementById("chat-log");
  var statusEl = document.getElementById("chat-status");
  if (!log || !statusEl) return;

  var started = false, delay = 1000, ws = null;

  function setStatus(state, text) {
    statusEl.className = "chat-status " + state;
    statusEl.textContent = "";
    var dot = document.createElement("span");
    dot.className = "chat-status-dot";
    statusEl.appendChild(dot);
    statusEl.appendChild(document.createTextNode(text));
  }

  /* ---------- avatars ---------- */
  // Built-in pixel face, always underneath, so an avatar is never blank.
  var FALLBACK = "data:image/svg+xml," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" shape-rendering="crispEdges">' +
    '<path fill="#2f6b4c" d="M0 0h8v8H0z"/><path fill="#7ee0b0" d="M1 3h2v1H1zM5 3h2v1H5zM2 6h4v1H2z"/></svg>');
  var bedrockSkins = {};   // xuid -> Promise of texture id

  function layer(el, images, sizes, positions) {
    el.style.backgroundImage = images.map(function (u) { return 'url("' + u + '")'; }).join(",");
    el.style.backgroundSize = sizes.join(",");
    el.style.backgroundPosition = positions.join(",");
  }

  function avatar(m) {
    var el = document.createElement("div");
    el.className = "chat-avatar";
    el.setAttribute("aria-hidden", "true");
    layer(el, [FALLBACK], ["cover"], ["center"]);

    var uuid = String(m.uuid || "").toLowerCase().replace(/-/g, "");
    var name = String(m.name || "");

    if (/^0{16}[0-9a-f]{16}$/.test(uuid)) {            // Bedrock (Floodgate) player
      bedrockAvatar(el, BigInt("0x" + uuid.slice(16)).toString());
    } else if (/^[A-Za-z0-9_]{1,16}$/.test(name)) {    // Java player: look up by name
      layer(el, ["https://mc-heads.net/avatar/" + name + "/48", FALLBACK],
            ["cover", "cover"], ["center", "center"]);
    }
    return el;
  }

  function bedrockAvatar(el, xuid) {
    if (!bedrockSkins[xuid]) {
      bedrockSkins[xuid] = fetch("https://api.geysermc.org/v2/skin/" + xuid)
        .then(function (r) { return r.ok ? r.json() : {}; })
        .then(function (d) { return d.texture_id || null; })
        .catch(function () { delete bedrockSkins[xuid]; return null; });
    }
    bedrockSkins[xuid].then(function (id) {
      if (!id || !/^[0-9a-f]+$/i.test(id)) return;     // no skin stored: keep the pixel face
      var skin = "https://textures.minecraft.net/texture/" + id;
      // crop the hat layer and the face out of the 64x64 skin
      layer(el, [skin, skin, FALLBACK], ["800% 800%", "800% 800%", "cover"],
            ["71.4286% 14.2857%", "14.2857% 14.2857%", "center"]);
    });
  }

  function add(m) {
    var empty = log.querySelector(".chat-empty");
    if (empty) empty.remove();
    var stick = log.scrollTop + log.clientHeight >= log.scrollHeight - 60;

    var row = document.createElement("div");
    row.className = "chat-row";

    var img = avatar(m);

    var body = document.createElement("div");
    body.className = "chat-body";

    var head = document.createElement("div");
    head.className = "chat-head";
    var name = document.createElement("span");
    name.className = "chat-name";
    name.textContent = m.name;                         // textContent = XSS-safe
    var meta = document.createElement("span");
    meta.className = "chat-meta";
    meta.textContent = new Date(m.ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    head.append(name, meta);

    var text = document.createElement("div");
    text.className = "chat-text";
    text.textContent = m.msg;

    body.append(head, text);
    row.append(img, body);
    log.appendChild(row);
    while (log.children.length > 300) log.firstChild.remove();
    if (stick) log.scrollTop = log.scrollHeight;
  }

  function connect() {
    setStatus("connecting", "Connecting...");
    try { ws = new WebSocket(WS_URL); } catch (e) { return retry(); }
    ws.onopen = function () { delay = 1000; setStatus("live", "Live"); };
    ws.onmessage = function (e) {
      var d; try { d = JSON.parse(e.data); } catch (x) { return; }
      if (d.type === "history") {
        log.textContent = "";
        if (!d.messages.length) {
          var empty = document.createElement("div");
          empty.className = "chat-empty";
          empty.textContent = "No messages yet. Say something in game!";
          log.appendChild(empty);
        } else {
          d.messages.forEach(add);
          log.scrollTop = log.scrollHeight;
        }
      } else if (d.type === "message") add(d.message);
    };
    ws.onclose = retry;
  }

  function retry() {
    setStatus("offline", "Reconnecting...");
    setTimeout(connect, delay);
    delay = Math.min(delay * 2, 15000);
  }

  function maybeStart() {
    if (!started && location.hash === "#/chat") { started = true; connect(); }
  }
  window.addEventListener("hashchange", maybeStart);
  maybeStart();
})();
