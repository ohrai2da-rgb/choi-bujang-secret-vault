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
export function detect(events) {
  normalizeEvents(events);
  return { action: 'observe' };
}
