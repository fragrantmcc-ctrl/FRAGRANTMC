import { getUser, json } from '../_lib.js';

const MAX_SIZE = 2 * 1024 * 1024;
const AVATAR_DOMAIN = 'https://avatars.fragrantmc.fun';

function detectImageType(bytes) {
  // PNG
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) return 'image/png';

  // JPEG
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) return 'image/jpeg';

  // WebP
  if (
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' &&
    String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP'
  ) return 'image/webp';

  return null;
}

export async function onRequestPost({ request, env }) {
  const user = await getUser(request, env);

  if (!user) {
    return json({ error: 'Please log in first' }, 401);
  }

  if (!env.AVATARS) {
    return json({ error: 'Avatar storage is unavailable' }, 500);
  }

  let form;

  try {
    form = await request.formData();
  } catch {
    return json({ error: 'Invalid upload request' }, 400);
  }

  const file = form.get('avatar');

  if (!file || typeof file.arrayBuffer !== 'function') {
    return json({ error: 'Please select an image' }, 400);
  }

  if (file.size <= 0 || file.size > MAX_SIZE) {
    return json({ error: 'Avatar must be between 1 byte and 2 MB' }, 400);
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const contentType = detectImageType(bytes);

  if (!contentType) {
    return json({
      error: 'Only valid PNG, JPG, and WebP images are allowed'
    }, 400);
  }

  const extension = {
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/webp': 'webp'
  }[contentType];

  const key = `avatars/${user.id}/${crypto.randomUUID()}.${extension}`;
  const avatarUrl = `${AVATAR_DOMAIN}/${key}`;

  try {
    await env.AVATARS.put(key, bytes, {
      httpMetadata: {
        contentType,
        cacheControl: 'public, max-age=86400'
      }
    });

    await env.DB.prepare(
      'UPDATE users SET avatar_url = ? WHERE id = ?'
    ).bind(avatarUrl, user.id).run();
  } catch (error) {
    await env.AVATARS.delete(key).catch(() => {});
    console.error('Avatar upload error:', error);

    return json({ error: 'Could not save avatar' }, 500);
  }

  // Remove the previous avatar only if it belongs to this user's R2 path.
  if (user.avatar_url) {
    try {
      const oldUrl = new URL(user.avatar_url);

      if (
        oldUrl.origin === AVATAR_DOMAIN &&
        oldUrl.pathname.startsWith(`/avatars/${user.id}/`)
      ) {
        const oldKey = oldUrl.pathname.slice(1);
        if (oldKey !== key) {
          await env.AVATARS.delete(oldKey);
        }
      }
    } catch (error) {
      console.error('Old avatar cleanup error:', error);
    }
  }

  return json({
    ok: true,
    avatarUrl
  });
}