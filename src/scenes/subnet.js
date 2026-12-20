const PRESETS = [
  { label: 'Home · /24', ip: '192.168.1.42', prefix: 24 },
  { label: 'Office · /26', ip: '10.0.5.130', prefix: 26 },
  { label: 'Lab · /28', ip: '172.16.20.200', prefix: 28 }
];

const toInt = (octets) => (((octets[0] << 24) >>> 0) + (octets[1] << 16) + (octets[2] << 8) + octets[3]) >>> 0;
const toDotted = (n) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join('.');
const maskFor = (prefix) => (prefix === 0 ? 0 : (0xFFFFFFFF << (32 - prefix)) >>> 0);
const fmt = (n) => n.toLocaleString('en-US');

export function mountSubnet(container, scene = {}) {
  const startIp = scene.ip || PRESETS[0].ip;
  const startPrefix = Math.max(8, Math.min(30, Number(scene.prefix ?? PRESETS[0].prefix)));
  const foundPreset = PRESETS.findIndex((p) => p.ip === startIp && p.prefix === startPrefix);
  const state = { octets: startIp.split('.').map(Number), prefix: startPrefix, preset: foundPreset };

  container.innerHTML = `<div class="scene-html"><div class="subnet-lab" data-focus="${scene.focus || 'all'}">
    <div class="subnet-head">
      <div>
        <span class="encap-kicker">INTERACTIVE SUBNET EXPLORER</span>
        <h3>An IP address is a street and a house number</h3>
      </div>
      <div class="subnet-presets" role="group" aria-label="Example networks">
        ${PRESETS.map((p, i) => `<button type="button" data-preset="${i}" class="${i === 0 ? 'is-active' : ''}">${p.label}</button>`).join('')}
      </div>
    </div>

    <div class="subnet-address" aria-live="polite">
      <div class="octets">
        ${[0, 1, 2, 3].map((o) => `<div class="octet">
          <div class="octet-value" data-octet="${o}">0</div>
          <div class="bits" data-octet="${o}">
            ${Array.from({ length: 8 }, (_, b) => `<span class="bit" data-bit="${o * 8 + b}">0</span>`).join('')}
          </div>
        </div>`).join('<span class="octet-dot">.</span>')}
      </div>
      <div class="bit-key">
        <span><i class="key-net"></i> Network bits <b data-key="net">24</b></span>
        <span><i class="key-host"></i> Host bits <b data-key="host">8</b></span>
        <span class="bit-key__hint">total 32 bits</span>
      </div>
    </div>

    <div class="subnet-controls">
      <div class="prefix-readout"><span>Prefix</span><b data-el="prefixBig">/24</b></div>
      <button type="button" class="subnet-step" data-el="minus" aria-label="Decrease prefix length">−</button>
      <input type="range" min="8" max="30" step="1" value="24" data-el="range" aria-label="Subnet prefix length">
      <button type="button" class="subnet-step" data-el="plus" aria-label="Increase prefix length">+</button>
      <span class="subnet-controls__mask">mask <b data-el="maskSmall">255.255.255.0</b></span>
    </div>

    <div class="subnet-results">
      <div class="subnet-result"><span>Network address</span><b data-el="network">—</b></div>
      <div class="subnet-result"><span>Subnet mask</span><b data-el="mask">—</b></div>
      <div class="subnet-result"><span>Broadcast address</span><b data-el="broadcast">—</b></div>
      <div class="subnet-result subnet-result--wide"><span>Usable host range</span><b data-el="rangeOut">—</b></div>
      <div class="subnet-result subnet-result--accent"><span>Usable hosts</span><b data-el="usable">—</b></div>
    </div>

    <p class="subnet-note" data-el="note" aria-live="polite"></p>
  </div></div>`;

  const root = container.querySelector('.subnet-lab');
  const q = (sel) => root.querySelector(sel);
  const qa = (sel) => [...root.querySelectorAll(sel)];
  const octetEls = qa('.octet-value');
  const bitEls = qa('.bit');
  const presetEls = qa('[data-preset]');
  const range = q('[data-el="range"]');
  const bigEls = {
    prefixBig: q('[data-el="prefixBig"]'), maskSmall: q('[data-el="maskSmall"]'), network: q('[data-el="network"]'),
    mask: q('[data-el="mask"]'), broadcast: q('[data-el="broadcast"]'), rangeOut: q('[data-el="rangeOut"]'),
    usable: q('[data-el="usable"]'), note: q('[data-el="note"]'), keyNet: q('[data-key="net"]'), keyHost: q('[data-key="host"]'),
    minus: q('[data-el="minus"]'), plus: q('[data-el="plus"]')
  };

  function render() {
    const ip = toInt(state.octets);
    const prefix = state.prefix;
    const mask = maskFor(prefix);
    const network = (ip & mask) >>> 0;
    const broadcast = (network | (~mask >>> 0)) >>> 0;
    const hostBits = 32 - prefix;
    const total = 2 ** hostBits;
    const usable = hostBits <= 1 ? total : Math.max(0, total - 2);
    const first = hostBits <= 1 ? network : (network + 1) >>> 0;
    const last = hostBits <= 1 ? broadcast : (broadcast - 1) >>> 0;

    octetEls.forEach((el, i) => {
      el.textContent = state.octets[i];
      el.classList.toggle('is-network', (i + 1) * 8 <= prefix);
      el.classList.toggle('is-host', i * 8 >= prefix);
    });
    bitEls.forEach((el, i) => {
      const octet = state.octets[i >> 3];
      el.textContent = (octet >> (7 - (i & 7))) & 1;
      el.classList.toggle('is-net', i < prefix);
      el.classList.toggle('is-host', i >= prefix);
      el.classList.toggle('is-boundary', i === prefix - 1);
    });
    presetEls.forEach((el, i) => el.classList.toggle('is-active', i === state.preset));
    range.value = String(prefix);
    bigEls.prefixBig.textContent = '/' + prefix;
    bigEls.maskSmall.textContent = toDotted(mask);
    bigEls.network.textContent = toDotted(network);
    bigEls.mask.textContent = toDotted(mask);
    bigEls.broadcast.textContent = toDotted(broadcast);
    bigEls.rangeOut.textContent = hostBits <= 1 ? `${toDotted(first)} – ${toDotted(last)}` : `${toDotted(first)} – ${toDotted(last)}`;
    bigEls.usable.textContent = fmt(usable);
    bigEls.keyNet.textContent = String(prefix);
    bigEls.keyHost.textContent = String(hostBits);
    bigEls.minus.disabled = prefix <= 8;
    bigEls.plus.disabled = prefix >= 30;
    bigEls.note.innerHTML = hostBits <= 1
      ? `A /<b>${prefix}</b> gives <b>${fmt(total)}</b> addresses and no broadcast address — handy for point-to-point links. Network <b>${toDotted(network)}</b>.`
      : `A /<b>${prefix}</b> leaves <b>${hostBits}</b> host bits: 2<sup>${hostBits}</sup> − 2 = <b>${fmt(usable)}</b> usable addresses. <b>${toDotted(network)}</b> names the network; <b>${toDotted(broadcast)}</b> reaches every host on it, so neither can be assigned to a device.`;
    root.dataset.prefix = String(prefix);
  }

  function setPreset(i) {
    const p = PRESETS[i];
    state.octets = p.ip.split('.').map(Number);
    state.prefix = p.prefix;
    state.preset = i;
    render();
  }
  function setPrefix(p) {
    state.prefix = Math.max(8, Math.min(30, p));
    state.preset = -1;
    render();
  }

  presetEls.forEach((el) => el.addEventListener('click', () => setPreset(Number(el.dataset.preset))));
  range.addEventListener('input', () => setPrefix(Number(range.value)));
  bigEls.minus.addEventListener('click', () => setPrefix(state.prefix - 1));
  bigEls.plus.addEventListener('click', () => setPrefix(state.prefix + 1));

  render();
  return { update() {}, duration: 0, animated: false };
}
