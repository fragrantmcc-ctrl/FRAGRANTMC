import { getUser, json } from '../_lib.js';

export async function onRequestPost({ request, env }) {
  const user = await getUser(request, env);
  if (!user) return json({ error: 'Please log in first' }, 401);

  const { message } = await request.json();
  if (!message || message.trim().length < 5 || message.length > 2000)
    return json({ error: 'Feedback must be 5-2000 characters' }, 400);

  await env.DB.prepare('INSERT INTO feedback (user_id, message, created_at) VALUES (?, ?, ?)')
    .bind(user.id, message.trim(), Date.now()).run();
  return json({ ok: true });
}
