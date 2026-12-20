/* Lessons 1–3 · Foundations */

/* ───────────────────────── Lesson 1 · What Is a Network? ───────────────────────── */
const L1_NODES = [
  { id: 'client', type: 'laptop', at: [-280, 105], label: 'Your laptop', sub: '192.168.1.10' },
  { id: 'switch', type: 'switch', at: [-130, 0], label: 'Switch', sub: 'home LAN' },
  { id: 'router', type: 'router', at: [30, -95], label: 'Router', sub: 'default gateway' },
  { id: 'cloud', type: 'cloud', at: [175, 5], label: 'Internet', sub: 'many networks' },
  { id: 'server', type: 'server', at: [320, 105], label: 'Web server', sub: '93.184.216.34' }
];
const L1_LINKS = [
  { from: 'client', to: 'switch' }, { from: 'switch', to: 'router' },
  { from: 'router', to: 'cloud' }, { from: 'cloud', to: 'server' }
];
const l1Nodes = (active = [], dim = []) => L1_NODES.map((n) => ({ ...n, active: active.includes(n.id), dim: dim.includes(n.id) }));
const l1Scene = (opts = {}) => ({
  type: 'topology',
  ariaLabel: opts.aria || 'A laptop connected through a switch, router and the internet to a web server',
  nodes: l1Nodes(opts.active, opts.dim),
  links: L1_LINKS,
  flows: opts.flows || [],
  notes: opts.notes || []
});
const l1Journey = (every = 6.2, delay = 0.2) => ([
  { route: ['client', 'switch', 'router', 'cloud', 'server'], label: 'GET /', kind: 'req', every, delay, dur: 2.9 },
  { route: ['server', 'cloud', 'router', 'switch', 'client'], label: '200 OK', kind: 'reply', every, delay: delay + 3.1, dur: 2.9 }
]);

const whatIsANetwork = {
  id: 'what-is-a-network',
  title: 'What Is a Network?',
  summary: 'Two or more devices sharing a way to exchange data — and the rules that keep the conversation orderly.',
  minutes: 7,
  goals: [
    { text: 'What a network is for', step: 1 },
    { text: 'Nodes, links and packets', step: 2 },
    { text: 'The network edge vs. the network core', step: 4 },
    { text: 'Why protocols and layers matter', step: 5 },
    { text: 'The map of this course', step: 6 }
  ],
  steps: [
    {
      short: 'Meet the network', kind: 'concept', title: 'Meet the network',
      body: [
        'A **computer network** is a set of devices — phones, laptops, servers, printers — connected so they can exchange data. The moment two of them can send a message and understand the reply, you have a network.',
        'The Internet is not one giant network; it is millions of smaller networks glued together. In this course you will follow data across all of them, one layer at a time.'
      ],
      blocks: [{ type: 'callout', tone: 'insight', text: '**Insight.** Every video call, web page and chat message is just data broken into small pieces and passed from device to device.' }],
      scene: l1Scene({ aria: 'A laptop talks to a web server through a switch, a router and the internet', active: ['client', 'server'], flows: l1Journey() })
    },
    {
      short: 'Nodes, links & packets', kind: 'concept', title: 'Nodes, links and packets',
      body: [
        'Devices on a network are called **nodes** — hosts that send and receive data, and network devices that pass it along. The physical paths between them are **links**: copper cables, fibre strands or radio waves.',
        'We rarely send a whole file in one piece. It is chopped into small **packets**, each carrying a little data plus an address. Links carry packets one after another, which is why two devices can share the same cable.'
      ],
      blocks: [
        { type: 'terms', items: [
          { term: 'Node', text: 'Any device on the network — a laptop, printer, switch or server.' },
          { term: 'Link', text: 'The connection between two nodes: wired or wireless.' },
          { term: 'Packet', text: 'A small, self-contained chunk of data with an address attached.' }
        ] }
      ],
      scene: l1Scene({ aria: 'Packets travel from the laptop to the server and replies come back', active: ['client', 'switch', 'router', 'cloud', 'server'], flows: [
        { route: ['client', 'switch', 'router', 'cloud', 'server'], label: 'packet', kind: 'data', every: 3.1, delay: 0.1, dur: 2.3 },
        { route: ['server', 'cloud', 'router', 'switch', 'client'], label: 'ACK', kind: 'ack', every: 3.1, delay: 1.7, dur: 2.3 }
      ] })
    },
    {
      short: 'The network edge', kind: 'concept', title: 'The network edge and the core',
      body: [
        'Network people split the picture in two. The **edge** is where the users and applications live: your laptop, phone, smart TV and the servers hosting websites. These are the **end systems** — they create and consume the data.',
        'The **core** is the mesh of routers and high-speed links in between. Its job is not to understand your photos or emails, only to move packets quickly from one edge to another.'
      ],
      blocks: [{ type: 'compare', cols: [
        { title: 'Edge', items: ['Laptops, phones, servers', 'Run applications', 'Create and consume data'] },
        { title: 'Core', items: ['Routers and high-capacity links', 'Forward packets', 'No interest in the payload'] }
      ] }],
      scene: l1Scene({ aria: 'The laptop, switch and server at the edge, connected through the core', active: ['client', 'switch', 'server'], notes: [
        { at: 'client', text: 'edge · end system', tone: 'accent' },
        { at: 'server', text: 'edge · end system', tone: 'accent' }
      ], flows: l1Journey() })
    },
    {
      short: 'The network core', kind: 'how', title: 'Inside the core: forwarding',
      body: [
        'A packet does not fly straight from your laptop to a server. It hops from router to router, and each router makes one local decision: **which link should this packet leave on next?**',
        'The orange cables here are drawn as a single line, but in reality the core is a dense web of paths. If one link fails, routers can send packets around it — often without anyone noticing.'
      ],
      blocks: [{ type: 'callout', tone: 'note', text: '**A useful mental model:** the edge creates the mail; the core is the postal system that moves it.' }],
      scene: l1Scene({ aria: 'The router and internet cloud form the core that forwards packets between edge devices', active: ['router', 'cloud'], dim: ['client', 'server'], notes: [
        { at: 'router', text: 'forwards packets', tone: 'accent' },
        { at: 'cloud', text: 'network of networks', tone: 'blue' }
      ], flows: [
        { route: ['client', 'switch', 'router', 'cloud', 'server'], label: 'packet', kind: 'data', every: 2.7, delay: 0.2, dur: 2.2 }
      ] })
    },
    {
      short: 'Protocols & layers', kind: 'depth', title: 'Protocols: the rules of the road',
      body: [
        'If every vendor invented its own format, nothing would work together. A **protocol** is an agreed set of rules for a conversation: who speaks first, how messages are formatted, and what a reply means.',
        'A single packet uses several protocols at once, stacked in **layers**. Ethernet moves frames across one link, IP moves packets between networks, TCP looks after the conversation, and HTTP carries the web request itself.'
      ],
      blocks: [{ type: 'checklist', items: [
        'Ethernet — frames on the local link, addressed by MAC',
        'IP — packets between networks, addressed by IP',
        'TCP / UDP — which program, and how reliably',
        'HTTP, DNS, TLS — what the application actually wants'
      ] }],
      scene: l1Scene({ aria: 'Protocols at different layers cooperate along the path from laptop to server', active: ['switch', 'router', 'server'], notes: [
        { at: 'switch', text: 'Ethernet · frames', tone: 'blue' },
        { at: 'router', text: 'IP · routing', tone: 'green' },
        { at: 'server', text: 'HTTP · TLS', tone: 'accent' }
      ], flows: l1Journey(6.4) })
    },
    {
      short: 'Your course map', kind: 'recap', title: 'Your map of the course',
      body: [
        'You now have the big picture: devices at the edge, a forwarding core, packets as the unit of travel, and layers of protocols working together.',
        'Next you will build the stack from the bottom up — link layer, network layer, transport layer and applications — before putting it all together in a single web request.'
      ],
      blocks: [{ type: 'checklist', tone: 'green', items: [
        'Foundations — what a network is and how layered models work',
        'Link layer — Ethernet, switches, MAC addresses and ARP',
        'Network layer — IP addressing, subnets and routing',
        'Transport & applications — TCP, UDP, DNS, HTTP and TLS',
        'Capstone — the full life of a web request'
      ] }],
      scene: l1Scene({ aria: 'The whole path from laptop to server, ready for the rest of the course', active: ['client', 'switch', 'router', 'cloud', 'server'], flows: l1Journey(6.0) })
    }
  ]
};

/* ───────────────────────── Lesson 2 · OSI & TCP/IP Models ───────────────────────── */
const osiModels = {
  id: 'osi-tcp-ip-models',
  title: 'The OSI & TCP/IP Models',
  summary: 'Two ways to slice the same problem: how seven layers (or four) divide the work of moving data.',
  minutes: 7,
  goals: [
    { text: 'Why network designers split the job into layers', step: 1 },
    { text: 'The seven layers of the OSI model', step: 2 },
    { text: 'The four layers of the TCP/IP model', step: 3 },
    { text: 'How OSI and TCP/IP map onto each other', step: 4 },
    { text: 'Which devices and software live at which layer', step: 5 }
  ],
  steps: [
    {
      short: 'Why layers?', kind: 'concept', title: 'Why split the network into layers?',
      body: [
        'Moving data between two apps involves very different problems: encoding a picture, finding a server, surviving a lost packet, and sending voltage down a cable. Solving all of that in one blob would be impossible to change or reason about.',
        'A **layered model** gives each layer one clear job and a standard interface to the layers above and below. Each layer can be replaced without rewriting the others — Wi-Fi replaced Ethernet in your home without changing a single website.'
      ],
      blocks: [{ type: 'callout', tone: 'insight', text: '**Insight.** Layering is separation of concerns. Each layer trusts the one below it and serves the one above it.' }],
      scene: { type: 'stack', mode: 'compare' }
    },
    {
      short: 'The 7-layer OSI model', kind: 'concept', title: 'The OSI reference model',
      body: [
        'The **Open Systems Interconnection (OSI)** model was published by ISO in 1984 as a universal reference. It has seven layers, numbered from 1 at the bottom to 7 at the top.',
        'As data moves down the stack, each layer adds its own control information. The unit of data gets a new name at each stage — from **data** to **segment**, **packet**, **frame** and finally **bits**.'
      ],
      blocks: [
        { type: 'callout', tone: 'note', text: '**Remember the order:** All People Seem To Need Data Processing — Application, Presentation, Session, Transport, Network, Data Link, Physical.' },
        { type: 'table', head: ['Layer', 'One-line job'], rows: [
          ['7 · Application', 'Services and interfaces for user programs'],
          ['6 · Presentation', 'Encoding, encryption, compression'],
          ['5 · Session', 'Open, manage and close conversations'],
          ['4 · Transport', 'End-to-end delivery, ports, reliability'],
          ['3 · Network', 'Logical addressing and routing between networks'],
          ['2 · Data Link', 'Frames and MAC addresses on one local link'],
          ['1 · Physical', 'Raw bits on copper, fibre or radio']
        ] }
      ],
      scene: { type: 'stack', mode: 'osi' }
    },
    {
      short: 'The TCP/IP model', kind: 'concept', title: 'The TCP/IP model',
      body: [
        'OSI was designed first; the Internet grew up alongside a simpler rival called the **TCP/IP model**. It has just four layers, and it is what real software and hardware follow.',
        'The top three OSI layers are folded into a single **Application** layer, and the two lowest layers become **Network Access**. The middle layers, Transport and Internet, are almost identical to their OSI counterparts.'
      ],
      blocks: [{ type: 'checklist', tone: 'blue', items: [
        'Application — HTTP, DNS, SMTP, TLS: everything user-facing',
        'Transport — TCP and UDP: which process, and how reliably',
        'Internet — IP and ICMP: best-effort delivery between networks',
        'Network Access — Ethernet, Wi-Fi, ARP: putting bits on the medium'
      ] }],
      scene: { type: 'stack', mode: 'tcpip' }
    },
    {
      short: 'How they map', kind: 'depth', title: 'How OSI and TCP/IP fit together',
      body: [
        'The two models describe the same journey at different levels of detail. OSI is a teaching and design reference; TCP/IP is the working architecture of the Internet.',
        'Notice how the top three OSI layers all feed into one TCP/IP Application layer. In practice, a browser or TLS library may blend presentation, session and application concerns — which is exactly why TCP/IP keeps them together.'
      ],
      blocks: [{ type: 'table', head: ['OSI layer', 'TCP/IP layer', 'Example'], rows: [
        ['Application · Presentation · Session', 'Application', 'HTTP, DNS, TLS, JPEG'],
        ['Transport', 'Transport', 'TCP, UDP, QUIC'],
        ['Network', 'Internet', 'IP, ICMP'],
        ['Data Link · Physical', 'Network Access', 'Ethernet, Wi-Fi, fibre']
      ] }],
      scene: { type: 'stack', mode: 'compare' }
    },
    {
      short: 'Where each layer lives', kind: 'example', title: 'Where each layer lives',
      body: [
        'Every host runs the whole stack, but network devices usually stop at a certain layer. A **router** works up to Layer 3: it reads IP addresses to choose a path. A **switch** works at Layer 2: it reads MAC addresses to forward frames on one link.',
        'A simple hub or a cable has no idea what the data means — it just repeats or carries signals at Layer 1. Keeping devices at the lowest layer that has the information they need makes the network faster and simpler.'
      ],
      blocks: [{ type: 'callout', tone: 'insight', text: '**Rule of thumb:** a device only needs to understand the layers that help it do its job.' }],
      scene: { type: 'stack', mode: 'devices' }
    },
    {
      short: 'Recap', kind: 'recap', title: 'Your two mental models',
      body: [
        'OSI gives you seven tidy layers for understanding and troubleshooting. TCP/IP gives you the four layers the Internet actually runs on. You will use both names throughout the course.',
        'More important than the exact count is the habit: when a problem appears, ask **which layer is responsible?** That question will make every later lesson easier.'
      ],
      blocks: [{ type: 'checklist', tone: 'green', items: [
        'Layers divide the job and keep each part replaceable',
        'OSI has 7 layers: Application down to Physical',
        'TCP/IP has 4 layers: Application, Transport, Internet, Network Access',
        'Data changes name as it descends: data → segment → packet → frame → bits'
      ] }],
      scene: { type: 'stack', mode: 'compare' }
    }
  ]
};

/* ───────────────────────── Lesson 3 · Packets, Frames & Encapsulation ───────────────────────── */
const packetsEncap = {
  id: 'packets-frames-encapsulation',
  title: 'Packets, Frames & Encapsulation',
  summary: 'How a message gets chopped up, wrapped in layer after layer of headers, and unwrapped at the other end.',
  minutes: 7,
  goals: [
    { text: 'Why messages are split into packets', step: 1 },
    { text: 'What a header is for, and which headers exist', step: 2 },
    { text: 'How encapsulation adds a header at each layer', step: 3 },
    { text: 'How decapsulation strips headers on arrival', step: 4 },
    { text: 'The names of the data unit at every layer', step: 5 }
  ],
  steps: [
    {
      short: 'Messages become packets', kind: 'concept', title: 'Big messages travel in small envelopes',
      body: [
        'A web page, photo or video is too big to send in one piece. The sending computer splits it into **packets** — small chunks that can each find their own way across the network.',
        'That is what lets links be shared: while your video packet waits, someone else’s message can slip onto the wire. Each chunk is numbered so the receiver can put the message back together, even if the chunks take different routes.'
      ],
      blocks: [{ type: 'callout', tone: 'insight', text: '**Analogy:** shipping a bookshelf as numbered flat-pack boxes instead of one giant crate. Each box has a label and an order number.' }],
      scene: { type: 'encap', mode: 'split' }
    },
    {
      short: 'What is a header?', kind: 'depth', title: 'A header is the label on the envelope',
      body: [
        'A **header** is a small block of structured fields placed in front of the data. Different layers add different fields because they answer different questions — and a single frame carries several headers stacked one inside the other.',
        'The Ethernet header gets the frame to the next device on the link. The IP header gets the packet across networks. The TCP header gets it to the right program and keeps the byte stream in order.'
      ],
      blocks: [{ type: 'table', head: ['Header', 'Answers the question'], rows: [
        ['Ethernet (L2)', 'Which device on this link gets the frame?'],
        ['IP (L3)', 'Which host, across which networks?'],
        ['TCP (L4)', 'Which program — and which byte comes next?']
      ] }],
      scene: { type: 'encap', mode: 'fields' }
    },
    {
      short: 'Adding headers', kind: 'how', title: 'Encapsulation: down the stack',
      body: [
        '**Encapsulation** is the act of wrapping data in a layer’s header as it moves down the sending stack. The application hands over its data; TCP adds a header and calls the result a **segment**; IP wraps that in its own header to make a **packet**.',
        'Finally, on the way out of the network card, the data-link layer adds an Ethernet header (and a checksum trailer) to produce a **frame**. Each layer treats everything it receives as an opaque payload to carry.'
      ],
      blocks: [{ type: 'checklist', items: [
        'Application → data',
        'Transport adds TCP header → segment',
        'Network adds IP header → packet',
        'Link adds Ethernet header + FCS → frame'
      ] }],
      scene: { type: 'encap', mode: 'assemble' }
    },
    {
      short: 'Removing headers', kind: 'how', title: 'Decapsulation: up the stack',
      body: [
        'At the receiver the process runs in reverse. The network card checks the frame, strips the Ethernet header, and passes the **packet** up to IP. IP strips its header and hands the **segment** to TCP.',
        'TCP uses its header to place the bytes in the right order and passes pure **data** to the application. Each layer only reads and removes its own header — it never needs to understand the layers above it.'
      ],
      blocks: [{ type: 'callout', tone: 'note', text: '**Why it works:** each layer only reads its own header, so IP can run over Wi-Fi, fibre and even carrier pigeons without changing TCP.' }],
      scene: { type: 'encap', mode: 'decap' }
    },
    {
      short: 'One frame, many labels', kind: 'example', title: 'The same bytes, seen four ways',
      body: [
        'Depending on who is looking, the same piece of data has a different name. A TCP **segment** is a payload to IP. An IP **packet** is a payload to Ethernet. Only the outermost frame exists on the wire.',
        'When you look at a capture in Wireshark, you are seeing this stack of headers. The tool happily shows you the Ethernet frame, the IP packet inside it, the TCP segment inside that, and finally the HTTP request at the centre.'
      ],
      blocks: [{ type: 'table', head: ['PDU', 'Layer', 'Starts with…'], rows: [
        ['Data', '7 · Application', 'HTTP, DNS, or any app message'],
        ['Segment', '4 · Transport', 'TCP header'],
        ['Packet', '3 · Network', 'IP header'],
        ['Frame', '2 · Data Link', 'Ethernet header … ends with FCS']
      ] }],
      scene: { type: 'encap', mode: 'headers' }
    },
    {
      short: 'Recap', kind: 'recap', title: 'Wrapping and unwrapping',
      body: [
        'Packets make big messages shareable. Headers carry the addressing and control information each layer needs. Encapsulation wraps data on the way down; decapsulation unwraps it on the way up.',
        'Next time you see a packet in a network tool, picture the layers around it: an HTTP request inside a TCP segment, inside an IP packet, inside an Ethernet frame.'
      ],
      blocks: [{ type: 'checklist', tone: 'green', items: [
        'Messages are split into numbered packets',
        'Each layer adds a header with the fields it needs',
        'Encapsulation happens on send; decapsulation on receive',
        'PDU names: data → segment → packet → frame → bits'
      ] }],
      scene: { type: 'encap', mode: 'headers' }
    }
  ]
};

export const foundationsLessons = [whatIsANetwork, osiModels, packetsEncap];