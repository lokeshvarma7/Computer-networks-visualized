/* Lessons 8–9 · The Transport Layer */

/* ───────────────────────── Lesson 8 · TCP vs UDP ───────────────────────── */
const N8 = [
  { id: 'client', type: 'laptop', at: [-235, 88], label: 'Client app', sub: 'port 51234' },
  { id: 'switch', type: 'switch', at: [-80, 0], label: 'Network', sub: 'links & routers' },
  { id: 'server', type: 'server', at: [85, -88], label: 'Server app', sub: 'listening' }
];
const n8Scene = (opts = {}) => ({
  type: 'topology',
  ariaLabel: opts.aria || 'An application on a client talking to an application on a server',
  nodes: N8.map((n) => ({ ...n, active: (opts.active || []).includes(n.id), dim: (opts.dim || []).includes(n.id) })),
  links: [{ from: 'client', to: 'switch' }, { from: 'switch', to: 'server' }],
  flows: opts.flows || [], notes: opts.notes || []
});
const clientServer = (left, right, extra = {}) => ({
  type: 'sequence',
  ...extra,
  left: left || { name: 'Client', sub: 'application', icon: 'client' },
  right: right || { name: 'Server', sub: 'application', icon: 'server' }
});

const tcpVsUdp = {
  id: 'tcp-vs-udp',
  title: 'TCP vs UDP',
  summary: 'Two very different delivery contracts: TCP guarantees an orderly stream; UDP sends a datagram and moves on.',
  minutes: 7,
  goals: [
    { text: 'What the transport layer adds', step: 1 },
    { text: 'How TCP sets up and checks a conversation', step: 2 },
    { text: 'Why UDP skips the formalities', step: 3 },
    { text: 'How ports identify programs', step: 4 },
    { text: 'Which protocol to choose for which job', step: 5 }
  ],
  steps: [
    {
      short: 'Two delivery contracts', kind: 'concept', title: 'Two ways to deliver data',
      body: [
        'IP delivers packets between **hosts**. But a host is running many programs at once — a browser, a chat app, a game, a music stream. The **transport layer** decides which program a packet belongs to, and offers two very different services.',
        '**TCP** is careful and connection-oriented: it establishes a conversation, numbers every byte, retransmits losses and delivers an ordered stream. **UDP** is a bare datagram service: it sends a message without setting up, without acknowledgement and without retries.'
      ],
      blocks: [{ type: 'compare', cols: [
        { title: 'TCP', items: ['Connection setup before data', 'Reliable, in-order byte stream', 'Retransmits lost data', 'Flow and congestion control'] },
        { title: 'UDP', items: ['No connection setup', 'Independent datagrams', 'No retries or ordering', 'Low overhead, app controls reliability'] }
      ] }],
      scene: n8Scene({
        aria: 'A client application and a server application exchange two kinds of traffic',
        active: ['client', 'server'],
        notes: [{ at: 'switch', text: 'ports + IP', tone: 'accent' }],
        flows: [
          { route: ['client', 'switch', 'server'], label: 'TCP segment', kind: 'data', dur: 1.7, every: 4.0, delay: 0.2 },
          { route: ['client', 'switch', 'server'], label: 'UDP datagram', kind: 'udp', dur: 1.7, every: 4.0, delay: 2.2 }
        ]
      })
    },
    {
      short: 'TCP is careful', kind: 'how', title: 'TCP: a careful conversation',
      body: [
        'Before sending useful data, TCP performs a **three-way handshake** so both sides agree they are ready. Then every byte gets a sequence number, and the receiver acknowledges what it has received.',
        'If an acknowledgement is late, TCP resends the data. If packets arrive out of order, TCP sorts them out. The application sees a clean, reliable stream — as if a dedicated pipe existed between the two programs.'
      ],
      blocks: [
        { type: 'callout', tone: 'insight', text: '**TCP promises:** no lost bytes, no duplicate bytes, and bytes in order. The price is extra headers, a handshake and some waiting.' },
        { type: 'checklist', items: ['Connect: SYN → SYN-ACK → ACK', 'Transfer: numbered segments and acknowledgements', 'Close: FIN / ACK on both sides'] }
      ],
      scene: clientServer(
        { name: 'Browser', sub: 'TCP · port 51234', icon: 'client' },
        { name: 'Web server', sub: 'TCP · port 443', icon: 'server' },
        {
          kicker: 'TCP · RELIABLE STREAM',
          ariaLabel: 'TCP handshake followed by a reliable request and response',
          events: [
            { dir: 'r', label: 'SYN · seq=0', detail: '“Can we talk?”', kind: 'syn' },
            { dir: 'l', label: 'SYN-ACK · seq=0, ack=1', detail: '“Yes — I heard you.”', kind: 'syn' },
            { dir: 'r', label: 'ACK · ack=1', detail: '“Great, connection open.”', kind: 'ack' },
            { dir: 'r', label: 'GET /index.html', detail: 'sequence number on every byte', kind: 'http' },
            { dir: 'l', label: '200 OK · HTML', detail: 'acknowledged, ordered byte stream', kind: 'data' }
          ],
          foot: 'The app sees a perfect stream. TCP handles the mess underneath.'
        }
      )
    },
    {
      short: 'UDP is quick', kind: 'how', title: 'UDP: send it and move on',
      body: [
        '**UDP** has no handshake, no sequence numbers and no retransmissions. It wraps a message in a tiny 8-byte header and sends it. If it arrives, great; if not, the application finds out — or never does.',
        'That sounds reckless, but it is exactly what some jobs need. A DNS lookup is one small question and one small answer: setting up a full connection would cost more than the lookup itself. Voice calls and games prefer a late packet dropped over a delayed retransmission.'
      ],
      blocks: [
        { type: 'code', lang: 'UDP header · just 8 bytes', lines: [
          'Source port     Destination port',
          'Length          Checksum',
          '',
          '…and then the application’s message. No flags, no sequence numbers.'
        ] },
        { type: 'callout', tone: 'tip', text: '**UDP is not “unreliable” by accident.** It is deliberately minimal; applications that need reliability add it themselves at the application layer.' }
      ],
      scene: clientServer(
        { name: 'Client', sub: 'UDP · ephemeral port', icon: 'client' },
        { name: 'DNS resolver', sub: 'UDP · port 53', icon: 'server' },
        {
          kicker: 'UDP · FIRE AND FORGET',
          ariaLabel: 'A UDP DNS query and answer with no connection setup or acknowledgement',
          events: [
            { dir: 'r', label: 'DNS query · UDP/53', detail: 'one datagram — no handshake', kind: 'udp' },
            { dir: 'l', label: 'DNS answer · UDP/53', detail: 'one datagram back', kind: 'udp' },
            { dir: 'r', label: 'next query immediately', detail: 'no connection to close', kind: 'ctrl' }
          ],
          foot: 'Eight bytes of header, one question, one answer — done.'
        }
      )
    },
    {
      short: 'Ports', kind: 'depth', title: 'Ports: which program gets it?',
      body: [
        'An IP address finds a **host**. A **port number** finds a **process** inside that host. TCP and UDP both have 16-bit port numbers: 0–65535.',
        'The server side uses well-known ports so clients know where to knock: 80 for HTTP, 443 for HTTPS, 53 for DNS, 22 for SSH. The client picks a random **ephemeral port** (typically 49152–65535) for the reply to come back to.'
      ],
      blocks: [
        { type: 'table', head: ['Port', 'Protocol(s)', 'Service'], rows: [
          ['20 / 21', 'TCP', 'FTP data / control'],
          ['22', 'TCP', 'SSH — secure shell'],
          ['53', 'UDP / TCP', 'DNS — domain name system'],
          ['80', 'TCP', 'HTTP — web'],
          ['443', 'TCP / QUIC', 'HTTPS — web over TLS'],
          ['3306', 'TCP', 'MySQL database']
        ] },
        { type: 'formula', text: 'socket = (source IP, source port, dest IP, dest port)', note: 'This 4-tuple identifies one TCP connection.' }
      ],
      scene: n8Scene({
        aria: 'A client uses an ephemeral port to talk to a server listening on port 443',
        active: ['client', 'server'],
        notes: [
          { at: 'client', text: '192.168.1.10 : 51234', tone: 'blue' },
          { at: 'switch', text: 'IP + port → right process', tone: 'accent' },
          { at: 'server', text: '93.184.216.34 : 443', tone: 'green' }
        ],
        flows: [{ route: ['client', 'switch', 'server'], label: '→ :443', kind: 'req', dur: 1.8, every: 3.6, delay: 0.2 }]
      })
    },
    {
      short: 'Choosing a protocol', kind: 'tradeoff', title: 'Choosing TCP or UDP',
      body: [
        'Use **TCP** when losing or reordering data would break the result: web pages, email, file transfers, database queries. The overhead is worth it because correctness matters more than a few milliseconds.',
        'Use **UDP** when freshness matters more than perfection, or when the message is a tiny single exchange: DNS queries, live video/audio, online games, multicast and IoT telemetry. Modern **QUIC** (HTTP/3) even builds reliable, encrypted transport on top of UDP.'
      ],
      blocks: [
        { type: 'table', head: ['Need', 'Pick', 'Reason'], rows: [
          ['A web page or file must be exact', 'TCP', 'Every byte must arrive in order'],
          ['Live voice or video', 'UDP', 'A late packet is worse than a missing one'],
          ['One small question and answer', 'UDP', 'Lower latency, no setup'],
          ['HTTP/3 with encryption and reliability', 'QUIC over UDP', 'Modern transport built in userspace']
        ] },
        { type: 'callout', tone: 'note', text: '**Not a law:** applications can add reliability over UDP. The protocol just decides what the network guarantees for free.' }
      ],
      scene: n8Scene({
        aria: 'TCP and UDP traffic travel between the same client and server',
        active: ['client', 'server'],
        notes: [
          { at: 'client', text: 'web → TCP · DNS → UDP', tone: 'blue' },
          { at: 'server', text: 'listens on many ports', tone: 'green' }
        ],
        flows: [
          { route: ['client', 'switch', 'server'], label: 'TCP :443', kind: 'data', dur: 1.6, every: 5.2, delay: 0.2 },
          { route: ['client', 'switch', 'server'], label: 'UDP :53', kind: 'udp', dur: 1.6, every: 5.2, delay: 2.7 }
        ]
      })
    },
    {
      short: 'Recap', kind: 'recap', title: 'Transport layer, wrapped up',
      body: [
        'The transport layer gives programs an end-to-end channel. Ports pick the program; TCP adds reliability and order; UDP keeps things minimal and fast.',
        'Next we look inside TCP itself: the handshake that opens the connection, the sequence numbers that keep bytes in order, the retransmissions that recover from loss, and the teardown that closes it all.'
      ],
      blocks: [{ type: 'checklist', tone: 'green', items: [
        'IP addresses get data to a host; ports get it to the right program',
        'TCP offers a reliable, ordered byte stream after a handshake',
        'UDP offers unordered, unreliable datagrams with very low overhead',
        'Choose based on whether correctness or freshness matters more',
        'QUIC is a modern reliable transport built on UDP'
      ] }],
      scene: n8Scene({
        aria: 'A client and server maintain two conversations using TCP and UDP',
        active: ['client', 'switch', 'server'],
        notes: [{ at: 'switch', text: 'transport layer: ports + delivery', tone: 'accent' }],
        flows: [
          { route: ['server', 'switch', 'client'], label: '200 OK', kind: 'ok', dur: 1.8, every: 4.2, delay: 0.2 },
          { route: ['switch', 'client'], label: 'UDP reply', kind: 'udp', dur: 1.2, every: 4.2, delay: 2.4 }
        ]
      })
    }
  ]
};

/* ───────────────────────── Lesson 9 · TCP reliability ───────────────────────── */
const clientServer2 = (left, right, extra = {}) => ({
  type: 'sequence',
  left: left || { name: 'Client', sub: 'sender', icon: 'client' },
  right: right || { name: 'Server', sub: 'receiver', icon: 'server' },
  ...extra
});

const tcpReliability = {
  id: 'tcp-handshake-reliability',
  title: 'TCP: Handshake, Reliability & Teardown',
  summary: 'How TCP opens a connection, keeps bytes in order, recovers from loss and politely closes the conversation.',
  minutes: 10,
  goals: [
    { text: 'The three-way handshake', step: 1 },
    { text: 'Sequence and acknowledgement numbers', step: 2 },
    { text: 'Retransmission after loss', step: 3 },
    { text: 'Flow control and sliding windows', step: 4 },
    { text: 'Reordering out-of-arrival data', step: 5 },
    { text: 'The four-way teardown', step: 6 },
    { text: 'The full TCP lifecycle', step: 7 }
  ],
  steps: [
    {
      short: 'Three-way handshake', kind: 'how', title: 'Opening: the three-way handshake',
      body: [
        'TCP opens a connection with three small messages. The client sends **SYN** with an initial sequence number. The server replies **SYN-ACK**, acknowledging the client’s number and offering one of its own. The client sends **ACK** to confirm.',
        'After these three steps both sides know the other is alive and have agreed on starting sequence numbers. Only then does the application get to send real data.'
      ],
      blocks: [
        { type: 'seq', items: [
          ' SYN — client: “I want to connect. My sequence number starts here.”',
          ' SYN-ACK — server: “I heard you. Mine starts here.”',
          ' ACK — client: “Great, we’re connected.”'
        ] },
        { type: 'callout', tone: 'tip', text: '**Why three, not two?** Both sides must prove they can receive. A two-message exchange could be completed by a stale packet from an old connection.' }
      ],
      scene: clientServer2(
        { name: 'Client', sub: 'active opener', icon: 'client' },
        { name: 'Server', sub: 'passive listener', icon: 'server' },
        {
          kicker: 'TCP CONNECTION SETUP',
          ariaLabel: 'The TCP three-way handshake: SYN, SYN-ACK, ACK',
          events: [
            { dir: 'r', label: 'SYN · seq=100', detail: 'client proposes an initial sequence number', kind: 'syn' },
            { dir: 'l', label: 'SYN-ACK · seq=300, ack=101', detail: 'server acknowledges and proposes its own', kind: 'syn' },
            { dir: 'r', label: 'ACK · ack=301', detail: 'connection established — both directions ready', kind: 'ack' }
          ],
          foot: 'Three messages, two sequence numbers, one working connection.'
        }
      )
    },
    {
      short: 'Sequence & ACKs', kind: 'depth', title: 'Sequence numbers and acknowledgements',
      body: [
        'TCP does not number packets — it numbers **bytes**. A segment carries a sequence number for its first byte, and an acknowledgement number meaning “I have received everything up to (but not including) this byte.”',
        'If the client sends bytes 1–100, the server replies `ACK 101`. That single number confirms a whole range. Because ACKs are cumulative, losing one ACK does not necessarily mean resending data.'
      ],
      blocks: [
        { type: 'table', head: ['Field', 'Meaning'], rows: [
          ['Sequence number', 'Byte position of the first byte in this segment'],
          ['Acknowledgement number', 'Next byte the receiver expects'],
          ['ACK flag', 'Says the acknowledgement field is valid'],
          ['Window', 'How many bytes the receiver is willing to accept now']
        ] },
        { type: 'formula', text: 'send bytes 1–100  →  receiver replies ACK 101', note: '“I have 1–100. Send me 101 next.”' }
      ],
      scene: clientServer2(
        { name: 'Client', sub: 'sends bytes', icon: 'client' },
        { name: 'Server', sub: 'acknowledges bytes', icon: 'server' },
        {
          kicker: 'BYTE-STREAM ACCOUNTING',
          ariaLabel: 'Two data segments and two cumulative acknowledgements',
          events: [
            { dir: 'r', label: 'data · seq=1 (100 B)', detail: 'bytes 1–100 are on the wire', kind: 'data' },
            { dir: 'l', label: 'ACK · ack=101', detail: '“I have everything through byte 100.”', kind: 'ack' },
            { dir: 'r', label: 'data · seq=101 (80 B)', detail: 'next chunk starts where the last ended', kind: 'data' },
            { dir: 'l', label: 'ACK · ack=181', detail: 'cumulative confirmation', kind: 'ack' }
          ],
          foot: 'Sequence numbers count bytes; ACKs name the next byte expected.'
        }
      )
    },
    {
      short: 'Retransmission', kind: 'problem', title: 'Recovering from a lost segment',
      body: [
        'Packets get dropped on congested links. When a TCP segment never arrives, the receiver’s expected byte number never advances. After a **retransmission timeout** — or after receiving several duplicate ACKs — the sender sends the missing bytes again.',
        'The receiver uses sequence numbers to notice duplicates and discard them. From the application’s point of view the gap simply never existed.'
      ],
      blocks: [
        { type: 'callout', tone: 'warn', text: '**Loss is normal.** TCP assumes the network is lossy and plans for it. That is why it keeps a copy of unacknowledged data until it hears back.' },
        { type: 'checklist', tone: 'green', items: [
          'Segment seq=1 disappears somewhere in the network',
          'Receiver keeps sending ACK 1 (“still waiting for byte 1”)',
          'Sender times out and retransmits seq=1',
          'Receiver finally sends ACK 101 — and the stream continues'
        ] }
      ],
      scene: clientServer2(
        { name: 'Client', sub: 'sender', icon: 'client' },
        { name: 'Server', sub: 'receiver', icon: 'server' },
        {
          kicker: 'LOSS & RECOVERY',
          ariaLabel: 'A lost TCP segment is retransmitted after a timeout and then acknowledged',
          events: [
            { dir: 'r', label: 'data · seq=1', detail: 'lost in transit — never arrives', kind: 'data', lost: true },
            { dir: 'l', label: 'ACK · ack=1', detail: '“I am still waiting for byte 1.”', kind: 'ack' },
            { dir: 'r', label: 'retransmit · seq=1', detail: 'timeout expires — send it again', kind: 'data' },
            { dir: 'l', label: 'ACK · ack=101', detail: 'received — stream continues', kind: 'ack' }
          ],
          foot: 'Keep a copy, watch for ACKs, resend when silence gets too long.'
        }
      )
    },
    {
      short: 'Flow control', kind: 'depth', title: 'Flow control: the sliding window',
      body: [
        'A fast server can easily overwhelm a phone. Every TCP acknowledgement includes a **window** — the number of bytes the receiver can currently buffer. The sender may only have that much **unacknowledged data in flight**.',
        'As the application reads data, the window slides open and the sender can transmit more. If the receiver is overloaded, it advertises a zero window and the sender pauses. This is **flow control**: protecting the receiver, not the network.'
      ],
      blocks: [
        { type: 'formula', text: 'in-flight ≤ receiver window', note: 'The “window” advances as ACKs arrive — hence sliding window.' },
        { type: 'table', head: ['Situation', 'Receiver advertises', 'Sender does'], rows: [
          ['Application reading fast', 'Large window', 'Sends many segments before waiting'],
          ['Buffer almost full', 'Small window', 'Slows down, fewer segments in flight'],
          ['Buffer full', 'Window = 0', 'Stops sending until a window update arrives']
        ] }
      ],
      scene: clientServer2(
        { name: 'Fast sender', sub: 'server', icon: 'server' },
        { name: 'Slow receiver', sub: 'phone · window=2', icon: 'phone' },
        {
          kicker: 'SLIDING WINDOW · WINDOW = 2 SEGMENTS',
          ariaLabel: 'A sender transmits two segments per window and waits for acknowledgements',
          events: [
            { dir: 'r', label: 'data · seq=1', detail: 'segment 1 of window', kind: 'data' },
            { dir: 'r', label: 'data · seq=2', detail: 'segment 2 of window — now full', kind: 'data' },
            { dir: 'l', label: 'ACK · ack=3 · win=2', detail: 'buffer drained — window slides forward', kind: 'ack' },
            { dir: 'r', label: 'data · seq=3', detail: 'sender may now continue', kind: 'data' },
            { dir: 'l', label: 'ACK · ack=4 · win=1', detail: 'receiver tightens the window', kind: 'ack' }
          ],
          foot: 'The receiver controls the pace by advertising how much it can hold.'
        }
      )
    },
    {
      short: 'Reordering', kind: 'how', title: 'Putting out-of-order data back together',
      body: [
        'Packets on the Internet can take different paths and arrive out of order. TCP does not care: it buffers arriving segments and uses their sequence numbers to place each one in the right position.',
        'There is a gap until the missing segment arrives. Once it does, TCP can hand a continuous block of bytes to the application. Duplicate segments are simply discarded.'
      ],
      blocks: [
        { type: 'callout', tone: 'insight', text: '**The receiver reassembles.** Sequence numbers are the coordinates that let TCP rebuild the original byte stream, no matter how the pieces arrive.' },
        { type: 'seq', items: [
          'Segment seq=3 arrives first — buffered, cannot be delivered yet.',
          'Segment seq=1 arrives — still a gap at byte 2.',
          'Segment seq=2 arrives — the gap is filled.',
          'TCP delivers bytes 1–3 to the application in order.'
        ] }
      ],
      scene: clientServer2(
        { name: 'Sender', sub: 'sends three segments', icon: 'client' },
        { name: 'Receiver', sub: 'reassembles by sequence', icon: 'server' },
        {
          kicker: 'OUT-OF-ORDER ARRIVAL',
          ariaLabel: 'Three TCP segments arrive out of sequence and are reassembled',
          events: [
            { dir: 'r', label: 'arrives: seq=3', detail: 'buffer it — still missing 1 and 2', kind: 'data' },
            { dir: 'r', label: 'arrives: seq=1', detail: 'buffer it — still missing 2', kind: 'data' },
            { dir: 'r', label: 'arrives: seq=2', detail: 'gap filled — deliver 1, 2, 3 in order', kind: 'data' },
            { dir: 'l', label: 'ACK · ack=4', detail: '“Everything through byte 3 received.”', kind: 'ack' }
          ],
          foot: 'TCP turns a messy packet stream back into one tidy byte stream.'
        }
      )
    },
    {
      short: 'Four-way teardown', kind: 'how', title: 'Closing: the four-way teardown',
      body: [
        'Because a TCP connection is **full-duplex**, each side must close its own direction independently. The initiator sends **FIN**; the other side acknowledges it. It then sends its own **FIN**, which the initiator acknowledges.',
        'The initiator waits a short **TIME_WAIT** period before fully forgetting the connection. That delay catches any late duplicates from the old conversation so they cannot be mistaken for a brand-new one.'
      ],
      blocks: [
        { type: 'seq', items: [
          'Client → FIN: “I’m done sending.”',
          'Server → ACK: “I got your FIN.”',
          'Server → FIN: “I’m done sending too.”',
          'Client → ACK: “Got it — connection closed.”'
        ] },
        { type: 'callout', tone: 'note', text: '**Half-close:** after the first FIN, the client can no longer send but can still receive. This is useful when one side finishes early.' }
      ],
      scene: clientServer2(
        { name: 'Client', sub: 'initiates close', icon: 'client' },
        { name: 'Server', sub: 'closes other direction', icon: 'server' },
        {
          kicker: 'TCP CONNECTION TEARDOWN',
          ariaLabel: 'The TCP four-way teardown: FIN, ACK, FIN, ACK',
          events: [
            { dir: 'r', label: 'FIN · seq=181', detail: 'client is done sending', kind: 'fin' },
            { dir: 'l', label: 'ACK · ack=182', detail: 'server acknowledges the FIN', kind: 'ack' },
            { dir: 'l', label: 'FIN · seq=520', detail: 'server is done sending too', kind: 'fin' },
            { dir: 'r', label: 'ACK · ack=521', detail: 'client enters TIME_WAIT, then closes', kind: 'ack' }
          ],
          foot: 'Two directions, two FINs — a clean goodbye.'
        }
      )
    },
    {
      short: 'Recap', kind: 'recap', title: 'The whole TCP lifecycle',
      body: [
        'TCP opens with a handshake, counts every byte, acknowledges ranges, retransmits losses, respects the receiver’s window, reassembles out-of-order pieces and finally closes both directions with a four-way teardown.',
        'That is a lot of machinery — but it is why a web page arrives intact even when the underlying packets take different paths, get delayed or occasionally disappear.'
      ],
      blocks: [{ type: 'checklist', tone: 'green', items: [
        'SYN → SYN-ACK → ACK opens the connection',
        'Sequence numbers count bytes; ACKs name the next expected byte',
        'Lost segments are retransmitted after timeout or duplicate ACKs',
        'The receiver’s window controls how much can be in flight',
        'Out-of-order segments are buffered and reassembled',
        'FIN / ACK in each direction closes the connection'
      ] }],
      scene: {
        type: 'topology',
        ariaLabel: 'A completed TCP conversation between a client and a server',
        nodes: [
          { id: 'client', type: 'laptop', at: [-220, 85], label: 'Client', sub: 'TCP socket', active: true },
          { id: 'net', type: 'cloud', at: [-20, -75], label: 'IP network', sub: 'packets may reorder', active: true },
          { id: 'server', type: 'server', at: [180, 85], label: 'Server', sub: 'TCP socket', active: true }
        ],
        links: [{ from: 'client', to: 'net' }, { from: 'net', to: 'server' }],
        flows: [
          { route: ['client', 'net', 'server'], label: 'handshake · data', kind: 'req', dur: 2.0, every: 5.0, delay: 0.2 },
          { route: ['server', 'net', 'client'], label: 'ACK · response', kind: 'ack', dur: 2.0, every: 5.0, delay: 2.6 }
        ],
        notes: [
          { at: 'client', text: 'SYN → ACK → data → FIN', tone: 'blue' },
          { at: 'net', text: 'loss · reorder · delay', tone: 'warn' },
          { at: 'server', text: 'reliable byte stream ✓', tone: 'green' }
        ]
      }
    }
  ]
};

export const transportLessons = [tcpVsUdp, tcpReliability];