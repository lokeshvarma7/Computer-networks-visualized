import { referenceSections } from '../data/glossary.js';
import { icon } from '../lib/icons.js';
import { escapeHtml } from '../lib/text.js';

let root, els;

function matches(text, query) {
  return !query || String(text).toLowerCase().includes(query);
}

function renderTable(section, query) {
  const rows = section.rows.filter((row) => row.some((cell) => matches(cell, query)));
  if (!rows.length) return '';
  return `<section class="card ref-section">
    <div class="ref-section__head"><h2>${icon(section.icon, { size: 16 })} ${escapeHtml(section.title)}</h2><span>${rows.length} rows</span></div>
    <table class="ref-table"><thead><tr>${section.head.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead>
    <tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table>
  </section>`;
}

function renderTerms(section, query) {
  const items = section.items.filter((item) => matches(item.term, query) || matches(item.text, query));
  if (!items.length) return '';
  return `<section class="card ref-section">
    <div class="ref-section__head"><h2>${icon(section.icon, { size: 16 })} ${escapeHtml(section.title)}</h2><span>${items.length} terms</span></div>
    <dl class="ref-terms">${items.map((item) => `<div><dt>${escapeHtml(item.term)}</dt><dd>${escapeHtml(item.text)}</dd></div>`).join('')}</dl>
  </section>`;
}

function render() {
  const query = els.search.value.trim().toLowerCase();
  const html = referenceSections.map((section) => section.type === 'table' ? renderTable(section, query) : renderTerms(section, query)).join('');
  const count = query
    ? referenceSections.reduce((sum, section) => sum + (section.rows?.filter((r) => r.some((c) => matches(c, query))).length || section.items?.filter((i) => matches(i.term, query) || matches(i.text, query)).length || 0), 0)
    : referenceSections.reduce((sum, s) => sum + (s.rows?.length || s.items?.length || 0), 0);
  els.count.textContent = `${count} results`;
  els.grid.innerHTML = html || '<div class="card ref-empty">Nothing matched that search. Try “TTL”, “443”, “subnet” or “DNS”.</div>';
}

export const referenceView = {
  mount(host) {
    root = host;
    root.innerHTML = `
      <div class="workspace workspace--page">
        <main class="page">
          <header class="page-hero">
            <span class="page-kicker">Always at hand</span>
            <h1>Reference</h1>
            <p class="page-lead">Ports, prefixes, layer maps, commands and the vocabulary of networking — searchable and ready to skim.</p>
          </header>
          <label class="ref-search">${icon('search', { size: 17 })}
            <input type="search" data-el="search" placeholder="Filter ports, terms, commands…" autocomplete="off" aria-label="Search reference">
            <span class="ref-count" data-el="count"></span>
          </label>
          <div class="ref-grid" data-el="grid"></div>
        </main>
      </div>`;
    els = {
      search: root.querySelector('[data-el="search"]'),
      count: root.querySelector('[data-el="count"]'),
      grid: root.querySelector('[data-el="grid"]')
    };
    els.search.addEventListener('input', render);
    render();
  },
  update() {},
  destroy() {
    if (els) els.search.removeEventListener('input', render);
    root = null;
    els = null;
  }
};