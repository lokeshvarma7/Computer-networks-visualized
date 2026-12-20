/* Lessons 4–7 · The Link Layer and the Network Layer */

const node = (id, type, at, label, sub, extra = {}) => ({ id, type, at, label, sub, ...extra });

/* ───────────────────────── Lesson 4 · Ethernet & Switching ───────────────────────── */
const L4 = [
  node('pca', 'pc', [-205, 88], 'PC A', '192.168.1.10'),
  node('switch', 'switch', [-55, 0], 'Switch', 'Layer 2'),
  node('pcb', 'pc', [95, -88], 'PC B', '192.168.1.11'),
  node('printer', 'pc', [115, 90], 'Printer', '192.168.1.20')
];
const L4_LINKS = [
  { from: 'pca', to: 'switch' }, { from: 'pcb', to: 'switch' }, { from: 'printer', to: 'switch' }
];
const l4Scene = (opts = {}) => ({
  type: 'topology',
  ariaLabel: opts.aria || 'Four devices connected to a central Ethernet switch',
  nodes: L4.map((n) => ({ ...n, ...(opts.nodes?.[n.id] || {}), active: (opts.active || []).includes(n.id), dim: (opts.dim || []).includes(n.id) })),
  links: opts.links || L4_LINKS,
  flows: opts.flows || [],
  notes: opts.notes || []
});

const ethernetSwitching = {
  id: 'ethernet-switching',
  title: 'Ethernet & Switching',
  summary: 'How devices on the same local link address frames, share the wire, and why switches replaced hubs.',
  minutes: 8,
  goals: [
    { text: 'Why Ethernet is the language of local links', step: 1 },
    { text: 'What a MAC address identifies', step: 2 },
    { text: 'How a switch learns and forwards frames', step: 3 },
    { text: 'Why switches beat hubs and collisions', step: 4 },
    { text: 'Broadcast domains and VLANs', step: 5 }
  ],
  steps: [
    {
      short: 'One link, many devices', kind: 'concept', title: 'Ethernet: the shared local link',
      body: [
        '**Ethernet** is the family of rules that almost every wired local network uses. It defines the shape of the plugs and cables, how a **frame** is formatted, and how devices take turns putting frames onto the wire.',
        'A modern Ethernet link is a **switched** network: each device plugs into its own port on a switch, and the switch carries frames between ports. The devices form one local network — called a LAN — and can talk directly without a router.'
      ],
      blocks: [{ type: 'callout', tone: 'insight', text: '**Insight.** Ethernet is a Layer 2 (data-link) technology. It moves frames across *one* local link — it has no idea how to reach another city, or even another subnet.' }],
      scene: l4Scene({
        aria: 'PC A sends a frame through a switch to PC B while the printer is also attached',
        active: ['pca', 'pcb'], flows: [{ route: ['pca', 'switch', 'pcb'], label: 'frame', kind: 'data', dur: 1.8, every: 3.4, delay: 0.2 }]
      })
    },
    {
      short: 'MAC addresses', kind: 'concept', title: 'MAC addresses: names for the network card',
      body: [
        'Every Ethernet network interface has a **MAC address** — a 48-bit identifier written as six pairs of hexadecimal digits, like `3A:1B:4C:5D:6E:7F`. It is burned in at the factory and travels with the hardware.',
        'A MAC address is a **local** name. It only has to be unique on the link where the frame travels. When a frame crosses a router into another network, the old MAC addresses are stripped off and new ones are written for the next hop.'
      ],
      blocks: [
        { type: 'terms', items: [
          { term: '48 bits', text: 'Six bytes, written as six hex pairs: 3A:1B:4C:5D:6E:7F.' },
          { term: 'OUI', text: 'The first three bytes identify the manufacturer (the Organizationally Unique Identifier).' },
          { term: 'Broadcast', text: 'FF:FF:FF:FF:FF:FF reaches every device on the local link.' }
        ] },
        { type: 'formula', text: '3A : 1B : 4C : 5D : 6E : 7F', note: 'vendor prefix (OUI) ····· device serial number' }
      ],
      scene: l4Scene({
        aria: 'Each device on the LAN is labelled with its MAC address',
        active: ['pca', 'pcb'],
        notes: [
          { at: 'pca', text: 'MAC 3A:1B:4C:5D:6E:7F', tone: 'accent' },
          { at: 'pcb', text: 'MAC 7C:2D:8E:11:A4:C0', tone: 'blue' },
          { at: 'printer', text: 'MAC 9F:04:6A:33:D2:18', tone: 'green' }
        ],
        flows: [{ route: ['pca', 'switch', 'pcb'], label: 'dst = 7C:2D:…', kind: 'data', dur: 1.9, every: 3.5, delay: 0.2 }]
      })
    },
    {
      short: 'Learning & forwarding', kind: 'how', title: 'How a switch learns where everyone lives',
      body: [
        'A switch starts with an empty **MAC address table**. Whenever a frame arrives, it reads the **source MAC** and remembers which port it came from. Then it looks up the **destination MAC** to decide where to send the frame.',
        'If the destination is already in the table, the switch forwards the frame out of just that one port — a **unicast**. If the destination is unknown, it **floods** the frame out of every other port and waits for a reply to learn the answer.'
      ],
      blocks: [
        { type: 'table', head: ['Destination MAC', 'Port', 'Learned from'], rows: [
          ['3A:1B:4C:5D:6E:7F', '1', 'Frame from PC A'],
          ['7C:2D:8E:11:A4:C0', '2', 'Frame from PC B'],
          ['9F:04:6A:33:D2:18', '3', 'Frame from Printer']
        ] },
        { type: 'seq', items: [
          'Frame from PC A arrives on port 1 — record PC A → port 1.',
          'Look up destination 7C:2D:… — it is on port 2.',
          'Forward only out of port 2. The printer never sees the frame.'
        ] }
      ],
      scene: l4Scene({
        aria: 'A switch forwards a unicast frame from PC A only to PC B',
        active: ['switch', 'pcb'], dim: ['printer'],
        notes: [
          { at: 'switch', text: 'PC B → port 2 ✓', tone: 'green' },
          { at: 'printer', text: 'not involved', tone: 'dark' }
        ],
        flows: [{ route: ['pca', 'switch', 'pcb'], label: 'dst 7C:2D:…', kind: 'data', dur: 1.9, every: 3.5, delay: 0.3 }]
      })
    },
    {
      short: 'Hubs vs switches', kind: 'depth', title: 'Collisions: why switches replaced hubs',
      body: [
        'Before switches, devices shared a **hub** — a simple repeater that copied every incoming signal out of every other port. All ports formed one **collision domain**, so if two devices transmitted at once their signals collided and both had to back off and retry.',
        'A switch gives every port its own collision domain and forwards only where the frame needs to go. Devices can transmit at full speed simultaneously, which is why modern Ethernet is **full-duplex** and collision detection is a thing of the past.'
      ],
      blocks: [{ type: 'compare', cols: [
        { title: 'Hub · Layer 1', items: ['Repeats bits to every port', 'One collision domain', 'Half-duplex: devices take turns', 'Wastes bandwidth on every link'] },
        { title: 'Switch · Layer 2', items: ['Forwards frames by MAC address', 'One collision domain per port', 'Full-duplex on every link', 'Learns and filters traffic'] }
      ] }],
      scene: {
        type: 'topology',
        ariaLabel: 'A hub repeats a transmission to every device, causing a collision',
        nodes: [
          node('pca', 'pc', [-205, 88], 'PC A', 'transmitting', { active: true }),
          node('pcb', 'pc', [95, -88], 'PC B', 'transmitting', { active: true }),
          node('hub', 'hub', [-55, 0], 'Hub', 'one collision domain', { active: true }),
          node('printer', 'pc', [115, 90], 'Printer', 'receives everything', { dim: true })
        ],
        links: [
          { from: 'pca', to: 'hub' }, { from: 'pcb', to: 'hub' }, { from: 'printer', to: 'hub' }
        ],
        flows: [
          { route: ['pca', 'hub', 'pcb'], label: 'collision ✕', kind: 'err', dur: 1.7, every: 3.2, delay: 0.2 },
          { route: ['pcb', 'hub', 'pca'], label: 'collision ✕', kind: 'err', dur: 1.7, every: 3.2, delay: 0.2 }
        ],
        notes: [{ at: 'hub', text: 'CSMA/CD · back off & retry', tone: 'red' }]
      }
    },
    {
      short: 'Broadcast domains & VLANs', kind: 'tradeoff', title: 'Broadcast domains and VLANs',
      body: [
        'A switch forwards unknown and broadcast frames everywhere within its **broadcast domain**. That is fine for a small office, but hundreds of devices flooding each other becomes noise. A router (or a Layer 3 switch) is needed to separate broadcast domains.',
        '**VLANs** let one physical switch pretend to be several separate switches. Ports are assigned to a VLAN, frames never cross between VLANs on their own, and a router can forward between them when needed. It is segmentation without buying more hardware.'
      ],
      blocks: [
        { type: 'callout', tone: 'warn', text: '**Watch out:** a broadcast stays inside its VLAN. Devices in different VLANs can only talk through a router or Layer 3 switch.' },
        { type: 'checklist', tone: 'green', items: [
          'VLAN 10 — Sales: ports 1–8, subnet 192.168.10.0/24',
          'VLAN 20 — Engineering: ports 9–16, subnet 192.168.20.0/24',
          'A router routes between the two subnets — and separates their broadcast domains.'
        ] }
      ],
      scene: {
        type: 'topology',
        ariaLabel: 'A PC in VLAN 10 reaches a PC in VLAN 20 only by passing through a router',
        nodes: [
          node('pca', 'pc', [-232, 86], 'Sales PC', 'VLAN 10 · .10.5', { active: true }),
          node('sw1', 'switch', [-88, 0], 'Switch 1', 'VLAN 10 access', { active: true }),
          node('router', 'router', [52, -88], 'Router', 'inter-VLAN routing', { active: true }),
          node('sw2', 'switch', [186, 0], 'Switch 2', 'VLAN 20 access', { active: true }),
          node('pcb', 'pc', [296, 90], 'Eng PC', 'VLAN 20 · .20.8')
        ],
        links: [
          { from: 'pca', to: 'sw1' }, { from: 'sw1', to: 'router', kind: 'secure' },
          { from: 'router', to: 'sw2', kind: 'secure' }, { from: 'sw2', to: 'pcb' }
        ],
        flows: [{ route: ['pca', 'sw1', 'router', 'sw2', 'pcb'], label: 'to VLAN 20', kind: 'data', dur: 2.6, every: 5.2, delay: 0.2 }],
        notes: [
          { at: 'sw1', text: 'VLAN 10 · Sales', tone: 'blue' },
          { at: 'router', text: 'routes between VLANs', tone: 'accent' },
          { at: 'pcb', text: 'VLAN 20 · Eng', tone: 'green' }
        ]
      }
    },
    {
      short: 'Recap', kind: 'recap', title: 'Ethernet and switching, wrapped up',
      body: [
        'Ethernet moves frames across one local link. MAC addresses identify interfaces locally, switches learn which port leads to which MAC, and VLANs slice one switch into separate broadcast domains.',
        'Next question: a host knows its destination’s IP address — but how does it learn the MAC address to put on the frame? That is ARP.'
      ],
      blocks: [{ type: 'checklist', tone: 'green', items: [
        'Ethernet is a Layer 2 protocol for one local link',
        'MAC addresses are 48-bit local identifiers; FF:FF:FF:FF:FF:FF is broadcast',
        'Switches learn source MACs and forward by destination MAC',
        'A hub shares one collision domain; each switch port is its own',
        'VLANs separate broadcast domains on the same hardware'
      ] }],
      scene: l4Scene({
        aria: 'PC A sends a frame to PC B through the switch while the printer stays quiet',
        active: ['pca', 'switch', 'pcb'], dim: ['printer'],
        flows: [{ route: ['pca', 'switch', 'pcb'], label: 'unicast frame', kind: 'data', dur: 1.9, every: 3.4, delay: 0.2 }],
        notes: [{ at: 'switch', text: 'learn · look up · forward', tone: 'accent' }]
      })
    }
  ]
};

/* ───────────────────────── Lesson 5 · ARP ───────────────────────── */
const ARP_NODES = [
  node('client', 'laptop', [-245, 88], 'Laptop', '192.168.1.10'),
  node('switch', 'switch', [-95, -5], 'Switch', 'floods broadcasts'),
  node('printer', 'pc', [55, -92], 'Printer', '192.168.1.12'),
  node('router', 'router', [200, 85], 'Router', '192.168.1.1')
];
const ARP_LINKS = [
  { from: 'client', to: 'switch' }, { from: 'printer', to: 'switch' }, { from: 'router', to: 'switch' }
];
const arpScene = (opts = {}) => ({
  type: 'topology',
  ariaLabel: opts.aria || 'A laptop, printer and router connected to one switch',
  nodes: ARP_NODES.map((n) => ({ ...n, active: (opts.active || []).includes(n.id), dim: (opts.dim || []).includes(n.id) })),
  links: ARP_LINKS, flows: opts.flows || [], notes: opts.notes || []
});

const arp = {
  id: 'arp',
  title: 'ARP: Finding a MAC Address',
  summary: 'Your laptop knows the next hop’s IP address — ARP turns it into a MAC address so the frame can be delivered.',
  minutes: 6,
  goals: [
    { text: 'The problem ARP solves', step: 1 },
    { text: 'The broadcast ARP request', step: 2 },
    { text: 'The unicast ARP reply', step: 3 },
    { text: 'How the ARP cache avoids repeat questions', step: 4 },
    { text: 'Watch a full ARP exchange', step: 5 }
  ],
  steps: [
    {
      short: 'The missing MAC', kind: 'problem', title: 'I have the IP — but which MAC?',
      body: [
        'Suppose your laptop (`192.168.1.10`) wants to send a packet to the Internet. It compares the destination IP with its own subnet mask, sees it is **outside** the local network, and decides to hand the packet to its **default gateway**, `192.168.1.1`.',
        'IP tells the laptop *where* to send the packet. But Ethernet needs a **destination MAC address** to build the frame. The laptop knows the router’s IP — and nothing else.'
      ],
      blocks: [{ type: 'callout', tone: 'insight', text: '**The gap:** IP addresses are logical and global; Ethernet needs a hardware address that is local to the link. **ARP** (Address Resolution Protocol) bridges the two.' }],
      scene: arpScene({
        aria: 'The laptop needs to reach the router at 192.168.1.1 but does not know its MAC address',
        active: ['client', 'router'], dim: ['printer'],
        notes: [
          { at: 'client', text: 'dst IP 192.168.1.1', tone: 'accent' },
          { at: 'router', text: 'MAC = ???', tone: 'red' }
        ]
      })
    },
    {
      short: 'ARP request', kind: 'how', title: 'The ARP request: shouting to the whole link',
      body: [
        'The laptop broadcasts an **ARP request**: “Who has `192.168.1.1`? Tell `192.168.1.10`.” It puts the Ethernet **broadcast address** `FF:FF:FF:FF:FF:FF` on the frame, so the switch floods it to every device on the LAN.',
        'Every host receives the request. Only the device whose IP matches answers; the others quietly discard it. (The sender’s own MAC is included so the reply can be sent directly back.)'
      ],
      blocks: [
        { type: 'code', lang: 'ARP request', lines: [
          'Who has 192.168.1.1?  Tell 192.168.1.10',
          '',
          'Ethernet dst:  FF:FF:FF:FF:FF:FF   ← broadcast',
          'Ethernet src:  3A:1B:4C:5D:6E:7F   ← laptop'
        ] }
      ],
      scene: arpScene({
        aria: 'An ARP request from the laptop is flooded by the switch to the printer and the router',
        active: ['client', 'switch', 'printer', 'router'],
        notes: [{ at: 'switch', text: 'flood to every port', tone: 'blue' }],
        flows: [
          { route: ['client', 'switch', 'printer'], label: 'Who has .1?', kind: 'query', dur: 2.2, every: 4.2, delay: 0.2 },
          { route: ['client', 'switch', 'router'], label: 'Who has .1?', kind: 'query', dur: 2.2, every: 4.2, delay: 0.2 }
        ]
      })
    },
    {
      short: 'ARP reply', kind: 'how', title: 'The ARP reply: a quiet, direct answer',
      body: [
        'The router recognises its own IP address and sends an **ARP reply** directly back to the laptop. Because the request told it the laptop’s MAC, this reply is **unicast** — the switch sends it out of one port only.',
        'The reply carries the router’s MAC address. Now the laptop can build the Ethernet frame: destination IP is still the remote server, but destination MAC is the gateway.'
      ],
      blocks: [
        { type: 'code', lang: 'ARP reply', lines: [
          '192.168.1.1 is at 9C:3D:5E:21:0B:44',
          '',
          'Ethernet dst:  3A:1B:4C:5D:6E:7F   ← laptop (unicast)',
          'Ethernet src:  9C:3D:5E:21:0B:44   ← router'
        ] },
        { type: 'callout', tone: 'tip', text: '**Request = broadcast, reply = unicast.** That pattern keeps ARP lightweight: only the device that owns the address answers.' }
      ],
      scene: arpScene({
        aria: 'The router sends a unicast ARP reply back through the switch to the laptop',
        active: ['client', 'router', 'switch'], dim: ['printer'],
        notes: [
          { at: 'router', text: '192.168.1.1 is at 9C:3D:…0B:44', tone: 'green' },
          { at: 'printer', text: 'ignores the request', tone: 'dark' }
        ],
        flows: [{ route: ['router', 'switch', 'client'], label: 'it’s me · 9C:3D:…', kind: 'ack', dur: 1.9, every: 3.6, delay: 0.2 }]
      })
    },
    {
      short: 'The ARP cache', kind: 'depth', title: 'The ARP cache: remembering the answer',
      body: [
        'Broadcasting for every frame would be wasteful, so each host keeps an **ARP cache** — a small table mapping IP addresses to MAC addresses. Entries are learned from requests and replies, and they expire after a few minutes so stale hardware changes get refreshed.',
        'Before sending, a host checks its cache. A hit means the frame can leave immediately. A miss triggers an ARP request. You can inspect the cache yourself with `arp -a` on Windows, macOS or Linux.'
      ],
      blocks: [
        { type: 'code', lang: 'arp -a', lines: [
          'Interface: 192.168.1.10',
          '  192.168.1.1     9c-3d-5e-21-0b-44   dynamic',
          '  192.168.1.12    40-8d-5c-1a-77-e2   dynamic'
        ] },
        { type: 'table', head: ['State', 'What happens'], rows: [
          ['Cache hit', 'Use the stored MAC immediately'],
          ['Cache miss', 'Broadcast an ARP request and wait'],
          ['Entry expires', 'Next use triggers a fresh ARP exchange']
        ] }
      ],
      scene: arpScene({
        aria: 'The laptop now remembers the router’s MAC address in its ARP cache and sends the frame',
        active: ['client', 'router'],
        notes: [
          { at: 'client', text: 'ARP cache: .1 → 9C:3D:5E:…', tone: 'green' },
          { at: 'router', text: 'next hop reached', tone: 'accent' }
        ],
        flows: [{ route: ['client', 'switch', 'router'], label: 'frame → gateway', kind: 'data', dur: 1.9, every: 3.4, delay: 0.2 }]
      })
    },
    {
      short: 'Recap', kind: 'recap', title: 'ARP from start to finish',
      body: [
        'ARP resolves an IP address on the local link into a MAC address. One broadcast question, one unicast answer, then the mapping is cached for next time.',
        'If ARP comes back empty, the host cannot build the frame — which is why a wrong subnet mask or a missing gateway shows up as “destination host unreachable” even when the cable is fine.'
      ],
      blocks: [{ type: 'checklist', tone: 'green', items: [
        'ARP maps a local IPv4 address to a MAC address',
        'The request is broadcast to FF:FF:FF:FF:FF:FF',
        'The reply is unicast back to the requester',
        'Hosts cache IP → MAC mappings and expire them',
        'ARP works only within one local network; a router answers for remote destinations'
      ] }],
      scene: {
        type: 'sequence',
        kicker: 'ARP EXCHANGE · LAPTOP ↔ ROUTER',
        ariaLabel: 'Sequence diagram of an ARP request and reply between a laptop and its gateway',
        left: { name: 'Laptop', sub: '192.168.1.10', icon: 'client' },
        right: { name: 'Router', sub: '192.168.1.1', icon: 'client' },
        events: [
          { dir: 'r', label: 'Who has 192.168.1.1?', detail: 'ARP request · broadcast to FF:FF:FF:FF:FF:FF', kind: 'query' },
          { dir: 'l', label: '192.168.1.1 is at 9C:3D:…0B:44', detail: 'ARP reply · unicast to the laptop', kind: 'ack' },
          { dir: 'r', label: 'frame → gateway', detail: 'ARP cache hit — no more questions', kind: 'data' }
        ],
        foot: 'One broadcast question, one quiet answer — then the laptop remembers.'
      }
    }
  ]
};

/* ───────────────────────── Lesson 6 · IP Addressing & Subnets ───────────────────────── */
const L6_NODES = [
  node('laptop', 'laptop', [-250, 88], 'Laptop', '192.168.1.10'),
  node('switch', 'switch', [-98, -5], 'Switch', 'LAN'),
  node('router', 'router', [52, -88], 'Router', '192.168.1.1 · 203.0.113.7'),
  node('cloud', 'cloud', [200, 6], 'Internet', 'public networks'),
  node('server', 'server', [330, 100], 'Web server', '93.184.216.34')
];
const l6Scene = (opts = {}) => ({
  type: 'topology',
  ariaLabel: opts.aria || 'A private home network connected through a router to the public Internet',
  nodes: L6_NODES.map((n) => ({ ...n, active: (opts.active || []).includes(n.id), dim: (opts.dim || []).includes(n.id) })),
  links: [{ from: 'laptop', to: 'switch' }, { from: 'switch', to: 'router' }, { from: 'router', to: 'cloud' }, { from: 'cloud', to: 'server' }],
  flows: opts.flows || [], notes: opts.notes || []
});

const ipSubnets = {
  id: 'ip-addressing-subnets',
  title: 'IP Addressing & Subnets',
  summary: 'Every interface gets an address — and a mask that splits it into a network part and a host part.',
  minutes: 9,
  goals: [
    { text: 'What an IPv4 address really is', step: 1 },
    { text: 'Private addresses and NAT', step: 2 },
    { text: 'Network bits vs. host bits', step: 3 },
    { text: 'Subnetting a network by hand', step: 4 },
    { text: 'Borrowing bits: the CIDR table', step: 5 },
    { text: 'Putting subnets together', step: 6 }
  ],
  steps: [
    {
      short: 'Anatomy of an IP', kind: 'concept', title: 'Every interface needs an address',
      body: [
        'An **IPv4 address** is a 32-bit number written as four decimal octets, like `192.168.1.10`. Each octet is 8 bits, so the address is really a string of 32 ones and zeros: `11000000.10101000.00000001.00001010`.',
        'The address belongs to an **interface**, not to the whole computer. A router has one IP address on every network it connects to — one for the LAN, another for the ISP link — which is exactly why it can sit between them.'
      ],
      blocks: [
        { type: 'terms', items: [
          { term: 'IPv4', text: '32 bits, about 4.3 billion addresses, written as four dotted decimals.' },
          { term: 'IPv6', text: '128 bits, written in hex with colons — enough for every grain of sand on Earth.' },
          { term: 'Interface', text: 'One network attachment (Wi-Fi card, Ethernet port, router port) with its own address.' }
        ] },
        { type: 'formula', text: '192 . 168 . 1 . 10', note: '4 octets × 8 bits = 32 bits' }
      ],
      scene: l6Scene({
        aria: 'A laptop and router have private addresses while the web server has a public address',
        active: ['laptop', 'router', 'server'],
        notes: [
          { at: 'laptop', text: 'private · 192.168.1.10', tone: 'blue' },
          { at: 'router', text: 'two interfaces, two IPs', tone: 'accent' },
          { at: 'server', text: 'public · 93.184.216.34', tone: 'green' }
        ]
      })
    },
    {
      short: 'Private vs public', kind: 'depth', title: 'Private addresses and NAT',
      body: [
        'Some IPv4 ranges are reserved for **private networks**. They are reused in millions of homes and offices because they never appear on the public Internet: `10.0.0.0/8`, `172.16.0.0/12`, and `192.168.0.0/16`.',
        'When a private host talks to the Internet, the router performs **NAT** (Network Address Translation), swapping the private source address for the router’s public address. Returning packets are translated back. To the outside world, the whole home looks like one public IP.'
      ],
      blocks: [
        { type: 'table', head: ['Range', 'CIDR', 'Typical use'], rows: [
          ['10.0.0.0 – 10.255.255.255', '10.0.0.0/8', 'Large enterprise networks'],
          ['172.16.0.0 – 172.31.255.255', '172.16.0.0/12', 'Medium networks, Docker'],
          ['192.168.0.0 – 192.168.255.255', '192.168.0.0/16', 'Home and small office LANs']
        ] },
        { type: 'callout', tone: 'note', text: '**NAT in one line:** the router rewrites the source address on the way out and remembers the translation to send replies back.' }
      ],
      scene: l6Scene({
        aria: 'Private addresses on the home LAN are translated to a public address at the router',
        active: ['router'], dim: ['laptop', 'server'],
        notes: [
          { at: 'router', text: 'NAT: 192.168.1.10 → 203.0.113.7', tone: 'accent' },
          { at: 'laptop', text: 'private', tone: 'blue' },
          { at: 'cloud', text: 'public Internet', tone: 'green' }
        ],
        flows: [{ route: ['laptop', 'switch', 'router', 'cloud', 'server'], label: 'src rewritten', kind: 'data', dur: 2.6, every: 5.0, delay: 0.2 }]
      })
    },
    {
      short: 'Network vs host bits', kind: 'how', title: 'Masking: street address vs house number',
      body: [
        'A subnet mask splits the 32 bits into a **network part** (the street) and a **host part** (the house number). A `/24` mask, `255.255.255.0`, says the first 24 bits identify the network and the last 8 bits identify the host.',
        'The network address is found with a bitwise **AND** between the IP address and the mask: every host bit becomes zero. The broadcast address sets every host bit to one. Try the interactive explorer — move the prefix slider and watch the bits change colour.'
      ],
      blocks: [
        { type: 'formula', text: 'network = IP AND mask    ·    host bits = 32 − prefix', note: 'A /24 leaves 8 host bits → 2⁸ = 256 addresses' },
        { type: 'callout', tone: 'tip', text: '**Try it:** the explorer below is live. Change the prefix, switch presets, and notice which bits flip from host (blue) to network (terracotta).' }
      ],
      scene: { type: 'subnet', ip: '192.168.1.42', prefix: 24 }
    },
    {
      short: 'Subnetting by hand', kind: 'problem', title: 'Subnetting by hand: 192.168.1.0/24 → /26',
      body: [
        'Your manager gives you `192.168.1.0/24` and asks for four smaller networks for four departments. You **borrow 2 bits** from the host part: `/24` becomes `/26`, leaving 6 host bits (64 addresses) per subnet.',
        'Each /26 block has 62 usable hosts (64 minus the network and broadcast addresses). The four subnets are `192.168.1.0`, `.64`, `.128` and `.192` — all with mask `255.255.255.192`.'
      ],
      blocks: [
        { type: 'table', head: ['Subnet', 'Range', 'Usable hosts'], rows: [
          ['192.168.1.0/26', '.0 – .63', '.1 – .62 · 62 hosts'],
          ['192.168.1.64/26', '.64 – .127', '.65 – .126 · 62 hosts'],
          ['192.168.1.128/26', '.128 – .191', '.129 – .190 · 62 hosts'],
          ['192.168.1.192/26', '.192 – .255', '.193 – .254 · 62 hosts']
        ] },
        { type: 'callout', tone: 'warn', text: '**Classic exam trap:** 2⁶ = 64 addresses, but only 62 are usable. The first is the network address; the last is broadcast.' }
      ],
      scene: { type: 'subnet', ip: '192.168.1.130', prefix: 26 }
    },
    {
      short: 'Borrowing bits', kind: 'how', title: 'Borrowing bits: the CIDR cheat sheet',
      body: [
        'Borrowing host bits adds subnets but shrinks each one: every extra prefix bit **doubles the number of subnets** and **halves the hosts per subnet**. The table below is worth knowing by heart.',
        'Notice the pattern: the mask always marks the boundary between the network and host portions. Once you know the prefix length, you can find the network, broadcast and usable range for any address.'
      ],
      blocks: [
        { type: 'table', head: ['Prefix', 'Mask', 'Addresses', 'Usable hosts'], rows: [
          ['/24', '255.255.255.0', '256', '254'],
          ['/25', '255.255.255.128', '128', '126'],
          ['/26', '255.255.255.192', '64', '62'],
          ['/27', '255.255.255.224', '32', '30'],
          ['/28', '255.255.255.240', '16', '14'],
          ['/30', '255.255.255.252', '4', '2']
        ] },
        { type: 'checklist', tone: 'green', items: [
          'An IPv4 address is 32 bits; the prefix says how many belong to the network',
          'Network address = IP AND mask; broadcast = all host bits set to 1',
          'Usable hosts = 2^(host bits) − 2 (for prefixes up to /30)',
          'Borrowing one bit doubles subnets and halves hosts per subnet'
        ] }
      ],
      scene: { type: 'subnet', ip: '172.16.20.200', prefix: 28 }
    },
    {
      short: 'Putting subnets together', kind: 'recap', title: 'Putting subnets together',
      body: [
        'Two hosts can talk directly only if they agree on the network part of the address. If they don’t, they must send traffic through a router — and that router needs one interface in each subnet.',
        'You now have the addressing toolkit: an IP identifies an interface, a mask splits network from host, and a router joins the resulting subnets. Next we climb to Layer 4 to see how two programs carry on a reliable conversation.'
      ],
      blocks: [{ type: 'checklist', tone: 'green', items: [
        'An IPv4 address is 32 bits; the prefix says how many belong to the network',
        'Network address = IP AND mask; broadcast = all host bits set to 1',
        'Usable hosts = 2^(host bits) − 2 (for prefixes up to /30)',
        'Borrowing one bit doubles subnets and halves hosts per subnet',
        'Routers connect subnets; each interface belongs to exactly one of them'
      ] }],
      scene: {
        type: 'topology',
        ariaLabel: 'A router connecting two subnets, one for each department',
        nodes: [
          node('pca', 'pc', [-230, 86], 'Dept A', '192.168.1.10/26'),
          node('sw1', 'switch', [-95, -2], 'Switch A', 'subnet .0/26'),
          node('router', 'router', [50, -88], 'Router', 'one interface per subnet', { active: true }),
          node('sw2', 'switch', [190, 0], 'Switch B', 'subnet .64/26'),
          node('pcb', 'pc', [300, 90], 'Dept B', '192.168.1.70/26')
        ],
        links: [{ from: 'pca', to: 'sw1' }, { from: 'sw1', to: 'router' }, { from: 'router', to: 'sw2' }, { from: 'sw2', to: 'pcb' }],
        flows: [{ route: ['pca', 'sw1', 'router', 'sw2', 'pcb'], label: 'via router', kind: 'data', dur: 2.5, every: 5.0, delay: 0.2 }],
        notes: [
          { at: 'sw1', text: '192.168.1.0/26', tone: 'blue' },
          { at: 'router', text: 'routes between subnets', tone: 'accent' },
          { at: 'sw2', text: '192.168.1.64/26', tone: 'green' }
        ]
      }
    }
  ]
};

/* ───────────────────────── Lesson 7 · Routing ───────────────────────── */
const ROUTE_NODES = [
  node('laptop', 'laptop', [-265, 86], 'Your laptop', '192.168.1.10'),
  node('r1', 'router', [-125, -4], 'Home router', '192.168.1.1'),
  node('cloud', 'cloud', [35, -90], 'ISP network', 'many routers', { active: false }),
  node('r2', 'router', [190, -4], 'Backbone router', 'BGP · OSPF'),
  node('server', 'server', [320, 88], 'Destination', '93.184.216.34')
];
const routeScene = (opts = {}) => ({
  type: 'topology',
  ariaLabel: opts.aria || 'A packet hops from a home router through ISP and backbone routers to a destination server',
  nodes: ROUTE_NODES.map((n) => ({ ...n, active: (opts.active || []).includes(n.id), dim: (opts.dim || []).includes(n.id) })),
  links: opts.links || [{ from: 'laptop', to: 'r1' }, { from: 'r1', to: 'cloud' }, { from: 'cloud', to: 'r2' }, { from: 'r2', to: 'server' }],
  flows: opts.flows || [], notes: opts.notes || []
});

const routing = {
  id: 'routing',
  title: 'Routing: How Packets Find Their Way',
  summary: 'Routers do not know the whole Internet — each one only picks the next hop, and that is enough.',
  minutes: 9,
  goals: [
    { text: 'Why routers connect separate networks', step: 1 },
    { text: 'How a routing table and longest prefix match work', step: 2 },
    { text: 'What happens to addresses and TTL at every hop', step: 3 },
    { text: 'Interior vs. exterior routing protocols', step: 4 },
    { text: 'How packets reroute around a failed link', step: 5 },
    { text: 'The routing recap', step: 6 }
  ],
  steps: [
    {
      short: 'Routers join networks', kind: 'concept', title: 'A router is a member of several networks',
      body: [
        'A switch connects devices within one network; a **router** connects networks to each other. It has a separate interface — and a separate IP address — on every network it joins.',
        'A router’s whole job is simple: when a packet arrives on one interface, choose the best interface to send it out of. It repeats this one decision, over and over, across the Internet.'
      ],
      blocks: [{ type: 'callout', tone: 'insight', text: '**Insight:** no router knows the full path to the destination. Each router only knows the *next hop* — and the next router takes it from there.' }],
      scene: routeScene({
        aria: 'A packet leaves the laptop and passes through the home router, ISP, backbone router and arrives at the server',
        active: ['laptop', 'r1', 'r2', 'server'],
        notes: [{ at: 'r1', text: 'hop 1 · home router', tone: 'blue' }, { at: 'r2', text: 'hop 2 · backbone', tone: 'green' }],
        flows: [{ route: ['laptop', 'r1', 'cloud', 'r2', 'server'], label: 'packet', kind: 'data', dur: 2.8, every: 5.0, delay: 0.2 }]
      })
    },
    {
      short: 'Routing tables', kind: 'how', title: 'The routing table and longest prefix match',
      body: [
        'Every router keeps a **routing table**: a list of destination networks, each with a next hop and an outgoing interface. When a packet arrives, the router compares the destination IP with every entry and picks the **most specific match** — the longest prefix.',
        'If nothing matches, the **default route** `0.0.0.0/0` catches the packet and sends it toward the Internet. The default route is literally the least specific possible prefix — and the most useful.'
      ],
      blocks: [
        { type: 'table', head: ['Destination', 'Next hop', 'Interface', 'Meaning'], rows: [
          ['192.168.1.0/24', 'directly connected', 'LAN', 'Local devices — no router needed'],
          ['10.20.0.0/16', '10.0.0.2', 'WAN', 'A more specific route to a partner network'],
          ['0.0.0.0/0', '203.0.113.1', 'WAN', 'Default route — everything else']
        ] },
        { type: 'seq', items: [
          'Destination 192.168.1.20 → matches /24 directly.',
          'Destination 10.20.5.7 → /16 is more specific than /0, so use 10.0.0.2.',
          'Destination 93.184.216.34 → only /0 matches, so use the default route.'
        ] }
      ],
      scene: routeScene({
        aria: 'A routing table at the home router decides which interface a packet should leave from',
        active: ['r1'], dim: ['server'],
        notes: [{ at: 'r1', text: 'longest prefix wins', tone: 'accent' }, { at: 'cloud', text: 'default route 0.0.0.0/0', tone: 'blue' }],
        flows: [{ route: ['laptop', 'r1', 'cloud'], label: '93.184.216.34', kind: 'data', dur: 1.9, every: 3.8, delay: 0.2 }]
      })
    },
    {
      short: 'Hop by hop', kind: 'depth', title: 'What changes at every hop?',
      body: [
        'As a packet crosses a router, two fields change in predictable ways. The **TTL** (Time To Live) is reduced by one at every router; if it reaches zero the packet is dropped and an ICMP “Time Exceeded” message is sent back. This stops lost packets circling forever.',
        'The **IP addresses stay the same** from end to end, while the **MAC addresses are rewritten** for each link. Routers also choose a new **source port** when they perform NAT.'
      ],
      blocks: [
        { type: 'table', head: ['Field', 'At each router', 'Why'], rows: [
          ['Source / destination IP', 'Unchanged (except NAT)', 'The endpoints are the same across the whole trip'],
          ['TTL', 'Decremented by 1', 'Old packets are eventually discarded'],
          ['Source / destination MAC', 'Rewritten per link', 'MAC addresses only matter on the local link'],
          ['Checksum', 'Recomputed', 'The IP header changed, so the header check must be updated']
        ] }
      ],
      scene: routeScene({
        aria: 'A packet loses one TTL at each router; MAC addresses change at each hop while IP addresses stay the same',
        active: ['r1', 'r2'],
        notes: [
          { at: 'laptop', text: 'TTL 64 · src 192.168.1.10', tone: 'blue' },
          { at: 'r1', text: 'TTL 63 · NAT rewrites source IP', tone: 'accent' },
          { at: 'r2', text: 'TTL 62 · new MAC for next link', tone: 'warn' },
          { at: 'server', text: 'TTL 61 · arrives intact', tone: 'green' }
        ],
        flows: [{ route: ['laptop', 'r1', 'cloud', 'r2', 'server'], label: 'TTL 64 → 61', kind: 'data', dur: 2.8, every: 5.0, delay: 0.2 }]
      })
    },
    {
      short: 'Routing protocols', kind: 'how', title: 'How routers learn the routes: OSPF, BGP and friends',
      body: [
        'Nobody types every route into every router by hand. Routers run **routing protocols** that exchange reachability information and automatically build the routing table.',
        'Inside one organisation or ISP, **interior gateway protocols** such as **OSPF** and **EIGRP** find the shortest path through the network. Between independent networks — the “network of networks” — **BGP** (Border Gateway Protocol) exchanges which prefixes each network can reach. BGP is a protocol of policy and trust as much as of shortest paths.'
      ],
      blocks: [
        { type: 'table', head: ['Protocol', 'Scope', 'Idea'], rows: [
          ['RIP', 'Interior', 'Hop count, max 15 hops — simple and small'],
          ['OSPF', 'Interior', 'Link-state: every router builds a map and runs Dijkstra'],
          ['EIGRP', 'Interior', 'Cisco’s advanced distance-vector protocol'],
          ['BGP', 'Exterior', 'Path-vector between autonomous systems, policy-driven']
        ] },
        { type: 'callout', tone: 'note', text: '**Autonomous System (AS):** a network under one administration with one routing policy — a university, an ISP, or a content provider. BGP connects ASes to each other.' }
      ],
      scene: routeScene({
        aria: 'Different routing protocols operate inside and between autonomous systems',
        active: ['r1', 'r2'],
        notes: [
          { at: 'r1', text: 'OSPF · interior routes', tone: 'blue' },
          { at: 'cloud', text: 'BGP between autonomous systems', tone: 'accent' },
          { at: 'r2', text: 'path vector · policy', tone: 'green' }
        ],
        flows: [
          { route: ['laptop', 'r1'], label: 'OSPF', kind: 'info', dur: 1.1, every: 3.2, delay: 0.1 },
          { route: ['r1', 'cloud', 'r2', 'server'], label: 'BGP path', kind: 'req', dur: 2.1, every: 3.2, delay: 0.9 }
        ]
      })
    },
    {
      short: 'When a link fails', kind: 'problem', title: 'When a link fails: rerouting around trouble',
      body: [
        'Networks are built with redundancy. When a link or router fails, neighbours notice within seconds, mark the route unusable, and advertise a different path. From then on packets take the detour — often without anyone noticing.',
        'This is why the Internet keeps working when a cable is cut: there is rarely only one path. Tools like `traceroute` show you which routers a packet actually visited, and can reveal where the detour happened.'
      ],
      blocks: [
        { type: 'code', lang: 'traceroute example.com', lines: [
          ' 1  192.168.1.1        1.2 ms   home router',
          ' 2  10.0.0.1           8.4 ms   ISP router',
          ' 3  203.0.113.9       14.1 ms   backbone router',
          ' 4  93.184.216.34     19.7 ms   destination reached'
        ] },
        { type: 'callout', tone: 'warn', text: '**Detour ahead:** the upper path is congested or down. The diamond diagram shows traffic shifting to the backup router with no change to the IP addresses.' }
      ],
      scene: {
        type: 'topology',
        ariaLabel: 'Packets take a backup path around a failed link between two routers',
        nodes: [
          node('laptop', 'laptop', [-275, 88], 'Laptop', '192.168.1.10'),
          node('r1', 'router', [-140, 0], 'Router A', 'ingress', { active: true }),
          node('rTop', 'router', [0, -92], 'Router B', 'link down', { dim: true }),
          node('rBottom', 'router', [0, 92], 'Router C', 'backup path', { active: true }),
          node('r4', 'router', [140, 0], 'Router D', 'egress', { active: true }),
          node('server', 'server', [275, 88], 'Server', '93.184.216.34')
        ],
        links: [
          { from: 'laptop', to: 'r1' }, { from: 'r1', to: 'rTop', kind: 'secure' }, { from: 'rTop', to: 'r4', kind: 'secure' },
          { from: 'r1', to: 'rBottom' }, { from: 'rBottom', to: 'r4' }, { from: 'r4', to: 'server' }
        ],
        flows: [{ route: ['laptop', 'r1', 'rBottom', 'r4', 'server'], label: 'rerouted', kind: 'ok', dur: 2.8, every: 4.8, delay: 0.2 }],
        notes: [
          { at: 'rTop', text: 'link down ✕', tone: 'red' },
          { at: 'rBottom', text: 'backup path ✓', tone: 'green' }
        ]
      }
    },
    {
      short: 'Recap', kind: 'recap', title: 'Routing, wrapped up',
      body: [
        'Routers connect networks and forward packets one hop at a time. Each lookup uses longest prefix match against the routing table, TTL ticks down at every hop, and routing protocols keep the table fresh so traffic can flow around failures.',
        'You now have everything needed to understand how end-to-end delivery works at the network layer. Next we climb to Layer 4 and meet the two transport protocols: TCP and UDP.'
      ],
      blocks: [{ type: 'checklist', tone: 'green', items: [
        'A router forwards between networks using a routing table',
        'Longest prefix match wins; 0.0.0.0/0 is the default route',
        'TTL decreases at each router; MAC addresses change each hop, IPs do not',
        'OSPF/EIGRP are interior protocols; BGP connects autonomous systems',
        'Redundant paths let routers reroute around failures'
      ] }],
      scene: routeScene({
        aria: 'A packet completes its journey through the home router and backbone to the destination server',
        active: ['laptop', 'r1', 'r2', 'server'],
        notes: [{ at: 'r1', text: 'lookup · forward', tone: 'accent' }, { at: 'r2', text: 'next hop', tone: 'green' }, { at: 'server', text: 'delivered ✓', tone: 'ok' }],
        flows: [{ route: ['laptop', 'r1', 'cloud', 'r2', 'server'], label: 'packet', kind: 'ok', dur: 2.8, every: 4.8, delay: 0.2 }]
      })
    }
  ]
};

export const addressingLessons = [ethernetSwitching, arp, ipSubnets, routing];