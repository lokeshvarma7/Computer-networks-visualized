const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const DATA_LABEL = '<b>HTTP data</b><span>“GET /index.html”</span>';
const block = (kind, title, sub) => `<div class="eb eb--${kind}"><b>${title}</b><span>${sub}</span></div>`;

function assemblyRows(order) {
  // order: array of row keys top -> bottom
  const defs = {
    data: {
      layer: 'Application', badge: 'L7', pdu: 'Data',
      blocks: `<div class="eb eb--data">${DATA_LABEL}</div>`
    },
    segment: {
      layer: 'Transport', badge: 'L4', pdu: 'Segment',
      blocks: `${block('tcp', 'TCP', 'header')}<div class="eb eb--data">${DATA_LABEL}</div>`
    },
    packet: {
      layer: 'Network', badge: 'L3', pdu: 'Packet',
      blocks: `${block('ip', 'IP', 'header')}${block('tcp', 'TCP', 'header')}<div class="eb eb--data">${DATA_LABEL}</div>`
    },
    frame: {
      layer: 'Link', badge: 'L2', pdu: 'Frame',
      blocks: `${block('eth', 'Ethernet', 'header')}${block('ip', 'IP', 'header')}${block('tcp', 'TCP', 'header')}<div class="eb eb--data">${DATA_LABEL}</div>${block('fcs', 'FCS', 'trailer')}`
    }
  };
  return order.map((key, i) => {
    const d = defs[key];
    return `<div class="asm-row" data-i="${i}">
      <div class="asm-row__layer"><span class="asm-row__badge">${d.badge}</span><span class="asm-row__name">${d.layer}</span></div>
      <div class="asm-row__track">${d.blocks}</div>
      <div class="asm-row__pdu"><span>${d.pdu}</span></div>
    </div>`;
  }).join('');
}

export function mountEncap(container, scene = {}) {
  const mode = scene.mode || 'assemble';
  let update = () => {};
  let duration = 8;

  if (mode === 'headers') {
    container.innerHTML = `<div class="scene-html"><div class="encap encap--headers">
      <div class="encap-head">
        <div><span class="encap-kicker">INSIDE ONE FRAME</span><h3>Every layer adds its own labels</h3></div>
        <span class="encap-head__hint">Click a layer in the text to think about it</span>
      </div>
      <div class="encap-grid encap-blocks">
        <div class="eb eb--eth" data-block="eth"><b>Ethernet</b><span>header · 14 B</span></div>
        <div class="eb eb--ip" data-block="ip"><b>IP</b><span>header · 20 B</span></div>
        <div class="eb eb--tcp" data-block="tcp"><b>TCP</b><span>header · 20 B</span></div>
        <div class="eb eb--data" data-block="data"><b>HTTP data</b><span>the payload</span></div>
        <div class="eb eb--fcs" data-block="fcs"><b>FCS</b><span>4 B</span></div>
      </div>
      <div class="encap-grid encap-pdus">
        <div class="pdu-row pdu-row--frame" data-level="frame" style="grid-column:1 / -1"><i></i><span>Frame <em>· Layer 2 — everything on the wire</em></span></div>
        <div class="pdu-row pdu-row--packet" data-level="packet" style="grid-column:2 / 5"><i></i><span>Packet <em>· Layer 3</em></span></div>
        <div class="pdu-row pdu-row--segment" data-level="segment" style="grid-column:3 / 5"><i></i><span>Segment <em>· Layer 4</em></span></div>
        <div class="pdu-row pdu-row--data" data-level="data" style="grid-column:4 / 5"><i></i><span>Data <em>· Layer 7</em></span></div>
      </div>
      <p class="encap-foot">Each layer reads only its own header, then hands the rest upward or downward.</p>
    </div></div>`;
    const root = container.querySelector('.encap');
    const levels = ['data', 'segment', 'packet', 'frame'];
    const blocksByLevel = { data: ['data'], segment: ['tcp', 'data'], packet: ['ip', 'tcp', 'data'], frame: ['eth', 'ip', 'tcp', 'data', 'fcs'] };
    const pduEls = [...root.querySelectorAll('.pdu-row')];
    const blockEls = [...root.querySelectorAll('.encap-blocks .eb')];
    const step = 1.9;
    duration = levels.length * step;
    update = (t) => {
      const i = Math.floor(t / step) % levels.length;
      const level = levels[i];
      pduEls.forEach((el) => el.classList.toggle('is-active', el.dataset.level === level));
      blockEls.forEach((el) => el.classList.toggle('is-active', blocksByLevel[level].includes(el.dataset.block)));
      root.dataset.level = level;
    };
  } else if (mode === 'fields') {
    const card = (kind, layer, title, chips, note) => `<article class="field-card field-card--${kind}">
      <header><span class="field-card__layer">${layer}</span><h3>${title}</h3></header>
      <div class="field-chips">${chips.map((c) => `<span>${esc(c)}</span>`).join('')}</div>
      <p>${esc(note)}</p>
    </article>`;
    container.innerHTML = `<div class="scene-html"><div class="encap encap--fields">
      <div class="encap-head">
        <div><span class="encap-kicker">HEADER LINE-UP</span><h3>A packet carries several addresses</h3></div>
      </div>
      <div class="fields-grid">
        ${card('eth', 'LAYER 2', 'Ethernet header', ['Dest MAC', 'Source MAC', 'EtherType', 'FCS trailer'], 'Who gets this frame on the local link?')}
        ${card('ip', 'LAYER 3', 'IP header', ['Version', 'TTL', 'Protocol', 'Source IP', 'Dest IP', 'Length'], 'Which host, across which networks?')}
        ${card('tcp', 'LAYER 4', 'TCP header', ['Source port', 'Dest port', 'Sequence #', 'Ack #', 'Flags', 'Window'], 'Which program — and which byte comes next?')}
        <article class="field-card field-card--data"><header><span class="field-card__layer">LAYER 7</span><h3>Payload</h3></header><div class="field-payload"><b>HTTP request</b><span>GET /index.html</span></div><p>The actual message, carried untouched inside every wrapper.</p></article>
      </div>
      <p class="encap-foot">Routers and switches only need the outer headers they understand — the payload is none of their business.</p>
    </div></div>`;
    const cards = [...container.querySelectorAll('.field-card')];
    const step = 1.6;
    duration = cards.length * step;
    update = (t) => {
      const i = Math.floor(t / step) % cards.length;
      cards.forEach((el, k) => el.classList.toggle('is-active', k === i));
    };
  } else if (mode === 'assemble' || mode === 'decap') {
    const order = mode === 'assemble' ? ['data', 'segment', 'packet', 'frame'] : ['frame', 'packet', 'segment', 'data'];
    container.innerHTML = `<div class="scene-html"><div class="encap encap--assembly" data-mode="${mode}">
      <div class="encap-head">
        <div><span class="encap-kicker">${mode === 'assemble' ? 'SENDER · GOING DOWN' : 'RECEIVER · GOING UP'}</span><h3>${mode === 'assemble' ? 'Wrapping the data, layer by layer' : 'Unwrapping the data, layer by layer'}</h3></div>
      </div>
      <div class="asm-list">${assemblyRows(order)}</div>
      <p class="encap-foot">At each layer the whole thing is wrapped in a new header — and on arrival those headers are stripped back off.</p>
    </div></div>`;
    const root = container.querySelector('.encap');
    const rows = [...root.querySelectorAll('.asm-row')];
    const step = 1.5, hold = 1.5;
    duration = rows.length * step + hold;
    update = (t) => {
      const local = t % duration;
      const current = Math.min(rows.length - 1, Math.floor(local / step));
      rows.forEach((el, i) => {
        el.classList.toggle('is-visible', i <= current);
        el.classList.toggle('is-current', i === current);
        el.classList.toggle('is-past', i < current);
      });
    };
  } else {
    // split — one message becomes numbered packets, then is reassembled
    const packets = [1, 2, 3];
    container.innerHTML = `<div class="scene-html"><div class="encap encap--split">
      <div class="encap-head">
        <div><span class="encap-kicker">ONE MESSAGE, MANY PACKETS</span><h3>Big things travel in small envelopes</h3></div>
      </div>
      <div class="split-source">
        <span class="split-side">Sender</span>
        <div class="split-msg"><span class="split-label">One long message</span><div class="split-text">“Hey! Here is the whole report — every paragraph, table and chart you asked for …”</div></div>
        <span class="split-size">≈ 4 KB</span>
      </div>
      <div class="split-arrow"><i></i><span>split into packets</span><i></i></div>
      <div class="split-packets">
        ${packets.map((n) => `<div class="split-packet" data-i="${n - 1}"><span class="sp-seq">#${n}</span><div class="sp-body"><b>chunk ${n} of 3</b><span>header · seq ${n} · 1.5 KB</span></div></div>`).join('')}
      </div>
      <div class="split-arrow"><i></i><span>sent separately, maybe by different routes</span><i></i></div>
      <div class="split-recv">
        <span class="split-side">Receiver</span>
        <div class="split-slots">
          ${packets.map((n) => `<div class="split-slot" data-i="${n - 1}"><span>#${n}</span><b>waiting…</b></div>`).join('')}
        </div>
        <span class="split-size">reassembled in order</span>
      </div>
      <p class="encap-foot">Sequence numbers let the receiver put the chunks back in the right order — even if they arrive out of order.</p>
    </div></div>`;
    const pktEls = [...container.querySelectorAll('.split-packet')];
    const slotEls = [...container.querySelectorAll('.split-slot')];
    const step = 1.35, hold = 1.5;
    duration = packets.length * step + hold;
    update = (t) => {
      const local = t % duration;
      const current = Math.min(packets.length - 1, Math.floor(local / step));
      pktEls.forEach((el, i) => { el.classList.toggle('is-current', i === current); el.classList.toggle('is-sent', i < current); });
      slotEls.forEach((el, i) => {
        const filled = i < current || (i === current && local >= step * 0.55);
        el.classList.toggle('is-filled', filled);
        el.classList.toggle('is-receiving', i === current && !filled);
        el.querySelector('b').textContent = filled ? 'chunk received ✓' : 'waiting…';
      });
    };
  }

  update(0);
  return { update, duration };
}
