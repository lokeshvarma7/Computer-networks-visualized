// Isometric-style topology scene engine: floating platforms, illustrated devices,
// animated packets travelling over cables, and floating callout notes.

const C = {
  line: '#5b493e', lineSoft: '#8a7465', cream: '#fff8f1', sand: '#e9d8c8', tan: '#d7bda8',
  brown: '#b7967e', orange: '#e68d5c', orangeDark: '#c96a3f', orangeSoft: '#f6c4a1',
  yellow: '#f2c66d', yellowDark: '#d9a53d', green: '#6f9a7d', greenSoft: '#a9cfb1',
  blue: '#7fa9ba', blueDeep: '#4f6c79', navy: '#33484f', slate: '#4b4744', white: '#fffdfb',
  red: '#d7614c', pink: '#f3b8a4', wood: '#7c5c47'
};

const esc = (value) => String(value ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const shadow = (rx = 44, ry = 9, y = 2) =>
  `<ellipse cx="0" cy="${y}" rx="${rx}" ry="${ry}" fill="#3f2a1c" opacity=".13"/>`;

function screenLines(x, y, width, heights) {
  return heights.map((h, i) => `<rect x="${x}" y="${y + i * 8}" width="${width * (i === 0 ? 1 : 0.72 - i * 0.08)}" height="${h}" rx="2" fill="#5f8ea0" opacity="${0.5 - i * 0.11}"/>`).join('');
}

/* Every device is drawn upright in local coordinates around (0, 0) — the centre of
   its floating platform's top face. The base of the device sits around y = 6. */
const DEVICES = {
  laptop() {
    return `<g transform="translate(0,6)">
      ${shadow(52, 10, 0)}
      <rect x="-36" y="-62" width="72" height="48" rx="5" fill="#465b65" stroke="${C.line}" stroke-width="2.2"/>
      <rect x="-30" y="-56" width="60" height="36" rx="2.5" fill="#b9d6dd"/>
      <rect x="-25" y="-51" width="22" height="4.5" rx="2" fill="#fff" opacity=".5"/>
      ${screenLines(-25, -43, 40, [4, 4])}
      <circle cx="26" cy="-17" r="2" fill="#86c08e"/>
      <path d="M-46 2 L46 2 L35 -10 L-35 -10 Z" fill="#ece2d9" stroke="${C.line}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M-28 -2 H28" stroke="#b8a797" stroke-width="1.6" stroke-linecap="round"/>
    </g>`;
  },
  phone() {
    return `<g transform="translate(0,6)">
      ${shadow(24, 7, 0)}
      <rect x="-16" y="-62" width="32" height="60" rx="7" fill="#45494c" stroke="${C.line}" stroke-width="2.2"/>
      <rect x="-12" y="-57" width="24" height="46" rx="2.5" fill="#b7d9e1"/>
      <rect x="-8" y="-51" width="12" height="3.5" rx="1.7" fill="#fff" opacity=".5"/>
      ${screenLines(-8, -43, 16, [3.5, 3.5])}
      <circle cx="0" cy="-7" r="2" fill="#d8d0c8"/>
    </g>`;
  },
  server() {
    const slots = [0, 1, 2].map((i) => {
      const y = -79 + i * 21;
      return `<rect x="-17" y="${y}" width="38" height="13" rx="3" fill="#d0c0b0" stroke="#a99482" stroke-width="1.2"/>
        <circle cx="14" cy="${y + 6.5}" r="2" fill="${i === 1 ? '#f2c66d' : '#7eb77f'}"/>
        <path d="M-10 ${y + 6.5} h13" stroke="#9a8677" stroke-width="2" stroke-linecap="round"/>`;
    }).join('');
    return `<g transform="translate(0,6)">
      ${shadow(42, 9)}
      <rect x="-30" y="-90" width="60" height="90" rx="7" fill="#e8ded4" stroke="${C.line}" stroke-width="2.2"/>
      <rect x="-30" y="-88" width="9" height="86" rx="4" fill="#d4c3b3" opacity=".75"/>
      ${slots}
      <path d="M-12 -15 H14" stroke="#b4a090" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="-18" cy="-84" r="2" fill="#86c08e"/>
    </g>`;
  },
  pc() {
    return `<g transform="translate(0,6)">
      ${shadow(50, 9)}
      <rect x="-44" y="-82" width="62" height="46" rx="5" fill="#465b65" stroke="${C.line}" stroke-width="2.2"/>
      <rect x="-38" y="-76" width="50" height="34" rx="2.5" fill="#b9d6dd"/>
      <rect x="-33" y="-71" width="18" height="4" rx="2" fill="#fff" opacity=".5"/>
      ${screenLines(-33, -63, 34, [4, 4])}
      <rect x="-17" y="-36" width="8" height="14" fill="#c9b6a5" stroke="${C.line}" stroke-width="1.8"/>
      <rect x="-28" y="-23" width="30" height="6" rx="3" fill="#ece2d9" stroke="${C.line}" stroke-width="2"/>
      <rect x="27" y="-56" width="23" height="56" rx="4" fill="#e8ded4" stroke="${C.line}" stroke-width="2.2"/>
      <circle cx="38.5" cy="-46" r="2" fill="#7eb77f"/>
      <path d="M33 -38 H44 M33 -32 H41" stroke="#a48e7c" stroke-width="1.7" stroke-linecap="round"/>
    </g>`;
  },
  browser() {
    return `<g transform="translate(0,6)">
      ${shadow(54, 10)}
      <rect x="-46" y="-76" width="92" height="70" rx="8" fill="#f8f1e9" stroke="${C.line}" stroke-width="2.2"/>
      <path d="M-46 -62 a8 8 0 0 1 8 -8 H38 a8 8 0 0 1 8 8 V-56 H-46 Z" fill="${C.orange}" stroke="${C.line}" stroke-width="2.2" stroke-linejoin="round"/>
      <circle cx="-36" cy="-66" r="2.2" fill="#fff7ef"/><circle cx="-28" cy="-66" r="2.2" fill="#fff7ef" opacity=".7"/><circle cx="-20" cy="-66" r="2.2" fill="#fff7ef" opacity=".45"/>
      <rect x="-35" y="-46" width="40" height="5" rx="2.5" fill="#5f8ea0" opacity=".55"/>
      <rect x="-35" y="-36" width="56" height="4" rx="2" fill="${C.tan}"/>
      <rect x="-35" y="-28" width="44" height="4" rx="2" fill="${C.tan}"/>
      <rect x="-35" y="-20" width="24" height="7" rx="3.5" fill="${C.orangeSoft}" stroke="${C.orangeDark}" stroke-width="1.2"/>
    </g>`;
  },
  switch() {
    const ports = Array.from({ length: 8 }, (_, i) => {
      const x = -45 + i * 11.2;
      const led = i % 3 === 0 ? '#f2c66d' : i % 2 === 0 ? '#7eb77f' : '#9b8f85';
      return `<rect x="${x}" y="-20" width="8" height="9" rx="1.6" fill="#554b45"/>
        <circle cx="${x + 4}" cy="-6.5" r="1.7" fill="${led}"/>`;
    }).join('');
    return `<g transform="translate(0,4)">
      ${shadow(68, 12, 4)}
      <path d="M-55 -25 L-43 -38 L66 -38 L54 -25 Z" fill="#f1e8e0" stroke="${C.line}" stroke-width="2.2" stroke-linejoin="round"/>
      <rect x="-55" y="-25" width="109" height="32" rx="5" fill="#ddd2c7" stroke="${C.line}" stroke-width="2.2"/>
      <path d="M-55 -15 H54" stroke="#c7b6a7" stroke-width="1.3"/>
      ${ports}
    </g>`;
  },
  hub() {
    return `<g transform="translate(0,4)">
      ${shadow(58, 11, 4)}
      <path d="M-46 -24 L-36 -35 L52 -35 L42 -24 Z" fill="#f1e8e0" stroke="${C.line}" stroke-width="2.2" stroke-linejoin="round"/>
      <rect x="-46" y="-24" width="88" height="30" rx="5" fill="#ddd2c7" stroke="${C.line}" stroke-width="2.2"/>
      <circle cx="-19" cy="-8" r="7" fill="#f8f1e9" stroke="${C.line}" stroke-width="1.8"/>
      <path d="M-24 -8 H-14 M-19 -13 V-3" stroke="${C.orangeDark}" stroke-width="2" stroke-linecap="round"/>
      <circle cx="4" cy="-8" r="1.8" fill="#7eb77f"/><circle cx="13" cy="-8" r="1.8" fill="#f2c66d"/><circle cx="22" cy="-8" r="1.8" fill="#7eb77f"/><circle cx="31" cy="-8" r="1.8" fill="#9b8f85"/>
    </g>`;
  },
  router() {
    return `<g transform="translate(0,6)">
      ${shadow(58, 13)}
      <path d="M-50 -26 V-4 A50 22 0 0 0 50 -4 V-26 Z" fill="#dac8b8" stroke="${C.line}" stroke-width="2.2" stroke-linejoin="round"/>
      <ellipse cx="0" cy="-26" rx="50" ry="22" fill="#f8f0e8" stroke="${C.line}" stroke-width="2.2"/>
      <ellipse cx="0" cy="-26" rx="38" ry="15.5" fill="none" stroke="#e3d2c3" stroke-width="1.4"/>
      <g stroke="${C.orangeDark}" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M-20 -31 H18"/><path d="M11 -37 L19 -31 L11 -25"/>
        <path d="M20 -21 H-18"/><path d="M-11 -27 L-19 -21 L-11 -15"/>
      </g>
      <circle cx="-37" cy="-12" r="2.2" fill="#7eb77f" stroke="#fff7ef" stroke-width=".9"/>
      <circle cx="-27" cy="-7" r="2.2" fill="#f2c66d" stroke="#fff7ef" stroke-width=".9"/>
    </g>`;
  },
  cloud() {
    return `<g transform="translate(0,6)">
      ${shadow(58, 12, 10)}
      <path d="M-52 8 C-68 8 -74 -12 -58 -20 C-62 -42 -36 -54 -18 -40 C-8 -64 30 -66 40 -40 C62 -46 80 -24 68 -6 C82 4 74 22 56 20 L-42 20 C-58 22 -64 10 -52 8 Z" fill="#e6eff2" stroke="${C.line}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M-30 -13 C-30 -27 -12 -33 -4 -21" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".75"/>
      <path d="M0 -8 L-17 7 M0 -8 L17 7 M17 7 L34 -8 M-17 7 L34 -8" stroke="${C.blue}" stroke-width="1.5" fill="none" opacity=".55"/>
      <g fill="#fff" stroke="${C.blueDeep}" stroke-width="1.9">
        <circle cx="0" cy="-8" r="3.4"/><circle cx="-17" cy="7" r="3.4"/><circle cx="17" cy="7" r="3.4"/><circle cx="34" cy="-8" r="3.4"/>
      </g>
    </g>`;
  },
  dns() {
    const rows = [0, 1, 2].map((i) => {
      const y = -55 + i * 18;
      return `<rect x="-22" y="${y}" width="44" height="11" rx="3" fill="#f9f3ec" stroke="#cdbbab" stroke-width="1.2"/>
        <circle cx="-14" cy="${y + 5.5}" r="2" fill="#6f9a7d"/>
        <path d="M-7 ${y + 5.5} h19" stroke="#b6a292" stroke-width="2" stroke-linecap="round"/>`;
    }).join('');
    return `<g transform="translate(0,6)">
      ${shadow(40, 9)}
      <rect x="-32" y="-88" width="64" height="88" rx="7" fill="#eae0d6" stroke="${C.line}" stroke-width="2.2"/>
      <path d="M-32 -81 a7 7 0 0 1 7 -7 H25 a7 7 0 0 1 7 7 V-66 H-32 Z" fill="${C.orange}" stroke="${C.line}" stroke-width="2.2" stroke-linejoin="round"/>
      <circle cx="-21" cy="-77" r="2.4" fill="#fff7ef"/><circle cx="-13" cy="-77" r="2.4" fill="#fff7ef" opacity=".6"/>
      ${rows}
    </g>`;
  },
  firewall() {
    return `<g transform="translate(0,4)">
      ${shadow(58, 11, 4)}
      <path d="M0 -86 C8 -76 13 -68 1 -60 C-11 -67 -7 -76 0 -86 Z" fill="${C.yellow}" stroke="${C.line}" stroke-width="2" stroke-linejoin="round"/>
      <rect x="-54" y="-64" width="108" height="66" rx="5" fill="#e29066" stroke="${C.line}" stroke-width="2.2"/>
      <path d="M-54 -42 H54 M-54 -21 H54" stroke="#fbe8d8" stroke-width="2.2"/>
      <path d="M-18 -64 V-42 M18 -64 V-42 M-36 -42 V-21 M0 -42 V-21 M36 -42 V-21 M-18 -21 V2 M18 -21 V2" stroke="#fbe8d8" stroke-width="2.2"/>
    </g>`;
  },
  accesspoint() {
    return `<g transform="translate(0,6)">
      ${shadow(44, 9, 2)}
      <rect x="-40" y="-18" width="80" height="24" rx="7" fill="#ddd2c7" stroke="${C.line}" stroke-width="2.2"/>
      <circle cx="-27" cy="-6" r="2.2" fill="#7eb77f"/><circle cx="-19" cy="-6" r="2.2" fill="#f2c66d"/>
      <path d="M0 -18 V-44" stroke="${C.line}" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="0" cy="-46" r="4" fill="${C.orange}" stroke="${C.line}" stroke-width="2"/>
      <g fill="none" stroke="${C.orangeDark}" stroke-width="2.2" stroke-linecap="round">
        <path d="M-12 -56 A18 18 0 0 1 12 -56"/><path d="M-21 -64 A30 30 0 0 1 21 -64"/>
      </g>
    </g>`;
  },
  lock() {
    return `<g transform="translate(0,6)">
      ${shadow(44, 9)}
      <path d="M-23 -46 V-64 a23 23 0 0 1 46 0 V-46" fill="none" stroke="${C.line}" stroke-width="7" stroke-linecap="round"/>
      <rect x="-38" y="-48" width="76" height="56" rx="11" fill="${C.yellow}" stroke="${C.line}" stroke-width="2.2"/>
      <circle cx="0" cy="-23" r="6.5" fill="${C.line}"/><path d="M0 -20 V-8" stroke="${C.line}" stroke-width="3.6" stroke-linecap="round"/>
    </g>`;
  },
  wifi() {
    return `<g transform="translate(0,6)">
      ${shadow(46, 9)}
      <rect x="-42" y="-30" width="84" height="34" rx="9" fill="#e8ded4" stroke="${C.line}" stroke-width="2.2"/>
      <circle cx="0" cy="-13" r="8" fill="${C.orangeSoft}" stroke="${C.orangeDark}" stroke-width="1.9"/>
      <path d="M-4 -13 a4 4 0 0 1 8 0" fill="none" stroke="${C.orangeDark}" stroke-width="2" stroke-linecap="round"/>
      <g fill="none" stroke="${C.orangeDark}" stroke-width="2.2" stroke-linecap="round">
        <path d="M-16 -40 A23 23 0 0 1 16 -40"/><path d="M-26 -51 A37 37 0 0 1 26 -51"/>
      </g>
    </g>`;
  },
  database() {
    const discs = [0, 1, 2].map((i) => {
      const y = -64 + i * 22;
      return `<path d="M-32 ${y} v12 a32 11 0 0 0 64 0 v-12" fill="#d9c8b8" stroke="${C.line}" stroke-width="2.2"/>
        <ellipse cx="0" cy="${y}" rx="32" ry="11" fill="#f6eee6" stroke="${C.line}" stroke-width="2.2"/>`;
    }).join('');
    return `<g transform="translate(0,6)">${shadow(40, 9)}${discs}</g>`;
  }
};

export function deviceMarkup(type) {
  const fn = DEVICES[type] || DEVICES.server;
  return fn();
}

function platformMarkup(cx, cy) {
  const w = 96, d = 48, t = 18;
  const top = `M${cx} ${cy - d} L${cx + w} ${cy} L${cx} ${cy + d} L${cx - w} ${cy} Z`;
  const left = `M${cx - w} ${cy} L${cx} ${cy + d} L${cx} ${cy + d + t} L${cx - w} ${cy + t} Z`;
  const right = `M${cx} ${cy + d} L${cx + w} ${cy} L${cx + w} ${cy + t} L${cx} ${cy + d + t} Z`;
  const inset = `M${cx} ${cy - d + 8} L${cx + w - 16} ${cy} L${cx} ${cy + d - 8} L${cx - w + 16} ${cy} Z`;
  return `
    <ellipse class="plat-shadow" cx="${cx}" cy="${cy + t + d - 2}" rx="${w + 8}" ry="${d + 6}"/>
    <path class="plat-left" d="${left}"/>
    <path class="plat-right" d="${right}"/>
    <path class="plat-top" d="${top}"/>
    <path class="plat-inset" d="${inset}"/>`;
}

function nodeMarkup(node) {
  const [cx, cy] = node.at;
  const active = node.active !== false && node.active;
  const classes = ['node', node.dim ? 'is-dim' : '', active ? 'is-active' : ''].filter(Boolean).join(' ');
  const label = node.label ? `<text class="node-label" x="${cx}" y="${cy + 84}">${esc(node.label)}</text>` : '';
  const sub = node.sub ? `<text class="node-sub" x="${cx}" y="${cy + 100}">${esc(node.sub)}</text>` : '';
  return `<g class="${classes}" data-id="${esc(node.id)}" transform="translate(0 0)">
    ${active ? `<ellipse class="node-glow" cx="${cx}" cy="${cy + 8}" rx="112" ry="60"/><ellipse class="node-ring" cx="${cx}" cy="${cy + 8}" rx="106" ry="55"/>` : ''}
    <g transform="translate(${cx} ${cy})">${platformMarkup(0, 0)}</g>
    <g transform="translate(${cx} ${cy})">${deviceMarkup(node.type)}</g>
    ${label}${sub}
  </g>`;
}

function cableMarkup(link, A, B) {
  const kind = link.kind || 'copper';
  const [x1, y1] = A;
  const [x2, y2] = B;
  // lift cables slightly so they appear to come out of the pedestal sides
  const ly = 12;
  if (kind === 'wireless') {
    return `<line class="cable cable--wireless" x1="${x1}" y1="${y1 - 34}" x2="${x2}" y2="${y2 - 34}"/>`;
  }
  const cls = kind === 'fiber' ? ' cable--fiber' : kind === 'secure' ? ' cable--secure' : '';
  return `<g class="cable-group${cls}">
    <line class="cable-under" x1="${x1}" y1="${y1 + ly}" x2="${x2}" y2="${y2 + ly}"/>
    <line class="cable-line" x1="${x1}" y1="${y1 + ly}" x2="${x2}" y2="${y2 + ly}"/>
    <line class="cable-shine" x1="${x1}" y1="${y1 + ly - 1.8}" x2="${x2}" y2="${y2 + ly - 1.8}"/>
  </g>`;
}

function noteMarkup(note, pos) {
  if (!pos) return '';
  const [cx, cy] = pos;
  const dx = note.dx ?? 0;
  const dy = note.dy ?? -134;
  const text = String(note.text ?? '');
  const w = Math.max(54, text.length * 6.25 + 26);
  const h = 25;
  return `<g class="scene-note scene-note--${note.tone || 'accent'}" transform="translate(${cx + dx} ${cy + dy})">
    <rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="12.5"/>
    <text x="0" y="4.2" text-anchor="middle">${esc(text)}</text>
  </g>`;
}

export function gridMarkup(vb, id) {
  const [x, y, w, h] = vb;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const r = Math.max(w, h) * 0.62;
  return `<defs>
      <pattern id="${id}-grid" width="128" height="64" patternUnits="userSpaceOnUse">
        <path d="M0 0L128 64M128 0L0 64" class="stage-grid-line"/>
      </pattern>
      <radialGradient id="${id}-fade" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}" gradientTransform="translate(${cx} ${cy}) scale(1 0.68) translate(${-cx} ${-cy})">
        <stop offset="0" stop-color="#fff" stop-opacity=".96"/>
        <stop offset=".58" stop-color="#fff" stop-opacity=".82"/>
        <stop offset="1" stop-color="#fff" stop-opacity="0"/>
      </radialGradient>
      <mask id="${id}-mask" maskUnits="userSpaceOnUse" x="${x - 4000}" y="${y - 4000}" width="8000" height="8000">
        <rect x="${x - 4000}" y="${y - 4000}" width="8000" height="8000" fill="url(#${id}-fade)"/>
      </mask>
    </defs>
    <rect class="stage-grid" x="${x - 4000}" y="${y - 4000}" width="8000" height="8000" fill="url(#${id}-grid)" mask="url(#${id}-mask)"/>`;
}

const easeInOutSine = (p) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, p)));

export function measureTopology(config) {
  const nodes = config.nodes || [];
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const n of nodes) {
    const [x, y] = n.at;
    const top = n.type === 'cloud' ? -108 : -128;
    minX = Math.min(minX, x - 118); maxX = Math.max(maxX, x + 118);
    minY = Math.min(minY, y + top); maxY = Math.max(maxY, y + 108);
  }
  for (const note of config.notes || []) {
    const node = nodes.find((n) => n.id === note.at);
    if (!node) continue;
    const nx = node.at[0] + (note.dx ?? 0);
    const ny = node.at[1] + (note.dy ?? -134);
    const half = Math.max(54, String(note.text || '').length * 6.25 + 26) / 2 + 8;
    minX = Math.min(minX, nx - half); maxX = Math.max(maxX, nx + half);
    minY = Math.min(minY, ny - 20); maxY = Math.max(maxY, ny + 20);
  }
  if (!Number.isFinite(minX)) { minX = -300; maxX = 300; minY = -180; maxY = 200; }
  const padX = 34, padTop = 26, padBottom = 22;
  return [minX - padX, minY - padTop, (maxX - minX) + padX * 2, (maxY - minY) + padTop + padBottom];
}

/**
 * Mount a declarative topology scene into a container element.
 * Returns { update(t), meta } — the host calls update(time) on every animation frame.
 */
export function mountTopology(container, config) {
  const uid = 'nv' + Math.random().toString(36).slice(2, 8);
  const nodes = config.nodes || [];
  const links = config.links || [];
  const flows = config.flows || [];
  const notes = config.notes || [];
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const pos = Object.fromEntries(nodes.map((n) => [n.id, n.at]));
  const vb = config.viewBox || measureTopology(config);

  const cables = links.map((l) => {
    const a = pos[l.from], b = pos[l.to];
    if (!a || !b) return '';
    return cableMarkup(l, a, b);
  }).join('');

  // painter's order: nodes further back (smaller y) first
  const sortedNodes = [...nodes].sort((a, b) => a.at[1] - b.at[1]);
  const nodeMarkupStr = sortedNodes.map(nodeMarkup).join('');
  const noteStr = notes.map((n) => noteMarkup(n, pos[n.at])).join('');

  const packetEls = [];
  const packetsStr = flows.map((flow, i) => {
    const label = flow.label ?? '';
    const w = Math.max(34, label.length * 6.5 + 20);
    const kind = flow.kind || 'data';
    const route = flow.route || [];
    packetEls.push({ flow, route, w });
    return `<g class="pkt pkt--${esc(kind)}" data-flow="${i}" opacity="0">
      <rect x="${-w / 2}" y="-11.5" width="${w}" height="23" rx="11.5"/>
      <text x="0" y="4">${esc(label)}</text>
    </g>`;
  }).join('');

  container.innerHTML = `<svg class="stage-svg" viewBox="${vb.join(' ')}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(config.ariaLabel || 'Animated network diagram')}">
    ${gridMarkup(vb, uid)}
    <g class="layer-links">${cables}</g>
    <g class="layer-nodes">${nodeMarkupStr}</g>
    <g class="layer-packets">${packetsStr}${noteStr}</g>
  </svg>`;

  const svg = container.querySelector('svg');
  const pktNodes = [...svg.querySelectorAll('.pkt')];
  const ringNodes = [...svg.querySelectorAll('.node.is-active')].map((el, i) => ({
    el, ring: el.querySelector('.node-ring'), glow: el.querySelector('.node-glow'), phase: i * 1.7
  }));

  function update(t) {
    for (const r of ringNodes) {
      if (r.ring) r.ring.setAttribute('opacity', (0.5 + 0.28 * Math.sin(t * 3.2 + r.phase)).toFixed(3));
      if (r.glow) r.glow.setAttribute('opacity', (0.1 + 0.05 * Math.sin(t * 3.2 + r.phase)).toFixed(3));
    }
    for (let i = 0; i < packetEls.length; i++) {
      const { flow, route, w } = packetEls[i];
      const el = pktNodes[i];
      if (!el || route.length < 2) { if (el) el.setAttribute('opacity', '0'); continue; }
      const dur = flow.dur ?? 1.9;
      const delay = flow.delay ?? 0;
      const cycle = Math.max(flow.every ?? (delay + dur + 1.5), delay + dur + 0.05);
      let local = -1;
      if (t >= delay) local = (t - delay) % cycle;
      if (local < 0 || local > dur) { el.setAttribute('opacity', '0'); continue; }
      const segs = route.length - 1;
      const raw = local / dur;
      const scaled = Math.min(0.999999, Math.max(0, raw) * segs);
      const idx = Math.floor(scaled);
      const eq = easeInOutSine(scaled - idx);
      const from = pos[route[idx]], to = pos[route[idx + 1]];
      if (!from || !to) { el.setAttribute('opacity', '0'); continue; }
      const x = from[0] + (to[0] - from[0]) * eq;
      const y = from[1] + (to[1] - from[1]) * eq - 8;
      // fade in and out quickly at the ends
      const fade = Math.min(1, raw / 0.04, (1 - raw) / 0.04);
      el.setAttribute('opacity', Math.max(0, fade).toFixed(3));
      el.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
    }
  }

  update(0);
  return { update, meta: { viewBox: vb } };
}
