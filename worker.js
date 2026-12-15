import * as register from './functions/api/register.js';
import * as login from './functions/api/login.js';
import * as logout from './functions/api/logout.js';
import * as me from './functions/api/me.js';
import * as feedback from './functions/api/feedback.js';
import * as avatar from './functions/api/avatar.js';

const ALLOWED_ORIGINS = new Set([
  'https://fragrantmc.fun',
  'https://www.fragrantmc.fun'
]);

const routes = {
  '/api/register': { POST: register.onRequestPost },
  '/api/login': { POST: login.onRequestPost },
  '/api/logout': { POST: logout.onRequestPost },
  '/api/me': { GET: me.onRequestGet },
  '/api/feedback': {
    GET: feedback.onRequestGet,
    POST: feedback.onRequestPost
  },
  '/api/avatar': { POST: avatar.onRequestPost }
};

function corsHeaders(origin) {
  const headers = new Headers();

  if (ALLOWED_ORIGINS.has(origin)) {
    headers.set('Access-Control-Allow-Origin', origin);
    headers.set('Access-Control-Allow-Credentials', 'true');
    headers.set(
      'Access-Control-Allow-Methods',
      'GET, POST, PUT, PATCH, DELETE, OPTIONS'
    );
    headers.set('Access-Control-Allow-Headers', 'Content-Type');
    headers.set('Vary', 'Origin');
  }

  return headers;
}

function addCors(response, origin) {
  const headers = new Headers(response.headers);

  for (const [key, value] of corsHeaders(origin)) {
    headers.set(key, value);
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '';

    if (!url.pathname.startsWith('/api/')) {
      return env.ASSETS.fetch(request);
    }

    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: corsHeaders(origin)
      });
    }

    let route = routes[url.pathname];
    let params = {};

    const feedbackMatch = url.pathname.match(
      /^\/api\/feedback\/([0-9]+)$/
    );

    if (feedbackMatch) {
      params.id = feedbackMatch[1];

      route = {
        PUT: feedback.onRequestPut,
        DELETE: feedback.onRequestDelete
      };
    }

    if (!route) {
      return addCors(
        Response.json({ error: 'Not found' }, { status: 404 }),
        origin
      );
    }

    const handler = route[request.method];

    if (!handler) {
      return addCors(
        Response.json({ error: 'Method not allowed' }, { status: 405 }),
        origin
      );
    }

    try {
      const response = await handler({
        request,
        env,
        ctx,
        params
      });

      return addCors(response, origin);
    } catch (error) {
      console.error('API error:', error);

      return addCors(
        Response.json({ error: 'Server error' }, { status: 500 }),
        origin
      );
    }
  }
};