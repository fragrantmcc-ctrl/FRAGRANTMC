import { hashPassword, createSession, json } from '../_lib.js';

export async function onRequestPost({ request, env }) {
  let data;

  try {
    data = await request.json();
  } catch {
    return json({ error: 'Invalid request body' }, 400);
  }

  const { ign, password } = data || {};

  if (typeof ign !== 'string' || typeof password !== 'string') {
    return json({ error: 'IGN and password are required' }, 400);
  }

  const user = await env.DB.prepare(
    'SELECT id, password_hash, salt FROM users WHERE ign = ?'
  ).bind(ign).first();

  if (!user) {
    return json({ error: 'Wrong IGN or password' }, 401);
  }

  const { hash } = await hashPassword(password, user.salt);

  if (hash !== user.password_hash) {
    return json({ error: 'Wrong IGN or password' }, 401);
  }

  const cookie = await createSession(env, user.id);

  return json({ ok: true }, 200, {
    'Set-Cookie': cookie
  });
}