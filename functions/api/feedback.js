
import { getUser, isAdmin, json } from '../_lib.js';

function isValidObject(data) {
  return data !== null &&
    typeof data === 'object' &&
    !Array.isArray(data);
}

function validateFeedback(data) {
  if (!isValidObject(data)) {
    return { error: 'Invalid request body' };
  }

  const message = typeof data.message === 'string'
    ? data.message.trim()
    : '';

  const rating = Number(data.rating);

  if (message.length < 5 || message.length > 2000) {
    return { error: 'Feedback must be 5–2000 characters' };
  }

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { error: 'Rating must be between 1 and 5' };
  }

  return { message, rating };
}

export async function onRequestGet({ request, env }) {
  const user = await getUser(request, env);
  const admin = isAdmin(user, env);

  const stats = await env.DB.prepare(`
    SELECT
      COUNT(*) AS total,
      COALESCE(AVG(rating), 0) AS average
    FROM feedback
  `).first();

  const { results } = await env.DB.prepare(`
    SELECT
      feedback.id,
      feedback.user_id,
      feedback.message,
      feedback.rating,
      feedback.created_at,
      users.ign,
      users.avatar_url
    FROM feedback
    JOIN users ON users.id = feedback.user_id
    ORDER BY feedback.created_at DESC
    LIMIT 100
  `).all();

  const reviews = results.map(review => ({
    id: review.id,
    message: review.message,
    rating: review.rating,
    created_at: review.created_at,
    ign: review.ign,
    avatar_url: review.avatar_url,
    canEdit: Boolean(user && user.id === review.user_id),
    canDelete: Boolean(
      user && (user.id === review.user_id || admin)
    )
  }));

  return json({
    feedback: reviews,
    stats: {
      total: stats.total,
      average: Math.round(stats.average * 10) / 10
    }
  });
}

export async function onRequestPost({ request, env }) {
  const user = await getUser(request, env);

  if (!user) {
    return json({ error: 'Please log in first' }, 401);
  }

  let data;

  try {
    data = await request.json();
  } catch {
    return json({ error: 'Invalid request body' }, 400);
  }

  const validated = validateFeedback(data);

  if (validated.error) {
    return json({ error: validated.error }, 400);
  }

  await env.DB.prepare(`
    INSERT INTO feedback (user_id, message, rating, created_at)
    VALUES (?, ?, ?, ?)
  `)
    .bind(
      user.id,
      validated.message,
      validated.rating,
      Date.now()
    )
    .run();

  return json({ ok: true }, 201);
}

export async function onRequestPut({ request, env, params }) {
  const user = await getUser(request, env);

  if (!user) {
    return json({ error: 'Please log in first' }, 401);
  }

  const id = Number(params?.id);

  if (!Number.isSafeInteger(id) || id < 1) {
    return json({ error: 'Invalid feedback ID' }, 400);
  }

  let data;

  try {
    data = await request.json();
  } catch {
    return json({ error: 'Invalid request body' }, 400);
  }

  const validated = validateFeedback(data);

  if (validated.error) {
    return json({ error: validated.error }, 400);
  }

  const result = await env.DB.prepare(`
    UPDATE feedback
    SET message = ?, rating = ?
    WHERE id = ? AND user_id = ?
  `)
    .bind(
      validated.message,
      validated.rating,
      id,
      user.id
    )
    .run();

  if (!result.meta.changes) {
    return json({
      error: 'Feedback not found or you do not own it'
    }, 404);
  }

  return json({ ok: true });
}

export async function onRequestDelete({ request, env, params }) {
  const user = await getUser(request, env);

  if (!user) {
    return json({ error: 'Please log in first' }, 401);
  }

  const id = Number(params?.id);

  if (!Number.isSafeInteger(id) || id < 1) {
    return json({ error: 'Invalid feedback ID' }, 400);
  }

  const admin = isAdmin(user, env);

  const result = admin
    ? await env.DB.prepare(
        'DELETE FROM feedback WHERE id = ?'
      ).bind(id).run()
    : await env.DB.prepare(
        'DELETE FROM feedback WHERE id = ? AND user_id = ?'
      ).bind(id, user.id).run();

  if (!result.meta.changes) {
    return json({
      error: 'Feedback not found or you do not have permission'
    }, 404);
  }

  return json({ ok: true });
}
