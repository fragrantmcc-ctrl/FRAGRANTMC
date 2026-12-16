import { DurableObject } from "cloudflare:workers";

const HISTORY = 100;   // messages sent to a new visitor
const KEEP = 1000;     // messages kept in storage

function cors(env) {
  return {
    "Access-Control-Allow-Origin": env.ALLOWED_ORIGIN,
    "Access-Control-Allow-Headers": "Content-Type, X-API-Key",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const stub = env.CHAT.get(env.CHAT.idFromName("main"));

    if (request.method === "OPTIONS") return new Response(null, { headers: cors(env) });

    if (url.pathname === "/ws") {
      if (request.headers.get("Upgrade") !== "websocket") return new Response("Expected websocket", { status: 426 });
      if (request.headers.get("Origin") !== env.ALLOWED_ORIGIN) return new Response("Forbidden", { status: 403 });
      return stub.fetch(request);
    }

    if (url.pathname === "/ingest" && request.method === "POST") {
      if (!env.API_KEY || request.headers.get("X-API-Key") !== env.API_KEY)
        return new Response("Unauthorized", { status: 401 });
      return stub.fetch(request);
    }

    return new Response("Not found", { status: 404 });
  },
};

export class ChatRoom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS messages(
      id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER, server TEXT, name TEXT, uuid TEXT, msg TEXT)`);
  }

  async fetch(request) {
    const url = new URL(request.url);

    if (url.pathname === "/ws") {
      const pair = new WebSocketPair();
      this.ctx.acceptWebSocket(pair[1]);
      const rows = this.sql
        .exec("SELECT ts, server, name, uuid, msg FROM messages ORDER BY id DESC LIMIT ?", HISTORY)
        .toArray().reverse();
      pair[1].send(JSON.stringify({ type: "history", messages: rows }));
      return new Response(null, { status: 101, webSocket: pair[0] });
    }

    // /ingest
    let m;
    try { m = await request.json(); } catch { return new Response("Bad JSON", { status: 400 }); }
    const name = String(m.name ?? "").slice(0, 32);
    const uuid = String(m.uuid ?? "").slice(0, 36);
    const msg = String(m.message ?? "").slice(0, 500);
    const server = String(m.server ?? "").slice(0, 32);
    const ts = Number(m.ts) || Date.now();
    if (!name || !msg) return new Response("Missing fields", { status: 400 });

    this.sql.exec("INSERT INTO messages(ts, server, name, uuid, msg) VALUES(?,?,?,?,?)", ts, server, name, uuid, msg);
    this.sql.exec("DELETE FROM messages WHERE id <= (SELECT MAX(id) FROM messages) - ?", KEEP);

    const payload = JSON.stringify({ type: "message", message: { ts, server, name, uuid, msg } });
    for (const ws of this.ctx.getWebSockets()) {
      try { ws.send(payload); } catch {}
    }
    return new Response("ok");
  }

  webSocketMessage() {}            // visitors can't send anything
  webSocketClose(ws) { try { ws.close(); } catch {} }
}
