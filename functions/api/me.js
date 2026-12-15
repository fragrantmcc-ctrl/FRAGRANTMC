import { getUser, json } from '../_lib.js';

export async function onRequestGet({ request, env }) {
  const user = await getUser(request, env);
  return user ? json({ ign: user.ign }) : json({ error: 'Not logged in' }, 401);
}
