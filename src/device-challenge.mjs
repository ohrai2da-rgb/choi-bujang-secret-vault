import { randomBytes } from 'node:crypto';

const purposes = new Set(['registration', 'authentication']);

export async function issueChallenge(db, ownerId, purpose) {
  if (!ownerId || !purposes.has(purpose)) throw new Error('INVALID_CHALLENGE_SCOPE');
  const challenge = randomBytes(32).toString('base64url');
  const { data, error } = await db.from('aleph_device_challenges')
    .insert({ owner_id: ownerId, purpose, challenge })
    .select('id,challenge,expires_at').single();
  if (error || !data) throw new Error('CHALLENGE_UNAVAILABLE');
  return data;
}

export async function consumeChallenge(db, ownerId, purpose, id) {
  if (!ownerId || !purposes.has(purpose) || typeof id !== 'string'
      || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return null;
  const now = new Date().toISOString();
  const { data, error } = await db.from('aleph_device_challenges')
    .update({ consumed_at: now }).eq('id', id).eq('owner_id', ownerId)
    .eq('purpose', purpose).is('consumed_at', null).gt('expires_at', now)
    .select('challenge').maybeSingle();
  if (error) throw new Error('CHALLENGE_UNAVAILABLE');
  return data?.challenge ?? null;
}
