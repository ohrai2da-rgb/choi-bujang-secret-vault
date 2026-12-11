// Internal resource identifiers; these do not grant access.
export const RESOURCE_IDS = Object.freeze({
  PERSONAL_NOTES: 'personal_notes',
  INSTRUCTOR_NOTICE: 'instructor_notice',
  ALL_NOTES: 'all_notes',
});

export function resourceFor(request) {
  if (request.service !== 'notes') return null;
  const method = request.method;
  const path = request.path;
  if (typeof path !== 'string') return null;
  if (method === 'GET' && path === '/notices' && request.route === 'GET /notices') return RESOURCE_IDS.INSTRUCTOR_NOTICE;
  if (['GET','PUT','DELETE'].includes(method) && /^\/notes\/(?!all$)[A-Za-z0-9-]+$/.test(path) && request.route === method + ' /notes/:id') return RESOURCE_IDS.PERSONAL_NOTES;
  if (method === 'POST' && path === '/notes' && request.route === 'POST /notes') return RESOURCE_IDS.PERSONAL_NOTES;
  return null;
}
