// Local synthetic event input only.
export function normalizeEvents(events) {
  if (!Array.isArray(events)) throw new TypeError('invalid_detection_events');
  return events.flatMap(event => {
    const at = typeof event?.at === 'string' ? Date.parse(event.at) : NaN;
    const method = event?.method;
    const sub = event?.identity?.sub;
    if (!Number.isFinite(at) || typeof method !== 'string' ||
        typeof sub !== 'string' || !sub.trim()) return [];
    return [{ at, method, identity: { sub } }];
  });
}
export function findBurstRead(events) {
  const groups = new Map();
  for (const event of normalizeEvents(events)) {
    if (event.method !== 'GET') continue;
    const sub = event.identity.sub;
    if (!groups.has(sub)) groups.set(sub, []);
    groups.get(sub).push(event.at);
  }
  for (const [sub, times] of groups) {
    times.sort((a,b) => a-b);
    let left = 0;
    for (let right = 0; right < times.length; right++) {
      while (times[right] - times[left] > 600000) left++;
      if (right - left + 1 > 120) return sub;
    }
  }
  return null;
}
export function detect(events) {
  const subject = findBurstRead(events);
  return subject === null ? { action: 'observe' } : { action: 'propose_revocation', reasonCode: 'burst_read', subject };
}
