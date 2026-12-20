import { icon } from '../lib/icons.js';
import { escapeHtml } from '../lib/text.js';
import { mountScene } from '../scenes/index.js';

const SRC_IP = '192.168.1.10';
const SRC_MAC = '3A:1B:4C:5D:6E:7F';
const NAT_IP = '203.0.113.7';
const GW_MAC = '9C:3D:5E:21:0B:44';
const LOCAL_MAC = '40:8D:5C:1A:77:E2';

const PROTOCOLS = {
  TCP: { unit: 'TCP segment', port: 443, kind: 'req', reply: 'SYN-ACK → 200 OK' },
  UDP: { unit: 'UDP datagram', port: 443, kind: 'udp', reply: 'no reply expected (QUIC)' },
  ICMP: { unit: 'ICMP echo request', port: null, kind: 'info', reply: 'Echo reply from the host' }
};
const DESTINATIONS = {
  web: { name: 'Web server · 93.184.216.34', ip: '93.184.216.34', mac: 'server MAC', label: 'Web server' },
  local: { name: 'Local NAS · 192.168.1.50', ip: '192.168.1.50', mac: LOCAL_MAC, label: 'NAS' }
};

const NODES = [
  { id: 'laptop', type: 'laptop', at: [-240, 95], label: 'Laptop', sub: SRC_IP },
  { id: 'switch', type: 'switch', at: [-90, 20], label: 'Switch', sub: 'home LAN' },
  { id: 'local', type: 'server', at: [70, 95], label: 'NAS', sub: '192.168.1.50' },
  { id: 'router', type: 'router', at: [-40, -85], label: 'Router', sub: 'NAT · gateway' },
  { id: 'cloud', type: 'cloud', at: [140, -85], label: 'Internet', sub: 'routers' },
  { id: 'web', type: 'server', at: [290, 25], label: 'Web server', sub: '93.184.216.34' }
];
const LINKS = [
  { from: 'laptop', to: 'switch' }, { from: 'switch', to: 'local' }, { from: 'switch', to: 'router' },
  { from: 'router', to: 'cloud' }, { from: 'cloud', to: 'web' }
];

let root, els;
let engine = null;
let raf = 0;
let lastFrame = 0;
let clock = 0;
let timers = [];
let busy = false;
let state = { protocol: 'TCP', destination: 'web', ttl: 64 };

function baseInspector(dest) {
  const remote = state.destination === 'web';
  const p = PROTOCOLS[state.protocol];
  return {
    'Source IP': SRC_IP,
    'Destination IP': dest.ip,
    'Source MAC': SRC_MAC,
    'Destination MAC': remote ? GW_MAC + ' (gateway)' : dest.mac,
    'Protocol': state.protocol + (p.port ? ' · port ' + p.port : ' · no ports'),
    'TTL': String(state.ttl),
    'Payload': p.unit
  };
}

function planHops() {
  const dest = DESTINATIONS[state.destination];
  const p = PROTOCOLS[state.protocol];
  const remote = state.destination === 'web';
  const hops = [];
  const first = baseInspector(dest);
  hops.push({
    id: 'laptop', tone: '', label: 'Laptop',
    text: `${p.unit} built — src ${SRC_IP}, dst ${dest.ip}, TTL ${state.ttl}${p.port ? ', port ' + p.port : ''}.`,
    inspector: first
  });

  if (!remote) {
    hops.push({
      id: 'switch', tone: '', label: 'Switch',
      text: `Frame forwarded only out the port leading to ${dest.mac} — the router never sees it.`,
      inspector: { ...first, 'Destination MAC': dest.mac }
    });
    hops.push({
      id: 'local', tone: 'ok', label: 'NAS',
      text: `Delivered locally. Switches do not decrement TTL — it is still ${state.ttl}.`,
      inspector: { ...first, 'Destination MAC': dest.mac, 'Note': 'arrived ✓' }
    });
    return { hops, route: ['laptop', 'switch', 'local'], ok: true, reply: p.reply };
  }

  hops.push({
    id: 'switch', tone: '', label: 'Switch',
    text: `Destination is off-link, so the frame goes to the gateway MAC ${GW_MAC}.`,
    inspector: { ...first, 'Destination MAC': GW_MAC + ' (gateway)' }
  });

  const afterRouter = state.ttl - 1;
  if (afterRouter <= 0) {
    hops.push({
      id: 'router', tone: 'error', label: 'Router · TTL expired',
      text: `TTL ${state.ttl} → 0. Router drops the packet and sends an ICMP Time Exceeded message back.`,
      inspector: { ...first, 'TTL': '0', 'Destination MAC': GW_MAC + ' (gateway)', 'Note': 'dropped ✕' }
    });
    return { hops, route: ['laptop', 'switch', 'router'], ok: false, failedAt: 'router' };
  }
  hops.push({
    id: 'router', tone: '', label: 'Router',
    text: `TTL ${state.ttl} → ${afterRouter}. NAT rewrites source ${SRC_IP} → ${NAT_IP}; a new Ethernet header is written for the next link.`,
    inspector: { ...first, 'Source IP': NAT_IP, 'Destination MAC': 'next-hop MAC', 'TTL': String(afterRouter) }
  });

  const afterCloud = Math.max(0, state.ttl - 2);
  if (afterCloud <= 0) {
    hops.push({
      id: 'cloud', tone: 'error', label: 'Internet · TTL expired',
      text: `TTL ${afterRouter} → 0 at an Internet router. Packet discarded; ICMP Time Exceeded is returned.`,
      inspector: { ...first, 'Source IP': NAT_IP, 'Destination MAC': 'next-hop MAC', 'TTL': '0', 'Note': 'dropped ✕' }
    });
    return { hops, route: ['laptop', 'switch', 'router', 'cloud'], ok: false, failedAt: 'cloud' };
  }
  hops.push({
    id: 'cloud', tone: '', label: 'Internet',
    text: `Routers forward the packet hop by hop toward ${dest.ip} using longest-prefix matching.`,
    inspector: { ...first, 'Source IP': NAT_IP, 'Destination MAC': 'next-hop MAC', 'TTL': String(afterCloud) }
  });
  hops.push({
    id: 'web', tone: 'ok', label: 'Web server',
    text: `Arrived at ${dest.ip}. ${p.reply}.`,
    inspector: { ...first, 'Source IP': NAT_IP, 'Destination MAC': 'server MAC', 'TTL': String(afterCloud), 'Note': 'arrived ✓' }
  });
  return { hops, route: ['laptop', 'switch', 'router', 'cloud', 'web'], ok: true, reply: p.reply };
}

function renderInspector(fields) {
  els.inspect.innerHTML = Object.entries(fields).map(([key, value]) =>
    `<div class="inspect-row"><span>${escapeHtml(key)}</span><b>${escapeHtml(value)}</b></div>`).join('');
}

function clearTimers() {
  timers.forEach(clearTimeout);
  timers = [];
}

function mountSceneFor(plan) {
  const p = PROTOCOLS[state.protocol];
  const flows = [{
    route: plan.route, label: state.protocol === 'ICMP' ? 'echo' : state.protocol === 'UDP' ? 'datagram' : 'SYN / GET',
    kind: p.kind, dur: 2.5, every: 99, delay: 0.1
  }];
  if (plan.ok) {
    flows.push({ route: [...plan.route].reverse(), label: state.protocol === 'ICMP' ? 'echo reply' : state.protocol === 'UDP' ? 'UDP' : 'SYN-ACK', kind: 'ok', dur: 2.5, every: 99, delay: 2.9 });
  } else {
    const back = [...plan.route].reverse();
    flows.push({ route: back, label: 'ICMP error', kind: 'err', dur: 2.0, every: 99, delay: 2.9 });
  }
  engine = mountScene(els.scene, {
    type: 'topology',
    ariaLabel: 'Animated packet lab showing a packet travelling hop by hop through a small network',
    nodes: NODES.map((n) => ({ ...n, active: plan.route.includes(n.id) })),
    links: LINKS,
    flows,
    notes: [{ at: 'router', text: 'NAT · TTL', tone: 'accent' }, { at: 'switch', text: 'MAC forwarding', tone: 'blue' }]
  });
}

function setStatus(text, kind) {
  els.status.textContent = text;
  els.status.dataset.state = kind;
}

function send() {
  if (busy) return;
  clearTimers();
  busy = true;
  els.send.disabled = true;
  const plan = planHops();
  els.log.innerHTML = '';
  mountSceneFor(plan);
  setStatus('Sending…', 'running');
  renderInspector(plan.hops[0].inspector);

  plan.hops.forEach((hop, i) => {
    timers.push(setTimeout(() => {
      const item = document.createElement('div');
      item.className = `log-item ${hop.tone === 'ok' ? 'is-ok' : hop.tone === 'error' ? 'is-error' : ''}`;
      item.innerHTML = `<i></i><span><b>${escapeHtml(hop.label)}</b> — ${escapeHtml(hop.text)}</span>`;
      els.log.appendChild(item);
      els.log.scrollTop = els.log.scrollHeight;
      renderInspector(hop.inspector);
    }, 550 + i * 700));
  });

  const doneAt = 550 + plan.hops.length * 700 + 500;
  timers.push(setTimeout(() => {
    busy = false;
    els.send.disabled = false;
    setStatus(plan.ok ? 'Delivered' : 'Time exceeded', plan.ok ? 'ok' : 'error');
  }, doneAt));
}

function reset() {
  clearTimers();
  busy = false;
  els.send.disabled = false;
  setStatus('Ready', 'ready');
  els.log.innerHTML = '<div class="log-empty">Send a packet to see each hop, the changing addresses and the TTL.</div>';
  renderInspector(baseInspector(DESTINATIONS[state.destination]));
  mountSceneFor({ hops: [], route: [], ok: true });
}

function onChange(event) {
  if (event.target === els.dest) state.destination = els.dest.value;
  if (event.target === els.ttl) state.ttl = Number(els.ttl.value);
  if (!busy) reset();
}

function onClick(event) {
  const protocolBtn = event.target.closest('[data-protocol]');
  if (protocolBtn) {
    state.protocol = protocolBtn.dataset.protocol;
    els.protocol.querySelectorAll('button').forEach((b) => b.classList.toggle('is-active', b === protocolBtn));
    if (!busy) reset();
    return;
  }
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (action === 'send') send();
  if (action === 'reset') reset();
}

function frame(ts) {
  if (!lastFrame) lastFrame = ts;
  const dt = Math.min(0.06, (ts - lastFrame) / 1000);
  lastFrame = ts;
  clock += dt;
  if (engine) engine.update(clock);
  raf = requestAnimationFrame(frame);
}

export const playgroundView = {
  mount(host) {
    root = host;
    root.innerHTML = `
      <div class="workspace workspace--page">
        <main class="page">
          <header class="page-hero">
            <span class="page-kicker">Interactive playground</span>
            <h1>Packet Lab</h1>
            <p class="page-lead">Build a packet, choose its destination and TTL, then watch it travel hop by hop. The inspector shows exactly which addresses change — and which do not.</p>
          </header>
          <section class="lab">
            <div class="card lab-stage">
              <div class="lab-stage__head">
                <div><span class="encap-kicker">LIVE NETWORK</span><h2>A small network, one packet</h2></div>
                <span class="lab-status" data-el="status" data-state="ready">Ready</span>
              </div>
              <div class="lab-canvas"><div class="stage__mount" data-el="scene"></div></div>
              <p class="lab-caption">Tip: try TTL 1 or 2 toward the web server to see ICMP Time Exceeded. Switches never decrement TTL — only routers do.</p>
            </div>
            <div class="lab-side">
              <div class="card lab-controls">
                <h3>Configure a packet</h3>
                <div class="control-field"><label for="lab-dest">Destination</label>
                  <select id="lab-dest" data-el="dest">
                    <option value="web">Web server · 93.184.216.34</option>
                    <option value="local">Local NAS · 192.168.1.50</option>
                  </select>
                </div>
                <div class="control-field"><label>Protocol</label>
                  <div class="segmented" data-el="protocol">
                    <button type="button" data-protocol="TCP" class="is-active">TCP</button>
                    <button type="button" data-protocol="UDP">UDP</button>
                    <button type="button" data-protocol="ICMP">ICMP</button>
                  </div>
                </div>
                <div class="control-field"><label for="lab-ttl">Time to live</label>
                  <select id="lab-ttl" data-el="ttl">
                    <option value="64">64 · normal</option>
                    <option value="16">16 · short</option>
                    <option value="4">4 · shorter</option>
                    <option value="2">2 · expires at the Internet</option>
                    <option value="1">1 · expires at the router</option>
                  </select>
                </div>
                <div class="control-actions">
                  <button type="button" class="btn-primary" data-action="send">${icon('send', { size: 15 })} Send packet</button>
                  <button type="button" class="btn-ghost" data-action="reset">${icon('trash', { size: 15 })} Reset</button>
                </div>
              </div>
              <div class="card lab-inspector"><h3>Packet inspector</h3><div data-el="inspect"></div></div>
              <div class="card lab-log"><h3>Hop log</h3><div class="log-list" data-el="log"><div class="log-empty">Send a packet to see each hop, the changing addresses and the TTL.</div></div></div>
            </div>
          </section>
        </main>
      </div>`;
    els = {
      scene: root.querySelector('[data-el="scene"]'),
      status: root.querySelector('[data-el="status"]'),
      dest: root.querySelector('[data-el="dest"]'),
      ttl: root.querySelector('[data-el="ttl"]'),
      protocol: root.querySelector('[data-el="protocol"]'),
      inspect: root.querySelector('[data-el="inspect"]'),
      log: root.querySelector('[data-el="log"]'),
      send: root.querySelector('[data-action="send"]')
    };
    root.addEventListener('click', onClick);
    els.dest.addEventListener('change', onChange);
    els.ttl.addEventListener('change', onChange);
    state = { protocol: 'TCP', destination: 'web', ttl: 64 };
    reset();
    raf = requestAnimationFrame(frame);
  },
  update() {},
  destroy() {
    clearTimers();
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    engine = null;
    if (root) root.removeEventListener('click', onClick);
    root = null;
    els = null;
  }
};