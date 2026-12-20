import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import './styles/tokens.css';
import './styles/app.css';
import './styles/scenes.css';
import './styles/pages.css';

import { icon } from './lib/icons.js';
import { escapeHtml } from './lib/text.js';
import { initTheme, toggleTheme, onTheme, getLastLesson } from './lib/store.js';
import { parseRoute, navigate, lessonHash } from './lib/router.js';
import { lessons, chapters, getLesson, totalSteps, kindLabels } from './data/index.js';
import { tutorialsView } from './views/tutorials.js';
import { playgroundView } from './views/playground.js';
import { exercisesView } from './views/exercises.js';
import { referenceView } from './views/reference.js';

const app = document.getElementById('app');
initTheme();

const brandLogo = `<svg class="brand__logo" width="34" height="34" viewBox="0 0 40 40" fill="none" aria-hidden="true">
  <path d="M20 2.4 35.4 11.4v17.2L20 37.6 4.6 28.6V11.4z" fill="var(--accent-wash-2)" stroke="var(--accent-strong)" stroke-width="1.9" stroke-linejoin="round"/>
  <path d="M20 11.5 12 25.5m8-14 8 14M12 25.5h16" stroke="var(--accent-strong)" stroke-width="1.7" stroke-linecap="round"/>
  <circle cx="20" cy="10.6" r="3.2" fill="var(--accent-strong)"/>
  <circle cx="11.5" cy="26.4" r="2.7" fill="var(--blue)"/>
  <circle cx="28.5" cy="26.4" r="2.7" fill="var(--green)"/>
</svg>`;

const navItems = [
  { id: 'tutorials', label: 'Tutorials', icon: 'book-open', hash: lessonHash(lessons[0].id, 1) },
  { id: 'playground', label: 'Playground', icon: 'braces', hash: '#/playground' },
  { id: 'exercises', label: 'Exercises', icon: 'layers', hash: '#/exercises' },
  { id: 'reference', label: 'Reference', icon: 'compass', hash: '#/reference' }
];

app.innerHTML = `
  <header class="header">
    <button type="button" class="tool-btn menu-btn" data-action="menu" aria-label="Open course menu">${icon('menu', { size: 19 })}</button>
    <a class="brand" href="${lessonHash(lessons[0].id, 1)}" data-nav="${lessonHash(lessons[0].id, 1)}" aria-label="Net Visualized home">
      ${brandLogo}
      <span class="brand__text"><strong>Net Visualized</strong><small>Computer Networking Concepts</small></span>
    </a>
    <nav class="topnav" aria-label="Primary">
      ${navItems.map((item) => `<a class="topnav__item" href="${item.hash}" data-nav="${item.hash}" data-view="${item.id}">${icon(item.icon, { size: 16 })}<span>${item.label}</span></a>`).join('')}
    </nav>
    <div class="header__tools">
      <button type="button" class="search" data-action="search" aria-label="Search">${icon('search', { size: 16 })}<span class="search__hint">Search lessons, concepts, pages…</span><kbd>Ctrl K</kbd></button>
      <button type="button" class="tool-btn theme-btn" data-action="theme" aria-label="Switch theme"></button>
    </div>
  </header>
  <div class="menu-veil" data-action="menu-close"></div>
  <div id="view-root"></div>`;

const viewRoot = document.getElementById('view-root');
const views = { tutorials: tutorialsView, playground: playgroundView, exercises: exercisesView, reference: referenceView };

let activeName = null;
let activeView = null;
let finder = null;
let finderInput = null;
let finderList = null;
let finderResults = [];
let finderSelected = 0;

const kindIcon = {
  concept: 'lightbulb', how: 'zap', depth: 'layers', example: 'compass',
  tradeoff: 'swap', problem: 'alert', recap: 'flag'
};
const chapterIcon = Object.fromEntries(chapters.map((c) => [c.id, c.icon]));

function updateThemeButton() {
  const btn = app.querySelector('.theme-btn');
  const dark = document.documentElement.dataset.theme === 'dark';
  btn.innerHTML = icon(dark ? 'sun' : 'moon', { size: 18 });
  btn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
}
onTheme(updateThemeButton);
updateThemeButton();

function updateNav(route) {
  app.querySelectorAll('.topnav__item').forEach((el) => {
    el.classList.toggle('is-active', el.dataset.view === route.name);
    if (el.dataset.view === route.name) el.setAttribute('aria-current', 'page');
    else el.removeAttribute('aria-current');
  });
  const lesson = route.name === 'tutorials' ? getLesson(route.params.lessonId) : null;
  const titles = {
    tutorials: lesson ? `${lesson.title} · Net Visualized` : 'Net Visualized',
    playground: 'Packet Lab · Net Visualized',
    exercises: 'Exercises · Net Visualized',
    reference: 'Reference · Net Visualized'
  };
  document.title = titles[route.name] || 'Net Visualized';
}

function closeMenu() {
  app.classList.remove('is-menu-open');
}

function routeChanged() {
  const route = parseRoute();
  if (route.name === 'home') {
    const last = getLastLesson();
    navigate(lessonHash(getLesson(last)?.id || lessons[0].id, 1));
    return;
  }
  if (route.name !== activeName) {
    if (activeView?.destroy) activeView.destroy();
    viewRoot.innerHTML = '';
    activeName = route.name;
    app.dataset.view = route.name;
    activeView = views[route.name] || views.tutorials;
    activeView.mount(viewRoot, route);
  } else if (activeView?.update) {
    activeView.update(route);
  }
  closeMenu();
  updateNav(route);
}

/* ---------- Search palette ---------- */
const searchIndex = [
  { group: 'Pages', title: 'Packet Lab', sub: 'Playground · build and send a packet', meta: 'Interactive', hash: '#/playground', icon: 'braces' },
  { group: 'Pages', title: 'Exercises', sub: 'Quiz yourself with instant feedback', meta: '12 questions', hash: '#/exercises', icon: 'layers' },
  { group: 'Pages', title: 'Reference', sub: 'Ports, prefixes, glossary and commands', meta: 'Cheat sheets', hash: '#/reference', icon: 'compass' },
  ...lessons.map((lesson) => {
    const chapter = chapters.find((c) => c.lessons.some((l) => l.id === lesson.id));
    return {
      group: 'Lessons', title: lesson.title, sub: `${chapter?.title || 'Course'} · ${lesson.summary}`,
      meta: `${lesson.steps.length} steps`, hash: lessonHash(lesson.id, 1), icon: chapterIcon[chapter?.id] || 'book-open'
    };
  }),
  ...lessons.flatMap((lesson) => lesson.steps.map((step, i) => ({
    group: 'Steps', title: step.title, sub: `${lesson.title} · Step ${i + 1}`,
    meta: kindLabels[step.kind] || step.kind, hash: lessonHash(lesson.id, i + 1), icon: kindIcon[step.kind] || 'info'
  })))
];

function searchFor(query) {
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!tokens.length) return searchIndex.slice(0, 16);
  return searchIndex.map((item) => {
    const hay = `${item.title} ${item.sub} ${item.meta}`.toLowerCase();
    let score = 0;
    for (const token of tokens) {
      const pos = hay.indexOf(token);
      if (pos < 0) return null;
      score += (item.title.toLowerCase().startsWith(token) ? 6 : 1) + (pos < 28 ? 2 : 0);
    }
    return { item, score };
  }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 18).map((entry) => entry.item);
}

function renderFinder() {
  if (!finder) return;
  finderResults = searchFor(finderInput.value);
  finderSelected = Math.min(finderSelected, Math.max(0, finderResults.length - 1));
  let html = '';
  let lastGroup = '';
  finderResults.forEach((item, i) => {
    if (item.group !== lastGroup) {
      html += `<div class="finder__section"><span>${escapeHtml(item.group)}</span><span>${item.group === 'Lessons' ? lessons.length + ' lessons' : item.group === 'Steps' ? totalSteps + ' steps' : '3 pages'}</span></div>`;
      lastGroup = item.group;
    }
    html += `<div class="finder__row ${i === finderSelected ? 'is-selected' : ''}" data-i="${i}">
      <span class="finder__tile">${icon(item.icon, { size: 17 })}</span>
      <span class="finder__names"><b>${escapeHtml(item.title)}</b><span>${escapeHtml(item.sub)}</span></span>
      <span class="finder__meta">${escapeHtml(item.meta || '')}</span>
    </div>`;
  });
  finderList.innerHTML = html || `<div class="finder__empty"><b>No results</b>Try “TCP”, “subnet”, “DNS” or “Packet Lab”.</div>`;
  const active = finderList.querySelector('.is-selected');
  if (active) active.scrollIntoView({ block: 'nearest' });
}

function closeFinder() {
  if (finder) finder.remove();
  finder = null;
  finderInput = null;
  finderList = null;
  finderResults = [];
}

function openFinder() {
  if (finder) { closeFinder(); return; }
  finder = document.createElement('div');
  finder.className = 'finder';
  finder.setAttribute('role', 'dialog');
  finder.setAttribute('aria-modal', 'true');
  finder.setAttribute('aria-label', 'Search Net Visualized');
  finder.innerHTML = `
    <div class="finder__panel">
      <div class="finder__field">${icon('search', { size: 19 })}
        <input type="search" placeholder="Search lessons, concepts, pages…" autocomplete="off" aria-label="Search query">
        <button type="button" class="finder__close" data-action="finder-close" aria-label="Close search">${icon('x', { size: 18 })}</button>
      </div>
      <div class="finder__list"></div>
      <div class="finder__foot"><span>Jump straight to any step</span>
        <div class="finder__keys"><span><kbd>↑</kbd><kbd>↓</kbd> navigate</span><span><kbd>↵</kbd> open</span><span><kbd>esc</kbd> close</span></div>
      </div>
    </div>`;
  app.appendChild(finder);
  finderInput = finder.querySelector('input');
  finderList = finder.querySelector('.finder__list');
  finderSelected = 0;
  renderFinder();
  finderInput.focus();
  finderInput.select();
  finder.addEventListener('input', () => { finderSelected = 0; renderFinder(); });
  finder.addEventListener('click', (event) => {
    if (event.target.closest('[data-action="finder-close"]')) { closeFinder(); return; }
    if (event.target === finder) { closeFinder(); return; }
    const row = event.target.closest('[data-i]');
    if (row) { const item = finderResults[Number(row.dataset.i)]; if (item) { closeFinder(); navigate(item.hash); } }
  });
}

/* ---------- Global events ---------- */
app.addEventListener('click', (event) => {
  const nav = event.target.closest('[data-nav]');
  if (nav) { event.preventDefault(); closeFinder(); navigate(nav.dataset.nav); closeMenu(); return; }
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (action === 'menu') app.classList.toggle('is-menu-open');
  else if (action === 'menu-close') closeMenu();
  else if (action === 'theme') toggleTheme();
  else if (action === 'search') openFinder();
});

document.addEventListener('keydown', (event) => {
  const key = event.key;
  if ((event.ctrlKey || event.metaKey) && key.toLowerCase() === 'k') {
    event.preventDefault();
    openFinder();
    return;
  }
  if (finder) {
    if (key === 'Escape') { event.preventDefault(); closeFinder(); }
    else if (key === 'ArrowDown') { event.preventDefault(); finderSelected = Math.min(finderResults.length - 1, finderSelected + 1); renderFinder(); }
    else if (key === 'ArrowUp') { event.preventDefault(); finderSelected = Math.max(0, finderSelected - 1); renderFinder(); }
    else if (key === 'Enter' && finderResults[finderSelected]) {
      event.preventDefault();
      const hash = finderResults[finderSelected].hash;
      closeFinder();
      navigate(hash);
    }
    return;
  }
  if (key === 'Escape' && app.classList.contains('is-menu-open')) { closeMenu(); return; }
  const tag = event.target.tagName;
  const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || event.target.isContentEditable;
  if (typing || event.ctrlKey || event.metaKey || event.altKey) return;
  if (activeName === 'tutorials' && activeView === tutorialsView) {
    if (key === 'ArrowRight') { event.preventDefault(); tutorialsView.goNext(); }
    else if (key === 'ArrowLeft') { event.preventDefault(); tutorialsView.goPrev(); }
    else if (key === ' ' || key === 'Spacebar') {
      if (tutorialsView.static) return;
      event.preventDefault();
      tutorialsView.togglePause();
    } else if (key.toLowerCase() === 'r') { event.preventDefault(); tutorialsView.replay(); }
  }
});

window.addEventListener('hashchange', routeChanged);
routeChanged();