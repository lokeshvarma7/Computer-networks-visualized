import { questions } from '../data/quiz.js';
import { icon } from '../lib/icons.js';
import { fmt, escapeHtml } from '../lib/text.js';
import { getQuizState, saveQuizState } from '../lib/store.js';
import { navigate } from '../lib/router.js';

let root, els;
let index = 0;
let selected = null;
let answers = [];
let finished = false;
let best = 0;

function score() {
  return questions.reduce((sum, q, i) => sum + (answers[i] === q.answer ? 1 : 0), 0);
}

function resultTitle(s) {
  if (s >= 11) return 'Networking pro!';
  if (s >= 8) return 'Solid understanding.';
  if (s >= 5) return 'A good start.';
  return 'Keep going — the lessons are here to help.';
}

function renderResult() {
  const s = score();
  els.progress.innerHTML = questions.map(() => '<i class="is-done"></i>').join('');
  els.meta.textContent = `${s} / ${questions.length} correct`;
  els.card.className = 'card result-card';
  els.card.innerHTML = `
    <div class="result-score">${s}<small> / ${questions.length}</small></div>
    <div class="result-title">${escapeHtml(resultTitle(s))}</div>
    <div class="result-sub">Your best so far: ${best} / ${questions.length}. Review the answers below, or retry to beat your score.</div>
    <div class="result-review">
      <h3>Review</h3>
      ${questions.map((q, i) => {
        const ok = answers[i] === q.answer;
        return `<div class="review-row ${ok ? '' : 'is-wrong'}">
          <b>${i + 1}. ${escapeHtml(q.q)}</b><br>${ok ? escapeHtml(q.options[q.answer]) : 'Correct answer: ' + escapeHtml(q.options[q.answer])} — ${fmt(q.why)}
        </div>`;
      }).join('')}
    </div>
    <div class="quiz-actions" style="justify-content:center;margin-top:22px">
      <button type="button" class="btn-primary" data-action="retry">${icon('replay', { size: 15 })} Try again</button>
      <button type="button" class="btn-ghost" data-action="lessons">${icon('book-open', { size: 15 })} Back to lessons</button>
    </div>`;
}

function renderQuestion() {
  const q = questions[index];
  els.progress.innerHTML = questions.map((_, i) => `<i class="${i < index ? 'is-done' : i === index ? 'is-current' : ''}"></i>`).join('');
  els.meta.textContent = `Question ${index + 1} of ${questions.length}`;
  els.card.className = 'card quiz-card';
  const chose = selected !== null;
  const correct = chose && selected === q.answer;
  els.card.innerHTML = `
    <span class="quiz-topic">${escapeHtml(q.topic)}</span>
    <h2>${fmt(q.q)}</h2>
    <div class="quiz-options">
      ${q.options.map((option, i) => {
        const isCorrect = chose && i === q.answer;
        const isWrong = chose && i === selected && i !== q.answer;
        return `<button type="button" class="quiz-option ${isCorrect ? 'is-correct' : ''} ${isWrong ? 'is-wrong' : ''} ${chose ? 'is-disabled' : ''}" data-option="${i}" ${chose ? 'disabled' : ''}>
          <span class="letter">${'ABCD'[i] || i + 1}</span><span>${fmt(option)}</span>
        </button>`;
      }).join('')}
    </div>
    ${chose ? `<div class="quiz-feedback"><b>${correct ? 'Correct!' : 'Not quite.'}</b> ${fmt(q.why)}</div>` : ''}
    ${chose ? `<div class="quiz-actions"><button type="button" class="btn-primary" data-action="next">${index === questions.length - 1 ? 'See results' : 'Next question'} ${icon('arrow-right', { size: 15 })}</button></div>` : ''}`;
}

function finish() {
  const s = score();
  const saved = getQuizState();
  best = Math.max(Number(saved.best) || 0, s);
  const answeredMap = {};
  questions.forEach((q, i) => { answeredMap[i] = answers[i] === q.answer; });
  saveQuizState({ best, answered: answeredMap });
  finished = true;
  renderResult();
}

function onClick(event) {
  const option = event.target.closest('[data-option]');
  if (option && selected === null) {
    selected = Number(option.dataset.option);
    answers[index] = selected;
    renderQuestion();
    return;
  }
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (action === 'next') {
    if (index === questions.length - 1) finish();
    else { index += 1; selected = null; renderQuestion(); }
    return;
  }
  if (action === 'retry') {
    index = 0; selected = null; answers = []; finished = false;
    renderQuestion();
    return;
  }
  if (action === 'lessons') navigate('#/what-is-a-network/1');
}

export const exercisesView = {
  mount(host) {
    root = host;
    root.innerHTML = `
      <div class="workspace workspace--page">
        <main class="page">
          <header class="page-hero">
            <span class="page-kicker">Check what you know</span>
            <h1>Exercises</h1>
            <p class="page-lead">Twelve quick questions across the whole course. Feedback arrives immediately, with an explanation for every answer.</p>
          </header>
          <div class="quiz">
            <div class="quiz-top"><div class="quiz-progress" data-el="progress"></div><span class="quiz-meta" data-el="meta"></span></div>
            <section class="card quiz-card" data-el="card"></section>
          </div>
        </main>
      </div>`;
    els = {
      progress: root.querySelector('[data-el="progress"]'),
      meta: root.querySelector('[data-el="meta"]'),
      card: root.querySelector('[data-el="card"]')
    };
    root.addEventListener('click', onClick);
    best = Number(getQuizState().best) || 0;
    index = 0; selected = null; answers = []; finished = false;
    renderQuestion();
  },
  update() {},
  destroy() {
    if (root) root.removeEventListener('click', onClick);
    root = null;
    els = null;
  }
};