import { hashPassword, createSession, json } from '../_lib.js';

export async function onRequestPost({ request, env }) {
  const { ign, password } = await request.json();
  const user = await env.DB.prepare('SELECT * FROM users WHERE ign = ?').bind(ign || '').first();
  if (!user) return json({ error: 'Wrong IGN or password' }, 401);

  const { hash } = await hashPassword(password || '', user.salt);
  if (hash !== user.password_hash) return json({ error: 'Wrong IGN or password' }, 401);

  return json({ ok: true }, 200, { 'Set-Cookie': await createSession(env, user.id) });
}
