import { chapters, lessons, getLesson, getLessonIndex, getChapter, nextLesson, prevLesson, totalSteps, kindLabels } from '../data/index.js';
import { icon } from '../lib/icons.js';
import { fmt, escapeHtml } from '../lib/text.js';
import { markVisited, getVisited, isLessonDone, setLastLesson } from '../lib/store.js';
import { lessonHash, navigate } from '../lib/router.js';
import { mountScene } from '../scenes/index.js';

const kindIcon = {
  concept: 'lightbulb', how: 'zap', depth: 'layers', example: 'compass',
  tradeoff: 'swap', problem: 'alert', recap: 'flag'
};
const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let root, els;
let current = { lessonId: null, step: 1 };
let engine = null;
let raf = 0;
let lastFrame = 0;
let clock = 0;
let paused = false;
let isStatic = false;

function tocMarkup() {
  return chapters.map((chapter, ci) => {
    const items = chapter.lessons.map((lesson) => `
      <div class="toc-lesson" data-lesson="${lesson.id}">
        <a href="${lessonHash(lesson.id, 1)}" data-goto="${lessonHash(lesson.id, 1)}">
          <span class="toc-mark">${icon('check', { size: 10, stroke: 3 })}</span>
          <span class="toc-lesson__title">${escapeHtml(lesson.title)}</span>
        </a>
      </div>`).join('');
    return `
      <div class="toc-chapter" data-chapter="${chapter.id}">
        <button type="button" class="toc-chapter__head" aria-expanded="false">
          <span class="toc-chapter__chev">${icon('chevron-right', { size: 14 })}</span>
          <span class="toc-chapter__icon">${icon(chapter.icon, { size: 15 })}</span>
          <span class="toc-chapter__title">${escapeHtml(chapter.title)}<i>${roman[ci] || ci + 1}</i></span>
          <span class="toc-chapter__count">${chapter.lessons.length}</span>
        </button>
        <div class="toc-chapter__body"><div class="toc-chapter__clip"><div class="toc-chapter__lessons">${items}</div></div></div>
      </div>`;
  }).join('');
}

function buildShell() {
  return `
  <div class="workspace">
    <aside class="sidebar" aria-label="Course contents">
      <div class="tree-root">
        <span class="tree-root__icon">${icon('network', { size: 18 })}</span>
        <div><div class="tree-root__title">Net Visualized</div><div class="tree-root__meta">${lessons.length} lessons · ${totalSteps} steps</div></div>
        <button type="button" class="drawer-close" data-action="menu-close" aria-label="Close menu">${icon('x', { size: 18 })}</button>
      </div>
      <nav class="toc" aria-label="Lessons">${tocMarkup()}</nav>
      <div class="course-progress">
        <div class="course-progress__ring">
          <svg width="26" height="26" viewBox="0 0 26 26"><circle cx="13" cy="13" r="11" fill="none" stroke="var(--surface-sunken)" stroke-width="3"/><circle class="progress-arc" cx="13" cy="13" r="11" fill="none" stroke="var(--accent-strong)" stroke-width="3" stroke-linecap="round" stroke-dasharray="69.1" stroke-dashoffset="69.1"/></svg>
          <span class="progress-num">0%</span>
        </div>
        <div class="course-progress__body">
          <div class="course-progress__label"><b>Course progress</b><span class="progress-label">0 / ${totalSteps}</span></div>
          <div class="meter"><i class="progress-meter"></i></div>
        </div>
      </div>
    </aside>
    <div class="menu-veil" data-action="menu-close"></div>
    <main class="lesson">
      <div class="lesson__top">
        <div class="lesson__intro"><h1 class="lesson__title"></h1><p class="lesson__summary"></p></div>
        <div class="crumbs"></div>
      </div>
      <section class="stage" aria-label="Animated lesson diagram">
        <div class="stage__mount"></div>
        <div class="stage__hud">
          <div class="stage__paused">Paused <kbd>Space</kbd></div>
          <button type="button" class="hud-btn" data-action="toggle-play" aria-label="Pause or resume animation"></button>
          <button type="button" class="hud-btn" data-action="replay" aria-label="Replay animation">${icon('replay', { size: 14 })}</button>
        </div>
      </section>
    </main>
    <aside class="rail">
      <article class="card step-card">
        <div class="step-card__head"><span class="kind-pill"></span><span class="step-card__count"></span></div>
        <div class="step-card__view"><div class="step-card__content"></div></div>
      </article>
      <article class="card goals-card">
        <div class="goals-head"><div class="goals-title">${icon('target', { size: 17 })} Learning goals</div><span class="goals-count"></span></div>
        <div class="goals-list"></div>
      </article>
    </aside>
    <div class="lessonbar">
      <div class="lessonbar__meta">
        <span class="lessonbar__icon">${icon('layers', { size: 18 })}</span>
        <span class="lessonbar__meta-text"><span class="lessonbar__meta-title"></span><span class="lessonbar__meta-sub"></span></span>
      </div>
      <div class="stepper"></div>
      <div class="stepper__nav">
        <button type="button" class="nav-btn" data-action="prev" aria-label="Previous step">${icon('arrow-left', { size: 16 })}</button>
        <button type="button" class="nav-btn nav-btn--primary" data-action="next"></button>
      </div>
    </div>
  </div>`;
}

function renderBlock(block) {
  if (!block) return '';
  switch (block.type) {
    case 'callout': {
      const tone = block.tone || 'insight';
      const name = { insight: 'sparkles', tip: 'lightbulb', warn: 'alert', note: 'info' }[tone] || 'sparkles';
      return `<div class="callout" data-tone="${escapeHtml(tone)}"><span class="callout__icon">${icon(name, { size: 14 })}</span><div>${fmt(block.text)}</div></div>`;
    }
    case 'checklist':
      return `<ul class="checklist" ${block.tone ? `data-tone="${escapeHtml(block.tone)}"` : ''}>${(block.items || []).map((item) => `<li>${fmt(item)}</li>`).join('')}</ul>`;
    case 'table':
      return `<div class="table-wrap"><table class="step-table"><thead><tr>${(block.head || []).map((h) => `<th>${fmt(h)}</th>`).join('')}</tr></thead><tbody>${(block.rows || []).map((row) => `<tr>${row.map((cell) => `<td>${fmt(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    case 'compare':
      return `<div class="compare">${(block.cols || []).map((col) => `<div class="compare__col"><h4>${fmt(col.title)}</h4><ul>${(col.items || []).map((item) => `<li>${fmt(item)}</li>`).join('')}</ul></div>`).join('')}</div>`;
    case 'code': {
      const lines = block.lines || String(block.code || '').split('\n');
      return `<pre class="codeblock" ${block.lang ? `data-lang="${escapeHtml(block.lang)}"` : ''}><code>${lines.map((line) => {
        const trimmed = line.trimStart();
        const text = escapeHtml(line);
        return trimmed.startsWith('//') || trimmed.startsWith('#') ? `<span class="c-comment">${text}</span>` : text;
      }).join('\n')}</code></pre>`;
    }
    case 'formula':
      return `<div class="formula">${fmt(block.text)}${block.note ? `<small>${fmt(block.note)}</small>` : ''}</div>`;
    case 'terms':
      return `<dl class="terms">${(block.items || []).map((item) => `<div><dt>${fmt(item.term)}</dt><dd>${fmt(item.text)}</dd></div>`).join('')}</dl>`;
    case 'seq':
      return `<ol class="seq">${(block.items || []).map((item) => `<li>${fmt(item)}</li>`).join('')}</ol>`;
    default:
      return block.text ? `<div class="callout" data-tone="note">${fmt(block.text)}</div>` : '';
  }
}

function refreshToc(lesson) {
  if (!els) return;
  const chapter = getChapter(lesson.id);
  root.querySelectorAll('.toc-chapter').forEach((el) => {
    const open = el.dataset.chapter === chapter?.id;
    el.classList.toggle('is-open', open);
    el.querySelector('.toc-chapter__head')?.setAttribute('aria-expanded', String(open));
  });
  root.querySelectorAll('.toc-lesson').forEach((el) => {
    const id = el.dataset.lesson;
    const item = getLesson(id);
    el.classList.toggle('is-current', id === lesson.id);
    el.classList.toggle('is-done', Boolean(item && isLessonDone(id, item.steps.length) && id !== lesson.id));
  });
}

function refreshProgress() {
  if (!els) return;
  let done = 0;
  lessons.forEach((lesson) => { done += getVisited(lesson.id).length; });
  const pct = Math.round((done / totalSteps) * 100);
  els.progressMeter.style.width = pct + '%';
  els.progressArc.setAttribute('stroke-dashoffset', String(69.1 * (1 - pct / 100)));
  els.progressNum.textContent = pct + '%';
  els.progressLabel.textContent = `${done} / ${totalSteps}`;
}

function stopLoop() {
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
  lastFrame = 0;
}

function frame(ts) {
  if (!engine) return;
  if (!lastFrame) lastFrame = ts;
  const dt = Math.min(0.06, (ts - lastFrame) / 1000);
  lastFrame = ts;
  if (!paused) {
    clock += dt;
    try { engine.update(clock); } catch { /* a bad frame should not kill navigation */ }
  }
  raf = requestAnimationFrame(frame);
}

function updateHud() {
  if (!els) return;
  els.stage.classList.toggle('is-paused', paused);
  els.stage.classList.toggle('is-static', isStatic);
  els.togglePlay.innerHTML = icon(paused ? 'play' : 'pause', { size: 14 });
  els.togglePlay.setAttribute('aria-label', paused ? 'Resume animation' : 'Pause animation');
}

function mountCurrentScene(lesson, step) {
  stopLoop();
  const spec = step.scene || { type: 'topology', nodes: [] };
  engine = mountScene(els.stageMount, spec);
  isStatic = Boolean(engine && engine.animated === false);
  paused = reduced;
  clock = reduced && engine?.duration ? Math.max(0, engine.duration - 0.01) : 0;
  updateHud();
  if (engine) {
    engine.update(clock);
    if (!isStatic) raf = requestAnimationFrame(frame);
  }
}

function renderStep(lesson, step, stepIndex) {
  const kind = step.kind || 'concept';
  els.kindPill.dataset.kind = kind;
  els.kindPill.innerHTML = `${icon(kindIcon[kind] || 'info', { size: 12 })} ${escapeHtml(kindLabels[kind] || kind)}`;
  els.stepCount.textContent = `Step ${stepIndex} of ${lesson.steps.length}`;
  els.stepContent.innerHTML = `
    <h2 class="step-card__title">${fmt(step.title)}</h2>
    <div class="step-card__body">${(step.body || []).map((p) => `<p>${fmt(p)}</p>`).join('')}</div>
    ${(step.blocks || []).map((block) => `<div class="step-block">${renderBlock(block)}</div>`).join('')}`;
  els.stepView.scrollTop = 0;
}

function renderGoals(lesson, stepIndex) {
  const goals = lesson.goals || [];
  const done = goals.filter((goal) => goal.step <= stepIndex).length;
  els.goalsCount.textContent = `${done} / ${goals.length}`;
  els.goalsList.innerHTML = goals.map((goal) => {
    const complete = goal.step <= stepIndex;
    const isCurrent = goal.step === stepIndex;
    return `<button type="button" class="goal ${complete ? 'is-done' : ''} ${isCurrent ? 'is-current' : ''}" data-goal-step="${goal.step}">
      <span class="goal__dot">${icon('check', { size: 10, stroke: 3 })}</span><span>${fmt(goal.text)}</span>
    </button>`;
  }).join('');
}

function renderStepper(lesson, stepIndex, lessonNumber) {
  els.barMetaTitle.textContent = lesson.title;
  els.barMetaSub.textContent = `Lesson ${lessonNumber} of ${lessons.length} · ${lesson.steps.length} steps`;
  els.stepper.innerHTML = lesson.steps.map((step, i) => {
    const n = i + 1;
    return `<button type="button" class="stepper__step ${n < stepIndex ? 'is-done' : ''} ${n === stepIndex ? 'is-current' : ''}" data-step="${n}" aria-label="Step ${n}: ${escapeHtml(step.short || step.title)}" ${n === stepIndex ? 'aria-current="step"' : ''}>
      <span class="n">${n}</span><span class="stepper__label">${escapeHtml(step.short || step.title)}</span>
    </button>`;
  }).join('');

  const atLastLesson = lessonNumber === lessons.length;
  const atLastStep = stepIndex === lesson.steps.length;
  els.next.innerHTML = atLastLesson && atLastStep
    ? `Finish ${icon('flag', { size: 15 })}`
    : atLastStep ? `Next lesson ${icon('arrow-right', { size: 15 })}` : `Next ${icon('arrow-right', { size: 15 })}`;
  els.prev.disabled = stepIndex === 1 && lessonNumber === 1;

  requestAnimationFrame(() => {
    const active = els.stepper.querySelector('.is-current');
    if (active) active.scrollIntoView({ block: 'nearest', inline: 'center' });
  });
}

function update(route) {
  const fallback = lessons[0];
  const lesson = getLesson(route.params.lessonId) || fallback;
  const stepIndex = Math.max(1, Math.min(lesson.steps.length, Number(route.params.step) || 1));
  const lessonChanged = current.lessonId !== lesson.id;
  const stepChanged = stepIndex !== current.step || lessonChanged;

  current = { lessonId: lesson.id, step: stepIndex };
  setLastLesson(lesson.id);

  if (lessonChanged) {
    const chapter = getChapter(lesson.id);
    const lessonNumber = getLessonIndex(lesson.id) + 1;
    els.title.textContent = lesson.title;
    els.summary.textContent = lesson.summary;
    els.crumbs.innerHTML = `
      <a class="crumbs__item crumbs__item--top" href="${lessonHash(fallback.id, 1)}" data-goto="${lessonHash(fallback.id, 1)}">${icon('book-open', { size: 14 })} Tutorials</a>
      <span class="crumbs__item crumbs__item--chapter">${icon(chapter?.icon || 'layers', { size: 14 })} ${escapeHtml(chapter?.title || '')}</span>`;
    els.lesson.classList.remove('is-fresh');
    void els.lesson.offsetWidth;
    els.lesson.classList.add('is-fresh');
    refreshToc(lesson);
    renderStepper(lesson, stepIndex, lessonNumber);
  }

  if (stepChanged) {
    renderStep(lesson, lesson.steps[stepIndex - 1], stepIndex);
    renderGoals(lesson, stepIndex);
    if (!lessonChanged) renderStepper(lesson, stepIndex, getLessonIndex(lesson.id) + 1);
    mountCurrentScene(lesson, lesson.steps[stepIndex - 1]);
    markVisited(lesson.id, stepIndex, lesson.steps.length);
    refreshToc(lesson);
    refreshProgress();
  }
}

function goNext() {
  const lesson = getLesson(current.lessonId);
  if (!lesson) return;
  if (current.step < lesson.steps.length) return navigate(lessonHash(lesson.id, current.step + 1));
  const next = nextLesson(lesson.id);
  if (next) return navigate(lessonHash(next.id, 1));
  navigate('#/exercises');
}

function goPrev() {
  const lesson = getLesson(current.lessonId);
  if (!lesson) return;
  if (current.step > 1) return navigate(lessonHash(lesson.id, current.step - 1));
  const prev = prevLesson(lesson.id);
  if (prev) navigate(lessonHash(prev.id, prev.steps.length));
}

function replay() {
  clock = 0;
  paused = false;
  if (engine) engine.update(0);
  updateHud();
}

function onClick(event) {
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (action === 'toggle-play') { paused = !paused; lastFrame = 0; updateHud(); return; }
  if (action === 'replay') { replay(); return; }
  if (action === 'prev') { goPrev(); return; }
  if (action === 'next') { goNext(); return; }

  const goal = event.target.closest('[data-goal-step]');
  if (goal) { navigate(lessonHash(current.lessonId, Number(goal.dataset.goalStep))); return; }

  const stepBtn = event.target.closest('[data-step]');
  if (stepBtn) { navigate(lessonHash(current.lessonId, Number(stepBtn.dataset.step))); return; }

  const goto = event.target.closest('[data-goto]');
  if (goto) { event.preventDefault(); navigate(goto.dataset.goto); return; }

  const head = event.target.closest('.toc-chapter__head');
  if (head) {
    const chapter = head.closest('.toc-chapter');
    const open = !chapter.classList.contains('is-open');
    chapter.classList.toggle('is-open', open);
    head.setAttribute('aria-expanded', String(open));
  }
}

export const tutorialsView = {
  mount(host, route) {
    root = host;
    root.innerHTML = buildShell();
    els = {
      lesson: root.querySelector('.lesson'),
      title: root.querySelector('.lesson__title'),
      summary: root.querySelector('.lesson__summary'),
      crumbs: root.querySelector('.crumbs'),
      stage: root.querySelector('.stage'),
      stageMount: root.querySelector('.stage__mount'),
      togglePlay: root.querySelector('[data-action="toggle-play"]'),
      kindPill: root.querySelector('.kind-pill'),
      stepCount: root.querySelector('.step-card__count'),
      stepView: root.querySelector('.step-card__view'),
      stepContent: root.querySelector('.step-card__content'),
      goalsCount: root.querySelector('.goals-count'),
      goalsList: root.querySelector('.goals-list'),
      barMetaTitle: root.querySelector('.lessonbar__meta-title'),
      barMetaSub: root.querySelector('.lessonbar__meta-sub'),
      stepper: root.querySelector('.stepper'),
      prev: root.querySelector('[data-action="prev"]'),
      next: root.querySelector('[data-action="next"]'),
      progressMeter: root.querySelector('.progress-meter'),
      progressArc: root.querySelector('.progress-arc'),
      progressNum: root.querySelector('.progress-num'),
      progressLabel: root.querySelector('.progress-label')
    };
    root.addEventListener('click', onClick);
    current = { lessonId: null, step: 1 };
    update(route);
  },
  update,
  destroy() {
    stopLoop();
    engine = null;
    if (root) root.removeEventListener('click', onClick);
    root = null;
    els = null;
  },
  goNext,
  goPrev,
  replay,
  togglePause() { paused = !paused; lastFrame = 0; updateHud(); },
  get paused() { return paused; },
  get static() { return isStatic; }
};