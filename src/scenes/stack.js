import { gridMarkup } from './iso.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const OSI = [
  { n: 7, name: 'Application', desc: 'Services that apps use to talk to the network', pdu: 'Data', tcp: 0, color: '#f3c08b' },
  { n: 6, name: 'Presentation', desc: 'Encoding, encryption and compression', pdu: 'Data', tcp: 0, color: '#f1d0a0' },
  { n: 5, name: 'Session', desc: 'Opening, managing and closing conversations', pdu: 'Data', tcp: 0, color: '#eeddb3' },
  { n: 4, name: 'Transport', desc: 'End-to-end delivery, ports and reliability', pdu: 'Segment', tcp: 1, color: '#a9cfda' },
  { n: 3, name: 'Network', desc: 'Logical addressing and routing between networks', pdu: 'Packet', tcp: 2, color: '#b9d3bc' },
  { n: 2, name: 'Data Link', desc: 'Frames and MAC addresses on one local link', pdu: 'Frame', tcp: 3, color: '#e8b699' },
  { n: 1, name: 'Physical', desc: 'Raw bits on copper, fibre or radio', pdu: 'Bits', tcp: 3, color: '#dcc9ba' }
];
const TCP = [
  { name: 'Application', desc: 'HTTP · DNS · SMTP · TLS', maps: 'OSI 5–7', color: '#f1c58f' },
  { name: 'Transport', desc: 'TCP · UDP · QUIC', maps: 'OSI 4', color: '#a9cfda' },
  { name: 'Internet', desc: 'IP · ICMP · routing', maps: 'OSI 3', color: '#b9d3bc' },
  { name: 'Network Access', desc: 'Ethernet · Wi-Fi · ARP', maps: 'OSI 1–2', color: '#e5b596' }
];
const DEVICE = [
  { text: 'Apps, browsers, HTTP', hint: 'users see this layer' },
  { text: 'TLS, compression', hint: 'formats the data' },
  { text: 'Sessions & cookies', hint: 'keeps conversations' },
  { text: 'TCP / UDP · ports', hint: 'OS transport stack' },
  { text: 'Router · IP address', hint: 'hops between networks' },
  { text: 'Switch · MAC address', hint: 'one link at a time' },
  { text: 'Cables, fibre, Wi-Fi', hint: 'signals & bits' }
];

const VB = [0, 0, 1000, 600];

function title(text, sub) {
  return `<text class="stack-kicker" x="60" y="42">LAYERED NETWORKING</text>
    <text class="stack-title" x="60" y="76">${esc(text)}</text>${sub ? `<text class="stack-sub" x="60" y="98">${esc(sub)}</text>` : ''}`;
}

export function mountStack(container, scene = {}) {
  const mode = scene.mode || 'osi';
  const uid = 'st' + Math.random().toString(36).slice(2, 8);
  let markup = '';
  let update = () => {};
  let duration = 9.5;

  if (mode === 'osi' || mode === 'devices') {
    const top = 128, h = 50, gap = 9;
    const yOf = (i) => top + i * (h + gap);
    const isDevices = mode === 'devices';
    const bars = OSI.map((layer, i) => {
      const y = yOf(i);
      return `<g class="layer-bar" data-i="${i}">
        <rect class="layer-bar__bg" x="70" y="${y}" width="620" height="${h}" rx="13" fill="${layer.color}"/>
        <rect class="layer-bar__rim" x="70" y="${y}" width="5" height="${h}" rx="2.5" fill="rgba(70,45,25,.28)"/>
        <text class="layer-num" x="98" y="${y + 31}">${layer.n}</text>
        <text class="layer-name" x="128" y="${y + 31}">${esc(layer.name)}</text>
        <text class="layer-desc" x="282" y="${y + 30}">${esc(layer.desc)}</text>
        ${isDevices ? '' : `<rect class="pdu-chip__bg" x="566" y="${y + 13}" width="100" height="24" rx="12"/><text class="pdu-chip__text" x="616" y="${y + 29}" text-anchor="middle">${esc(layer.pdu)}</text>`}
      </g>`;
    }).join('');

    const extras = isDevices
      ? OSI.map((layer, i) => {
          const y = yOf(i) + h / 2;
          const d = DEVICE[i];
          return `<g class="device-chip" data-i="${i}">
            <line class="device-link" x1="690" y1="${y}" x2="728" y2="${y}"/>
            <rect x="728" y="${y - 22}" width="222" height="44" rx="12"/>
            <text class="device-chip__main" x="746" y="${y - 3}">${esc(d.text)}</text>
            <text class="device-chip__sub" x="746" y="${y + 13}">${esc(d.hint)}</text>
          </g>`;
        }).join('')
      : '';

    const rail = isDevices ? '' : `
      <g class="stack-rail">
        <text class="stack-rail__label" x="852" y="122" text-anchor="middle">DATA UNIT</text>
        <line x1="852" y1="140" x2="852" y2="${yOf(6) + h + 10}"/>
        <path d="M845 ${yOf(6) + h + 4} L852 ${yOf(6) + h + 14} L859 ${yOf(6) + h + 4}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <g class="stack-token">
          <rect x="-50" y="-15" width="100" height="30" rx="15"/>
          <text x="0" y="4.5" text-anchor="middle">Data</text>
        </g>
      </g>`;

    markup = `<svg class="stage-svg stack-scene" viewBox="${VB.join(' ')}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Animated diagram of the seven-layer OSI model">
      ${gridMarkup(VB, uid)}
      ${title(isDevices ? 'Where each layer lives' : 'The 7-layer OSI model', isDevices ? 'One stack, different jobs — and the devices or software that do them.' : 'Each layer has one job, and serves the layer above it.')}
      ${bars}
      ${extras}
      ${rail}
      <text class="stack-foot" x="70" y="580">${isDevices ? 'A router understands up to Layer 3; a switch up to Layer 2. End hosts run the whole stack.' : 'On the sender, data travels down from Layer 7 to Layer 1. On the receiver, it climbs back up.'}</text>
    </svg>`;
    container.innerHTML = `<div class="stage-svg-wrap">${markup}</div>`;
    const svg = container.querySelector('svg');
    const barsEls = [...svg.querySelectorAll('.layer-bar')];
    const devEls = [...svg.querySelectorAll('.device-chip')];
    const token = svg.querySelector('.stack-token');
    const tokenText = token?.querySelector('text');
    const tokenRect = token?.querySelector('rect');
    const step = 1.22;
    duration = 7 * step;
    update = (t) => {
      const active = Math.floor(t / step) % 7;
      barsEls.forEach((el, i) => el.classList.toggle('is-active', i === active));
      devEls.forEach((el, i) => el.classList.toggle('is-active', i === active));
      if (token) {
        const layer = OSI[active];
        const local = (t % step) / step;
        const y = yOf(active) + h / 2 + Math.sin(local * Math.PI * 2) * 2;
        token.setAttribute('transform', `translate(852 ${y.toFixed(2)})`);
        tokenText.textContent = layer.pdu;
        const w = Math.max(64, layer.pdu.length * 7.2 + 30);
        tokenRect.setAttribute('x', (-w / 2).toFixed(1));
        tokenRect.setAttribute('width', w.toFixed(1));
      }
    };
  } else if (mode === 'tcpip') {
    const top = 138, h = 72, gap = 17, x = 130, w = 590;
    const yOf = (i) => top + i * (h + gap);
    const bars = TCP.map((layer, i) => {
      const y = yOf(i);
      return `<g class="layer-bar tcp-bar" data-i="${i}">
        <rect class="layer-bar__bg" x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="${layer.color}"/>
        <rect class="layer-bar__rim" x="${x}" y="${y}" width="6" height="${h}" rx="3" fill="rgba(70,45,25,.28)"/>
        <text class="layer-name tcp-bar__name" x="${x + 30}" y="${y + 32}">${esc(layer.name)}</text>
        <text class="layer-desc tcp-bar__desc" x="${x + 30}" y="${y + 54}">${esc(layer.desc)}</text>
        <rect class="map-chip__bg" x="${x + w - 104}" y="${y + 24}" width="82" height="25" rx="12.5"/>
        <text class="map-chip__text" x="${x + w - 63}" y="${y + 40.5}" text-anchor="middle">${esc(layer.maps)}</text>
      </g>`;
    }).join('');
    markup = `<svg class="stage-svg stack-scene" viewBox="${VB.join(' ')}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Animated diagram of the four-layer TCP/IP model">
      ${gridMarkup(VB, uid)}
      ${title('The TCP/IP model', 'The four layers the real Internet actually runs on.')}
      ${bars}
      <g class="stack-rail">
        <text class="stack-rail__label" x="854" y="${top - 8}" text-anchor="middle">DATA UNIT</text>
        <line x1="854" y1="${top + 8}" x2="854" y2="${yOf(3) + h + 12}"/>
        <path d="M847 ${yOf(3) + h + 6} L854 ${yOf(3) + h + 16} L861 ${yOf(3) + h + 6}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <g class="stack-token"><rect x="-50" y="-15" width="100" height="30" rx="15"/><text x="0" y="4.5" text-anchor="middle">Data</text></g>
      </g>
      <text class="stack-foot" x="${x}" y="580">Some texts split Network Access into Data Link and Physical — the TCP/IP model groups them together.</text>
    </svg>`;
    container.innerHTML = `<div class="stage-svg-wrap">${markup}</div>`;
    const svg = container.querySelector('svg');
    const barsEls = [...svg.querySelectorAll('.layer-bar')];
    const token = svg.querySelector('.stack-token');
    const tokenText = token.querySelector('text');
    const tokenRect = token.querySelector('rect');
    const pdus = ['Data', 'Segment', 'Packet', 'Frame'];
    const step = 1.8;
    duration = 4 * step;
    update = (t) => {
      const active = Math.floor(t / step) % 4;
      barsEls.forEach((el, i) => el.classList.toggle('is-active', i === active));
      const layer = TCP[active];
      token.setAttribute('transform', `translate(854 ${(yOf(active) + h / 2).toFixed(2)})`);
      tokenText.textContent = pdus[active];
      const tw = Math.max(64, pdus[active].length * 7.2 + 30);
      tokenRect.setAttribute('x', (-tw / 2).toFixed(1));
      tokenRect.setAttribute('width', tw.toFixed(1));
    };
  } else {
    // compare: OSI 7 layers on the left, TCP/IP 4 layers on the right, mapping bands between
    const lx = 52, lw = 396, ltop = 140, lh = 47, lgap = 9;
    const ly = (i) => ltop + i * (lh + lgap);
    const rx = 556, rw = 322;
    const centers = OSI.map((_, i) => ly(i) + lh / 2);
    const tcpCenters = [
      (centers[0] + centers[2]) / 2,
      centers[3],
      centers[4],
      (centers[5] + centers[6]) / 2
    ];
    const tcpTop = [tcpCenters[0] - 46, tcpCenters[1] - 32, tcpCenters[2] - 32, tcpCenters[3] - 46];
    const tcpHeight = [92, 64, 64, 92];
    let bands = '';
    // connector band for layers 5–7 → Application
    bands += `<path class="map-band" data-tcp="0" d="M${lx + lw} ${ly(0)} H${lx + lw + 18} Q${lx + lw + 42} ${ly(0)} ${lx + lw + 42} ${ly(0) + 18} V${ly(2) + lh - 18} Q${lx + lw + 42} ${ly(2) + lh} ${lx + lw + 58} ${ly(2) + lh} H${rx} V${ly(0)} H${lx + lw + 58} Q${lx + lw + 42} ${ly(0)} ${lx + lw + 42} ${ly(0) + 18} V${ly(0) + 18} Z" fill="${OSI[0].color}" opacity=".55"/>`;
    // simpler bands: polygon per TCP/IP layer bridging the mapped OSI range
    bands = TCP.map((layer, ti) => {
      const mapped = OSI.map((o, i) => ({ o, i })).filter(({ o }) => o.tcp === ti);
      const yTop = ly(mapped[0].i);
      const yBot = ly(mapped[mapped.length - 1].i) + lh;
      const yMid = (yTop + yBot) / 2;
      const tTop = tcpTop[ti], tBot = tcpTop[ti] + tcpHeight[ti], tMid = (tTop + tBot) / 2;
      const x1 = lx + lw, x2 = rx;
      const bend = x1 + 32;
      return `<path class="map-band" data-tcp="${ti}" d="M${x1} ${yTop} H${bend} Q${x1 + 58} ${yTop} ${x1 + 58} ${yMid - 4} V${yMid + 4} Q${x1 + 58} ${yBot} ${bend} ${yBot} H${x1} Z" fill="${layer.color}" opacity=".42"/>
        <path class="map-band-line" data-tcp="${ti}" d="M${x1} ${yTop} H${bend} Q${x1 + 58} ${yTop} ${x1 + 58} ${yMid - 4} V${yMid + 4} Q${x1 + 58} ${yBot} ${bend} ${yBot} H${x1}" fill="none" stroke="rgba(92,64,42,.42)" stroke-width="1.4"/>
        <line class="map-join" data-tcp="${ti}" x1="${x1 + 58}" y1="${yMid}" x2="${x2}" y2="${tMid}"/>`;
    }).join('');
    // Start bands at the right edge of the OSI bars; use a simpler ribbon (filled quad) for each mapping.
    bands = TCP.map((layer, ti) => {
      const mapped = OSI.map((o, i) => ({ o, i })).filter(({ o }) => o.tcp === ti);
      const yTop = ly(mapped[0].i);
      const yBot = ly(mapped[mapped.length - 1].i) + lh;
      const yMid = (yTop + yBot) / 2;
      const tTop = tcpTop[ti], tBot = tcpTop[ti] + tcpHeight[ti], tMid = (tTop + tBot) / 2;
      const x1 = lx + lw, x2 = rx;
      return `<path class="map-band" data-tcp="${ti}" d="M${x1} ${yTop} C${x1 + 44} ${yTop}, ${x2 - 44} ${tTop}, ${x2} ${tTop} L${x2} ${tBot} C${x2 - 44} ${tBot}, ${x1 + 44} ${yBot}, ${x1} ${yBot} Z" fill="${layer.color}" opacity=".5"/>
        <path class="map-band-line" data-tcp="${ti}" d="M${x1} ${yMid} C${x1 + 50} ${yMid}, ${x2 - 50} ${tMid}, ${x2} ${tMid}" fill="none" stroke="rgba(92,64,42,.4)" stroke-width="1.4" stroke-dasharray="3 5"/>`;
    }).join('');

    const leftBars = OSI.map((layer, i) => {
      const y = ly(i);
      return `<g class="layer-bar osi-bar" data-i="${i}">
        <rect class="layer-bar__bg" x="${lx}" y="${y}" width="${lw}" height="${lh}" rx="12" fill="${layer.color}"/>
        <rect class="layer-bar__rim" x="${lx}" y="${y}" width="5" height="${lh}" rx="2.5" fill="rgba(70,45,25,.28)"/>
        <text class="layer-num" x="${lx + 26}" y="${y + 29}">${layer.n}</text>
        <text class="layer-name osi-bar__name" x="${lx + 52}" y="${y + 29}">${esc(layer.name)}</text>
        <text class="pdu-chip__text pdu-inline" x="${lx + lw - 14}" y="${y + 29}" text-anchor="end">${esc(layer.pdu)}</text>
      </g>`;
    }).join('');
    const rightBars = TCP.map((layer, i) => {
      const y = tcpTop[i], h = tcpHeight[i];
      return `<g class="layer-bar tcp-bar" data-i="${i}">
        <rect class="layer-bar__bg" x="${rx}" y="${y}" width="${rw}" height="${h}" rx="14" fill="${layer.color}"/>
        <rect class="layer-bar__rim" x="${rx}" y="${y}" width="5" height="${h}" rx="2.5" fill="rgba(70,45,25,.28)"/>
        <text class="layer-name tcp-bar__name" x="${rx + 26}" y="${y + 30}">${esc(layer.name)}</text>
        <text class="layer-desc tcp-bar__desc" x="${rx + 26}" y="${y + 50}">${esc(layer.desc)}</text>
      </g>`;
    }).join('');

    markup = `<svg class="stage-svg stack-scene" viewBox="${VB.join(' ')}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Animated diagram mapping the OSI model to the TCP/IP model">
      ${gridMarkup(VB, uid)}
      ${title('Two models, one stack', 'OSI is the teaching model. TCP/IP is what the Internet actually uses.')}
      <text class="stack-col-title" x="${lx + lw / 2}" y="126" text-anchor="middle">OSI · 7 LAYERS</text>
      <text class="stack-col-title" x="${rx + rw / 2}" y="126" text-anchor="middle">TCP/IP · 4 LAYERS</text>
      ${bands}
      ${leftBars}
      ${rightBars}
      <text class="stack-foot" x="${lx}" y="580">The top three OSI layers are usually just one Application layer in TCP/IP.</text>
    </svg>`;
    container.innerHTML = `<div class="stage-svg-wrap">${markup}</div>`;
    const svg = container.querySelector('svg');
    const leftEls = [...svg.querySelectorAll('.osi-bar')];
    const rightEls = [...svg.querySelectorAll('.tcp-bar')];
    const bandEls = [...svg.querySelectorAll('.map-band')];
    const step = 1.22;
    duration = 7 * step;
    update = (t) => {
      const active = Math.floor(t / step) % 7;
      const tcp = OSI[active].tcp;
      leftEls.forEach((el, i) => el.classList.toggle('is-active', i === active));
      rightEls.forEach((el, i) => el.classList.toggle('is-active', i === tcp));
      bandEls.forEach((el, i) => el.classList.toggle('is-active', Number(el.dataset.tcp) === tcp));
    };
  }

  update(0);
  return { update, duration };
}
