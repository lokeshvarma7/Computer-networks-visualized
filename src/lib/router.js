export function parseRoute(hash = window.location.hash) {
  const clean = String(hash || '').replace(/^#\/?/, '').replace(/[?#].*$/, '').replace(/\/+$/, '');
  if (!clean) return { name: 'home', params: {} };
  if (clean === 'playground') return { name: 'playground', params: {} };
  if (clean === 'exercises') return { name: 'exercises', params: {} };
  if (clean === 'reference') return { name: 'reference', params: {} };
  const [lessonId, stepRaw] = clean.split('/');
  const step = Math.max(1, parseInt(stepRaw, 10) || 1);
  return { name: 'tutorials', params: { lessonId, step } };
}
export function navigate(hash) {
  if (window.location.hash === hash) { window.dispatchEvent(new HashChangeEvent('hashchange')); return; }
  window.location.hash = hash;
}
export function lessonHash(lessonId, step = 1) { return `#/${lessonId}/${step}`; }
