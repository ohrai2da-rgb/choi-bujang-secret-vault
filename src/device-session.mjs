import { randomBytes, createHash } from 'node:crypto';

const hash = value => createHash('sha256').update(value).digest('hex');
const cookieName = '__Host-aleph-device';

export async function issueDeviceSession(db, ownerId, deviceId) {
  const token = randomBytes(32).toString('base64url');
  const { error } = await db.from('aleph_device_sessions').insert({
    owner_id: ownerId, device_id: deviceId, session_hash: hash(token)
  });
  if (error) throw new Error('DEVICE_SESSION_UNAVAILABLE');
  return cookieName + '=' + token + '; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=900';
}

export async function verifyDeviceSession(db, ownerId, cookieHeader) {
  const token = String(cookieHeader || '').split(';').map(v => v.trim())
    .find(v => v.startsWith(cookieName + '='))?.slice(cookieName.length + 1);
  if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) return false;
  const {data:session,error} = await db.from('aleph_device_sessions')
    .select('device_id').eq('owner_id',ownerId).eq('session_hash',hash(token))
    .is('revoked_at',null).gt('expires_at',new Date().toISOString()).maybeSingle();
  if (error || !session) return false;
  const device = await db.from('aleph_device_approvals').select('id')
    .eq('id',session.device_id).eq('owner_id',ownerId).eq('status','approved').maybeSingle();
  return !device.error && Boolean(device.data);
}
