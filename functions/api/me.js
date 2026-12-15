import { getUser, isAdmin, json } from '../_lib.js';

export async function onRequestGet({ request, env }) {
  const user = await getUser(request, env);

  if (!user) {
    return json({ error: 'Not logged in' }, 401);
  }

  return json({
    ign: user.ign,
    avatarUrl: user.avatar_url || null,
    isAdmin: isAdmin(user, env)
  });
}