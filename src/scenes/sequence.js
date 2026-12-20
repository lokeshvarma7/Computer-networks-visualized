import { gridMarkup } from './iso.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const VB = [0, 0, 1000, 600];
const LX = 250, RX = 750;

function deviceGlyph(kind) {
  if (kind === 'server') {
    return `<rect x="-13" y="-16" width="26" height="13" rx="3" fill="#fffaf5" stroke="#5b493e" stroke-width="1.8"/>
      <rect x="-13" y="1" width="26" height="13" rx="3" fill="#fffaf5" stroke="#5b493e" stroke-width="1.8"/>
      <circle cx="7" cy="-9.5" r="1.7" fill="#7eb77f"/><circle cx="7" cy="7.5" r="1.7" fill="#f2c66d"/>
      <path d="M-7 -9.5h8M-7 7.5h8" stroke="#b7a391" stroke-width="1.8" stroke-linecap="round"/>`;
  }
  if (kind === 'phone') {
    return `<rect x="-11" y="-16" width="22" height="33" rx="5" fill="#fffaf5" stroke="#5b493e" stroke-width="1.8"/>
      <rect x="-7" y="-12" width="14" height="23" rx="1.5" fill="#b9d6dd"/>
      <path d="M-3 15h6" stroke="#5b493e" stroke-width="1.6" stroke-linecap="round"/>`;
  }  if (kind === 'browser') {
    return `<rect x="-15" y="-13" width="30" height="25" rx="4" fill="#fffaf5" stroke="#5b493e" stroke-width="1.8"/>
      <path d="M-15 -6h30" stroke="#5b493e" stroke-width="1.6"/>
      <circle cx="-10" cy="-9.5" r="1.3" fill="#d9784c"/><circle cx="-5.5" cy="-9.5" r="1.3" fill="#e8b06c"/>
      <path d="M-9 0h16M-9 5h10" stroke="#8fb3c0" stroke-width="1.8" stroke-linecap="round"/>`;
  }
  if (kind === 'lock') {
    return `<path d="M-7 -3v-5a7 7 0 0 1 14 0v5" fill="none" stroke="#5b493e" stroke-width="3" stroke-linecap="round"/>
      <rect x="-12" y="-3" width="24" height="17" rx="4" fill="#f2c66d" stroke="#5b493e" stroke-width="1.8"/>
      <circle cx="0" cy="4.5" r="2.2" fill="#5b493e"/><path d="M0 6v4" stroke="#5b493e" stroke-width="2" stroke-linecap="round"/>`;
  }
  if (kind === 'cloud') {
    return `<path d="M-15 8c-5 0-6-7-1-9 0-7 8-10 12-5 2-5 10-4 11 1 6 0 7 8 1 11h-21c-2 0-3 1-2 2z" fill="#e6eff2" stroke="#5b493e" stroke-width="1.7" stroke-linejoin="round"/>
      <circle cx="0" cy="2" r="2" fill="#5f8ea0"/><circle cx="-8" cy="5" r="2" fill="#5f8ea0"/><circle cx="8" cy="4" r="2" fill="#5f8ea0"/>`;
  }
  // client / laptop
  return `<rect x="-13" y="-15" width="26" height="19" rx="3" fill="#fffaf5" stroke="#5b493e" stroke-width="1.8"/>
    <rect x="-9" y="-11" width="18" height="11" rx="1.5" fill="#b9d6dd"/>
    <path d="M-19 7h38l-4 -5h-30z" fill="#e9dfd6" stroke="#5b493e" stroke-width="1.8" stroke-linejoin="round"/>`;
}

function nodeBox(cx, node, fallbackKind) {
  const kind = node.icon || fallbackKind;
  return `<g class="seq-node">
    <rect x="${cx - 108}" y="24" width="216" height="56" rx="15"/>
    <rect x="${cx - 88}" y="33" width="38" height="38" rx="11" class="seq-node__tile"/>
    <g transform="translate(${cx - 69} 52)">${deviceGlyph(kind)}</g>
    <text class="seq-node__name" x="${cx - 38}" y="47">${esc(node.name || '')}</text>
    <text class="seq-node__sub" x="${cx - 38}" y="64">${esc(node.sub || '')}</text>
  </g>`;
}

export function mountSequence(container, scene = {}) {
  const uid = 'sq' + Math.random().toString(36).slice(2, 8);
  const events = scene.events || [];
  const left = scene.left || { name: 'Client', sub: 'initiates the connection', icon: 'client' };
  const right = scene.right || { name: 'Server', sub: 'listens on a port', icon: 'server' };
  const n = Math.max(1, events.length);
  const gap = scene.gap ?? Math.min(74, 398 / Math.max(1, n - 1));
  const step = scene.step ?? 1.0;
  const dur = scene.dur ?? 0.62;
  const hold = scene.hold ?? 2.4;
  const startY = 142;
  const footY = 586;

  const evMarkup = events.map((ev, i) => {
    const y = startY + i * gap;
    const dir = ev.dir === 'l' ? 'l' : 'r';
    const kind = ev.kind || 'ctrl';
    const lost = Boolean(ev.lost);
    const xa = dir === 'r' ? LX + 10 : RX - 10;
    const xb = dir === 'r' ? RX - 10 : LX + 10;
    const x2 = lost ? 500 : xb;
    const tipX = lost ? null : (dir === 'r' ? xb + 10 : xb - 10);
    const lineX2 = lost ? 500 : (dir === 'r' ? xb : xb);
    const headBase = lost ? '' : (dir === 'r'
      ? `M${xb + 8} ${y} L${xb - 3} ${y - 6} L${xb - 3} ${y + 6} Z`
      : `M${xb - 8} ${y} L${xb + 3} ${y - 6} L${xb + 3} ${y + 6} Z`);
    const label = ev.label || '';
    const w = Math.max(46, label.length * 6.7 + 28);
    return `<g class="seq-event" data-kind="${esc(kind)}" data-i="${i}">
      ${lost ? '' : ''}
      <line class="seq-line seq-line--base" x1="${xa}" y1="${y}" x2="${lineX2}" y2="${y}"/>
      ${lost ? '' : `<path class="seq-head seq-head--base" d="${headBase}"/>`}
      <line class="seq-line seq-line--progress" x1="${xa}" y1="${y}" x2="${lineX2}" y2="${y}"/>
      ${lost ? `<g class="seq-lost-mark" transform="translate(500 ${y})"><circle r="14"/><path d="M-6 -6L6 6M6 -6L-6 6"/></g>` : `<path class="seq-head seq-head--progress" d="${headBase}"/>`}
      <g class="seq-label" transform="translate(500 0)">
        <rect x="${-w / 2}" y="${y - 13.5}" width="${w}" height="27" rx="13.5"/>
        <text x="0" y="${y + 4.3}" text-anchor="middle">${esc(label)}</text>
      </g>
      ${ev.detail ? `<text class="seq-detail" x="500" y="${y + 21}" text-anchor="middle">${esc(ev.detail)}</text>` : ''}
      <circle class="seq-token" cx="${LX}" cy="${y}" r="6.5"/>
    </g>`;
  }).join('');

  container.innerHTML = `<div class="stage-svg-wrap"><svg class="stage-svg seq-scene" viewBox="${VB.join(' ')}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(scene.ariaLabel || 'Animated message sequence diagram')}">
    ${gridMarkup(VB, uid)}
    <text class="seq-kicker" x="64" y="16">${esc(scene.kicker || 'MESSAGE SEQUENCE')}</text>
    <line class="seq-life" x1="${LX}" y1="80" x2="${LX}" y2="${footY - 22}"/>
    <line class="seq-life" x1="${RX}" y1="80" x2="${RX}" y2="${footY - 22}"/>
    ${nodeBox(LX, left, 'client')}
    ${nodeBox(RX, right, 'server')}
    ${evMarkup}
    ${scene.foot ? `<text class="seq-foot" x="500" y="${footY}" text-anchor="middle">${esc(scene.foot)}</text>` : ''}
  </svg></div>`;

  const svg = container.querySelector('svg');
  const refs = events.map((ev, i) => {
    const g = svg.querySelector(`.seq-event[data-i="${i}"]`);
    return {
      g, ev,
      overlay: g.querySelector('.seq-line--progress'),
      head: g.querySelector('.seq-head--progress'),
      token: g.querySelector('.seq-token'),
      y: startY + i * gap
    };
  });

  const cycle = n * step + hold;
  function update(t) {
    const local = ((t % cycle) + cycle) % cycle;
    for (let i = 0; i < refs.length; i++) {
      const r = refs[i];
      const ev = r.ev;
      const lost = Boolean(ev.lost);
      const dir = ev.dir === 'l' ? 'l' : 'r';
      const eLocal = local - i * step;
      const eDur = ev.dur ?? dur;
      const xa = dir === 'r' ? LX + 10 : RX - 10;
      const xb = dir === 'r' ? RX - 10 : LX + 10;
      const lineEnd = lost ? 500 : xb;
      const len = Math.abs(lineEnd - xa);
      const startX = dir === 'r' ? LX : RX;
      const endX = dir === 'r' ? RX : LX;
      if (eLocal < 0) {
        r.g.classList.remove('is-started', 'is-active', 'is-done');
        r.overlay.style.strokeDasharray = `${len} ${len}`;
        r.overlay.style.strokeDashoffset = String(len);
        if (r.head) r.head.style.opacity = '0';
        r.token.setAttribute('opacity', '0');
        continue;
      }
      const p = Math.min(1, eLocal / eDur);
      const eased = p >= 1 ? 1 : 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, p / 0.82));
      r.g.classList.add('is-started');
      r.g.classList.toggle('is-active', p < 1);
      r.g.classList.toggle('is-done', p >= 1);
      if (lost) {
        const lineP = Math.min(1, eased / 0.72);
        r.overlay.style.strokeDasharray = `${len} ${len}`;
        r.overlay.style.strokeDashoffset = String(len * (1 - lineP));
        const mid = 500;
        if (p < 0.62) {
          const q = p / 0.62;
          const x = startX + (mid - startX) * (0.5 - 0.5 * Math.cos(Math.PI * q));
          r.token.setAttribute('cx', x.toFixed(2));
          r.token.setAttribute('cy', String(r.y));
          r.token.setAttribute('opacity', '1');
        } else {
          const q = (p - 0.62) / 0.38;
          r.token.setAttribute('cx', String(mid));
          r.token.setAttribute('cy', (r.y + 46 * q * q).toFixed(2));
          r.token.setAttribute('opacity', String(Math.max(0, 1 - q)).toFixed(2));
        }
      } else {
        r.overlay.style.strokeDasharray = `${len} ${len}`;
        r.overlay.style.strokeDashoffset = String(len * (1 - eased));
        if (r.head) r.head.style.opacity = p > 0.78 ? '1' : '0';
        const x = startX + (endX - startX) * eased;
        r.token.setAttribute('cx', x.toFixed(2));
        r.token.setAttribute('cy', String(r.y));
        r.token.setAttribute('opacity', p >= 1 ? '0' : '1');
      }
    }
  }

  update(0);
  return { update, duration: cycle };
}
