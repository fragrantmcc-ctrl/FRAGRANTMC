import { hashPassword, createSession, json } from '../_lib.js';

export async function onRequestPost({ request, env }) {
  let data;

  try {
    data = await request.json();
  } catch {
    return json({ error: 'Invalid request body' }, 400);
  }

  const { ign, password, confirm } = data || {};

  if (!/^[A-Za-z0-9_]{3,16}$/.test(ign || ''))
    return json({ error: 'Invalid IGN (3-16 letters, numbers, _)' }, 400);

  if (typeof password !== 'string' || password.length < 8)
    return json({ error: 'Password must be at least 8 characters' }, 400);

  if (password !== confirm)
    return json({ error: 'Passwords do not match' }, 400);

  const { hash, salt } = await hashPassword(password);

  try {
    const res = await env.DB.prepare(
      'INSERT INTO users (ign, password_hash, salt, created_at) VALUES (?, ?, ?, ?)'
    ).bind(ign, hash, salt, Date.now()).run();

    const cookie = await createSession(env, res.meta.last_row_id);

    return json({ ok: true }, 200, {
      'Set-Cookie': cookie
    });
  } catch (error) {
    console.error('Registration error:', error);

    if (error.message?.toLowerCase().includes('unique')) {
      return json({ error: 'That IGN is already registered' }, 409);
    }

    return json({ error: 'Could not create account' }, 500);
  }
}