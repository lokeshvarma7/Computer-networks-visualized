const PREFIX = 'netviz:';
const listeners = new Set();

function read(key, fallback) {
  try { const raw = localStorage.getItem(PREFIX + key); return raw ? JSON.parse(raw) : fallback; }
  catch { return fallback; }
}
function write(key, value) {
  try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch { /* storage may be unavailable */ }
}

/* ---------- theme ---------- */
export function getTheme() {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}
export function applyTheme(theme, remember = true) {
  document.documentElement.dataset.theme = theme;
  if (remember) { try { localStorage.setItem(PREFIX + 'theme', theme); } catch {} }
  listeners.forEach((fn) => fn(theme));
}
export function initTheme() {
  const saved = read('theme', null);
  const preferred = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  const theme = saved === 'dark' || saved === 'light' ? saved : preferred;
  document.documentElement.dataset.theme = theme;
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (event) => {
    if (read('theme', null) == null) applyTheme(event.matches ? 'dark' : 'light', false);
  });
  return theme;
}
export function toggleTheme() {
  const next = getTheme() === 'dark' ? 'light' : 'dark';
  write('theme', next);
  applyTheme(next, true);
  return next;
}
export function onTheme(fn) { listeners.add(fn); return () => listeners.delete(fn); }

/* ---------- progress ---------- */
let progress = read('progress', { visited: {} });
progress.visited ||= {};

export function getProgress() { return progress; }
export function getVisited(lessonId) { return progress.visited[lessonId] || []; }
export function markVisited(lessonId, step, totalSteps) {
  const list = progress.visited[lessonId] || (progress.visited[lessonId] = []);
  if (step >= 1 && step <= totalSteps && !list.includes(step)) {
    list.push(step); list.sort((a, b) => a - b);
    write('progress', progress);
    window.dispatchEvent(new CustomEvent('nv:progress'));
    return true;
  }
  return false;
}
export function isLessonDone(lessonId, totalSteps) {
  const list = getVisited(lessonId);
  return list.length >= totalSteps;
}
export function resetProgress() {
  progress = { visited: {} };
  write('progress', progress);
  window.dispatchEvent(new CustomEvent('nv:progress'));
}

/* ---------- quiz ---------- */
export function getQuizState() { return read('quiz', { best: 0, answered: {} }); }
export function saveQuizState(state) { write('quiz', state); }

/* ---------- last visited ---------- */
export function getLastLesson() { return read('lastLesson', null); }
export function setLastLesson(lessonId) { write('lastLesson', lessonId); }
