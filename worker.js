import * as register from './functions/api/register.js';
import * as login from './functions/api/login.js';
import * as logout from './functions/api/logout.js';
import * as me from './functions/api/me.js';
import * as feedback from './functions/api/feedback.js';

const routes = {
  '/api/register': { POST: register.onRequestPost },
  '/api/login': { POST: login.onRequestPost },
  '/api/logout': { POST: logout.onRequestPost },
  '/api/me': { GET: me.onRequestGet },
  '/api/feedback': { POST: feedback.onRequestPost },
};

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      const route = routes[url.pathname];
      if (!route) return new Response(JSON.stringify({ error: 'Not found' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
      const handler = route[request.method];
      if (!handler) return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers: { 'Content-Type': 'application/json' } });
      try {
        return await handler({ request, env, ctx });
      } catch (e) {
        return new Response(JSON.stringify({ error: 'Server error' }), { status: 500, headers: { 'Content-Type': 'application/json' } });
      }
    }
    return env.ASSETS.fetch(request);
  },
};
