const enc = new TextEncoder();

const toHex = (buf) =>
  [...new Uint8Array(buf)]
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');

const fromHex = (hex) =>
  Uint8Array.from(hex.match(/../g).map(h => parseInt(h, 16)));

export async function hashPassword(password, saltHex) {
  const salt = saltHex
    ? fromHex(saltHex)
    : crypto.getRandomValues(new Uint8Array(16));

  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );

  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt,
      iterations: 100000,
      hash: 'SHA-256'
    },
    key,
    256
  );

  return {
    hash: toHex(bits),
    salt: toHex(salt)
  };
}

export async function sha256(text) {
  return toHex(
    await crypto.subtle.digest('SHA-256', enc.encode(text))
  );
}

export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...headers
    }
  });

export async function createSession(env, userId) {
  const token = toHex(crypto.getRandomValues(new Uint8Array(32)));
  const expires = Date.now() + 7 * 24 * 3600 * 1000;

  await env.DB.prepare(
    'INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)'
  )
    .bind(await sha256(token), userId, expires)
    .run();

  return `session=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${7 * 24 * 3600}`;
}

export async function getUser(request, env) {
  const match = (request.headers.get('Cookie') || '')
    .match(/(?:^|;\s*)session=([a-f0-9]+)/);

  if (!match) return null;

  return await env.DB.prepare(`
    SELECT
      users.id,
      users.ign,
      users.avatar_url
    FROM sessions
    JOIN users ON users.id = sessions.user_id
    WHERE sessions.token_hash = ?
      AND sessions.expires_at > ?
  `)
    .bind(await sha256(match[1]), Date.now())
    .first();
}

export function isAdmin(user, env) {
  if (!user || !env.ADMIN_IGNS) return false;

  const admins = env.ADMIN_IGNS
    .split(',')
    .map(name => name.trim().toLowerCase())
    .filter(Boolean);

  return admins.includes(user.ign.toLowerCase());
}