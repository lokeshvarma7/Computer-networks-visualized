/* Lessons 10–12 · The Application Layer and the Capstone */

const seq = (left, right, extra = {}) => ({
  type: 'sequence',
  left: left || { name: 'Client', sub: 'application', icon: 'client' },
  right: right || { name: 'Server', sub: 'application', icon: 'server' },
  ...extra
});

/* ───────────────────────── Lesson 10 · DNS ───────────────────────── */
const DNS_INTRO = [
  { id: 'laptop', type: 'laptop', at: [-230, 85], label: 'Laptop', sub: 'asking for a name' },
  { id: 'resolver', type: 'server', at: [-55, -5], label: 'DNS resolver', sub: 'Recursive' },
  { id: 'cloud', type: 'cloud', at: [125, -75], label: 'DNS servers', sub: 'root · TLD · auth' },
  { id: 'server', type: 'server', at: [260, 80], label: 'Web server', sub: '93.184.216.34' }
];
const introDns = (opts = {}) => ({
  type: 'topology',
  ariaLabel: opts.aria || 'A laptop asks a DNS resolver to find the address of a web server',
  nodes: DNS_INTRO.map((n) => ({ ...n, active: (opts.active || []).includes(n.id), dim: (opts.dim || []).includes(n.id) })),
  links: [{ from: 'laptop', to: 'resolver' }, { from: 'resolver', to: 'cloud' }, { from: 'cloud', to: 'server' }],
  flows: opts.flows || [], notes: opts.notes || []
});
const DNS_CHAIN = [
  { id: 'laptop', type: 'laptop', at: [-270, 90], label: 'Laptop', sub: 'wants www.example.com' },
  { id: 'resolver', type: 'server', at: [-120, 0], label: 'Resolver', sub: 'Recursive' },
  { id: 'root', type: 'dns', at: [20, -90], label: 'Root server', sub: '. (dot)' },
  { id: 'tld', type: 'dns', at: [160, 0], label: 'TLD server', sub: '.com' },
  { id: 'auth', type: 'dns', at: [300, 90], label: 'Authoritative', sub: 'example.com' }
];
const dnsChain = (opts = {}) => ({
  type: 'topology',
  ariaLabel: opts.aria || 'A DNS resolver walks from the root to the TLD and authoritative servers',
  nodes: DNS_CHAIN.map((n) => ({ ...n, active: (opts.active || []).includes(n.id), dim: (opts.dim || []).includes(n.id) })),
  links: [{ from: 'laptop', to: 'resolver' }, { from: 'resolver', to: 'root' }, { from: 'root', to: 'tld' }, { from: 'tld', to: 'auth' }],
  flows: opts.flows || [], notes: opts.notes || []
});

const dns = {
  id: 'dns',
  title: 'DNS: The Internet’s Phonebook',
  summary: 'How a human-friendly name becomes an IP address — through a distributed, cached hierarchy of servers.',
  minutes: 8,
  goals: [
    { text: 'Why we need names instead of raw IPs', step: 1 },
    { text: 'The distributed DNS hierarchy', step: 2 },
    { text: 'A step-by-step recursive lookup', step: 3 },
    { text: 'Caching and TTL', step: 4 },
    { text: 'DNS over UDP, TCP and HTTPS', step: 5 }
  ],
  steps: [
    {
      short: 'Names, not numbers', kind: 'problem', title: 'Computers use numbers; people use names',
      body: [
        'Computers move packets using IP addresses like `93.184.216.34`. Humans remember names like `www.example.com`. **DNS** (the Domain Name System) translates between the two — it is a distributed, hierarchical phonebook for the Internet.',
        'Your device does not know every name in the world. It asks a **recursive resolver**, usually run by your ISP or a public service. The resolver does the legwork and returns an IP address your browser can use.'
      ],
      blocks: [{ type: 'callout', tone: 'insight', text: '**One sentence:** DNS maps a name to an answer (usually an IP address) by asking a chain of specialised servers and caching the result.' }],
      scene: introDns({
        aria: 'A laptop asks a recursive DNS resolver for the address of a web server',
        active: ['laptop', 'resolver', 'server'],
        notes: [{ at: 'laptop', text: 'www.example.com = ?', tone: 'blue' }, { at: 'server', text: '93.184.216.34', tone: 'green' }],
        flows: [
          { route: ['laptop', 'resolver'], label: 'what is the IP?', kind: 'query', dur: 1.6, every: 4.6, delay: 0.2 },
          { route: ['resolver', 'laptop'], label: '93.184.216.34', kind: 'ok', dur: 1.6, every: 4.6, delay: 2.4 }
        ]
      })
    },
    {
      short: 'The DNS hierarchy', kind: 'concept', title: 'DNS is a tree, not one big database',
      body: [
        'No single server holds the whole Internet’s names. DNS is a **distributed hierarchy**. At the top are **root servers**, which know where to find the servers for each top-level domain such as `.com`, `.org` or `.uk`.',
        'Each TLD server knows which **authoritative server** controls a domain like `example.com`. That authoritative server holds the actual records — the final answer for `www.example.com`.'
      ],
      blocks: [
        { type: 'seq', items: [
          'Root (.) — “Ask the .com servers.”',
          'TLD (.com) — “Ask the servers for example.com.”',
          'Authoritative (example.com) — “www is at 93.184.216.34.”'
        ] },
        { type: 'table', head: ['Server', 'Knows about', 'Answers with'], rows: [
          ['Root', 'Top-level domains', 'Where to find .com, .org, .uk…'],
          ['TLD', 'Domains under .com', 'Where to find example.com'],
          ['Authoritative', 'Records for example.com', 'The actual IP address']
        ] }
      ],
      scene: dnsChain({
        aria: 'The DNS hierarchy from root through TLD to the authoritative server for example.com',
        active: ['root', 'tld', 'auth'], dim: ['laptop'],
        notes: [
          { at: 'root', text: '. → ask .com', tone: 'accent' },
          { at: 'tld', text: '.com → ask example.com', tone: 'blue' },
          { at: 'auth', text: 'www → 93.184.216.34', tone: 'green' }
        ]
      })
    },
    {
      short: 'A recursive lookup', kind: 'how', title: 'A recursive lookup, step by step',
      body: [
        'You type `www.example.com`. Your **recursive resolver** asks a root server, which points to `.com`. It asks the `.com` server, which points to `example.com`. It asks that authoritative server and receives the IP address.',
        'The resolver returns the answer to your laptop and caches it. Your browser then opens a TCP connection to `93.184.216.34:443`. The entire lookup usually finishes in tens of milliseconds.'
      ],
      blocks: [{ type: 'callout', tone: 'tip', text: '**Two perspectives:** the client makes *one* recursive question; the resolver may make *several* iterative questions on its behalf.' }],
      scene: dnsChain({
        aria: 'A recursive resolver walks through root, TLD and authoritative servers and returns the IP to the laptop',
        active: ['laptop', 'resolver', 'root', 'tld', 'auth'],
        flows: [
          { route: ['laptop', 'resolver', 'root', 'tld', 'auth'], label: 'www.example.com?', kind: 'query', dur: 3.2, every: 7.0, delay: 0.2 },
          { route: ['auth', 'resolver', 'laptop'], label: '93.184.216.34', kind: 'ok', dur: 2.7, every: 7.0, delay: 3.5 }
        ],
        notes: [{ at: 'resolver', text: 'asks on your behalf', tone: 'accent' }]
      })
    },
    {
      short: 'Caching & TTL', kind: 'depth', title: 'Caching makes DNS fast',
      body: [
        'If every page view restarted at the root server, DNS would collapse under its own traffic. Every answer carries a **TTL** (time to live), telling resolvers how many seconds they may cache it. Popular names are almost always answered from cache.',
        'The same principle applies on your machine: browser cache, operating-system resolver cache and the local hosts file can all short-circuit a lookup. A low TTL lets site owners change addresses quickly; a high TTL saves traffic and latency.'
      ],
      blocks: [
        { type: 'table', head: ['Record', 'Purpose', 'Example'], rows: [
          ['A', 'Name → IPv4 address', 'www.example.com → 93.184.216.34'],
          ['AAAA', 'Name → IPv6 address', 'www.example.com → 2606:2800:…'],
          ['CNAME', 'Alias of another name', 'www → example.com'],
          ['MX', 'Mail server for a domain', 'example.com → mail.example.com'],
          ['NS', 'Authoritative name server', 'example.com → ns1.example.com'],
          ['TXT', 'Free-form text (SPF, verification)', '“v=spf1 include:… ~all”']
        ] },
        { type: 'formula', text: 'TTL 3600  =  cache this answer for 1 hour', note: 'After the TTL expires, the resolver asks again.' }
      ],
      scene: seq(
        { name: 'Browser', sub: 'asks twice', icon: 'browser' },
        { name: 'Resolver', sub: 'caches with TTL', icon: 'server' },
        {
          kicker: 'DNS CACHE · TTL = 3600s',
          ariaLabel: 'A cached DNS answer avoids repeating the whole lookup',
          events: [
            { dir: 'r', label: 'www.example.com?', detail: 'first lookup — cache miss', kind: 'query' },
            { dir: 'l', label: '93.184.216.34 · TTL 3600', detail: 'full hierarchy walked', kind: 'answer' },
            { dir: 'r', label: 'www.example.com?', detail: 'a little later — cache hit', kind: 'query' },
            { dir: 'l', label: '93.184.216.34 · cached', detail: 'answered locally in under 1 ms', kind: 'ok' }
          ],
          foot: 'Cache hits keep the root and TLD servers from melting.'
        }
      )
    },
    {
      short: 'UDP, TCP & DoH', kind: 'tradeoff', title: 'DNS over UDP — with bigger options',
      body: [
        'Classic DNS queries are tiny, so they travel over **UDP port 53**. If an answer is too large or truncated, the client retries over **TCP port 53**. Zone transfers between DNS servers also use TCP because they move whole databases.',
        'Traditional DNS is plaintext: anyone on the path can see which names you look up. **DNS over TLS (DoT)** and **DNS over HTTPS (DoH)** encrypt those queries, protecting privacy at the cost of a little overhead and easier-to-block traffic patterns.'
      ],
      blocks: [
        { type: 'table', head: ['Flavour', 'Transport', 'Trade-off'], rows: [
          ['Do53', 'UDP/53 (TCP fallback)', 'Fast, widely supported, plaintext'],
          ['DoT', 'TLS on port 853', 'Encrypted, identifiable as DNS'],
          ['DoH', 'HTTPS on port 443', 'Encrypted, blends in with web traffic']
        ] }
      ],
      scene: seq(
        { name: 'Client', sub: 'stub resolver', icon: 'client' },
        { name: 'Recursive', sub: 'port 53', icon: 'server' },
        {
          kicker: 'DNS TRANSPORT',
          ariaLabel: 'A DNS query over UDP is truncated, retried over TCP, and a newer DoH query stays encrypted',
          events: [
            { dir: 'r', label: 'query · UDP/53', detail: 'small and fast — no setup', kind: 'udp' },
            { dir: 'l', label: 'reply · TC bit set', detail: '“answer too big — use TCP”', kind: 'warn' },
            { dir: 'r', label: 'same query · TCP/53', detail: 'reliable transfer for the full answer', kind: 'req' },
            { dir: 'l', label: 'full answer · TCP', detail: 'complete record set delivered', kind: 'answer' },
            { dir: 'r', label: 'DoH query · HTTPS/443', detail: 'newer option: encrypted inside TLS', kind: 'tls' }
          ],
          foot: 'Tiny answers over UDP; bigger or private answers over TCP/TLS.'
        }
      )
    },
    {
      short: 'Recap', kind: 'recap', title: 'DNS, wrapped up',
      body: [
        'DNS turns names into addresses using a worldwide hierarchy of root, TLD and authoritative servers. Your resolver walks that chain, caches the answer for a TTL, and hands the IP address to your browser.',
        'With an address in hand, the browser can now open a connection. Next we see what it actually sends — and how TLS keeps that conversation private.'
      ],
      blocks: [{ type: 'checklist', tone: 'green', items: [
        'DNS maps names to records, usually an IP address',
        'The hierarchy is root → TLD → authoritative',
        'Recursive resolvers do the walking for clients',
        'Caching with TTL keeps lookups fast',
        'Classic DNS uses UDP/53 with TCP fallback; DoT and DoH add encryption'
      ] }],
      scene: introDns({
        aria: 'A successful DNS lookup gives the laptop the address of the web server',
        active: ['laptop', 'resolver', 'cloud', 'server'],
        notes: [
          { at: 'laptop', text: 'www.example.com ✓', tone: 'blue' },
          { at: 'cloud', text: 'root → TLD → authoritative', tone: 'accent' },
          { at: 'server', text: '93.184.216.34', tone: 'green' }
        ],
        flows: [
          { route: ['laptop', 'resolver', 'cloud'], label: 'lookup', kind: 'query', dur: 2.0, every: 5.0, delay: 0.2 },
          { route: ['cloud', 'resolver', 'laptop'], label: 'answer', kind: 'ok', dur: 2.0, every: 5.0, delay: 2.6 }
        ]
      })
    }
  ]
};

/* ───────────────────────── Lesson 11 · HTTP & TLS ───────────────────────── */
const HTTP_NODES = [
  { id: 'client', type: 'browser', at: [-205, 85], label: 'Browser', sub: 'makes requests' },
  { id: 'net', type: 'cloud', at: [-20, -75], label: 'Internet', sub: 'TCP + IP' },
  { id: 'server', type: 'server', at: [170, 85], label: 'Web server', sub: 'serves files' }
];
const httpScene = (opts = {}) => ({
  type: 'topology',
  ariaLabel: opts.aria || 'A browser sends an HTTP request to a web server and receives a response',
  nodes: HTTP_NODES.map((n) => ({ ...n, active: (opts.active || []).includes(n.id), dim: (opts.dim || []).includes(n.id) })),
  links: [
    { from: 'client', to: 'net', kind: opts.secure ? 'secure' : 'copper' },
    { from: 'net', to: 'server', kind: opts.secure ? 'secure' : 'copper' }
  ],
  flows: opts.flows || [], notes: opts.notes || []
});

const httpTls = {
  id: 'http-tls',
  title: 'HTTP & TLS',
  summary: 'The application protocol that asks for web pages, and the encryption layer that keeps the conversation private.',
  minutes: 8,
  goals: [
    { text: 'How HTTP request and response work', step: 1 },
    { text: 'What an HTTP message contains', step: 2 },
    { text: 'Why HTTPS is HTTP inside TLS', step: 3 },
    { text: 'The TLS handshake', step: 4 },
    { text: 'Certificates and the chain of trust', step: 5 }
  ],
  steps: [
    {
      short: 'Request & response', kind: 'concept', title: 'HTTP: one request, one response',
      body: [
        '**HTTP** is the language browsers and web servers use. The client sends a request describing what it wants and how; the server sends a response containing a status code, headers and usually a body.',
        'HTTP is **stateless**: each request stands on its own. Cookies, tokens and sessions are layered on top to remember who you are from one request to the next.'
      ],
      blocks: [
        { type: 'table', head: ['Method', 'What it asks for'], rows: [
          ['GET', 'Read a resource — a page, image or API result'],
          ['POST', 'Submit data — a form or an API write'],
          ['PUT / PATCH', 'Replace or modify a resource'],
          ['DELETE', 'Remove a resource'],
          ['HEAD', 'Like GET, but headers only']
        ] },
        { type: 'callout', tone: 'note', text: '**Status codes:** 2xx success · 3xx redirect · 4xx client error (404 = not found) · 5xx server error.' }
      ],
      scene: httpScene({
        aria: 'A browser sends a GET request and the server answers with 200 OK and HTML',
        active: ['client', 'server'],
        notes: [{ at: 'net', text: 'TCP · port 80 or 443', tone: 'accent' }],
        flows: [
          { route: ['client', 'net', 'server'], label: 'GET /index.html', kind: 'http', dur: 1.8, every: 5.0, delay: 0.2 },
          { route: ['server', 'net', 'client'], label: '200 OK · HTML', kind: 'ok', dur: 1.8, every: 5.0, delay: 2.6 }
        ]
      })
    },
    {
      short: 'Inside HTTP', kind: 'depth', title: 'Inside an HTTP message',
      body: [
        'Both requests and responses start with a short **start line**, followed by **headers** as key-value pairs, a blank line, and an optional **body**. The headers describe things like content type, length, caching rules and language preferences.',
        'HTTP/1.1 sends each message as readable text. HTTP/2 and HTTP/3 keep the same semantics but use binary framing and multiplex many requests over one connection — much faster for modern pages with dozens of resources.'
      ],
      blocks: [
        { type: 'code', lang: 'HTTP request', lines: [
          'GET /index.html HTTP/1.1',
          'Host: www.example.com',
          'User-Agent: Mozilla/5.0 …',
          'Accept: text/html',
          '',
          '(no body)'
        ] },
        { type: 'code', lang: 'HTTP response', lines: [
          'HTTP/1.1 200 OK',
          'Content-Type: text/html; charset=utf-8',
          'Content-Length: 1487',
          'Cache-Control: max-age=3600',
          '',
          '<!doctype html><html>…'
        ] }
      ],
      scene: seq(
        { name: 'Browser', sub: 'HTTP client', icon: 'browser' },
        { name: 'Web server', sub: 'HTTP server', icon: 'server' },
        {
          kicker: 'HTTP MESSAGE EXCHANGE',
          ariaLabel: 'An HTTP GET request with headers and a 200 OK response with headers and a body',
          events: [
            { dir: 'r', label: 'GET /index.html', detail: 'start line + Host, Accept, User-Agent…', kind: 'http' },
            { dir: 'l', label: '200 OK', detail: 'Content-Type, Cache-Control + HTML body', kind: 'ok' },
            { dir: 'r', label: 'GET /style.css', detail: 'another request on the same connection', kind: 'http' }
          ],
          foot: 'Same simple idea for every resource: ask, answer, repeat.'
        }
      )
    },
    {
      short: 'HTTPS', kind: 'how', title: 'HTTPS is HTTP inside a locked box',
      body: [
        'Plain HTTP sends everything in readable text — anyone on the path can see the request and change it. **HTTPS** runs HTTP inside **TLS** (Transport Layer Security), which encrypts the messages and verifies the identity of the server.',
        'The URL still describes the same HTTP request; only the transport changes. On the network an observer can usually still see *which* server you connect to and roughly *when*, but not the pages, form data or cookies you exchange.'
      ],
      blocks: [
        { type: 'compare', cols: [
          { title: 'HTTP · port 80', items: ['Plaintext headers and body', 'No server identity check', 'Anyone can read or modify traffic'] },
          { title: 'HTTPS · port 443', items: ['Encrypted with TLS', 'Certificate verifies the server', 'Tampering is detected'] }
        ] },
        { type: 'callout', tone: 'insight', text: '**Mental model:** HTTP is the letter; TLS is the sealed, tracked envelope. The post office still knows where it goes, but not what it says.' }
      ],
      scene: httpScene({
        secure: true,
        aria: 'An encrypted HTTPS request travels across the Internet to the web server',
        active: ['client', 'net', 'server'],
        notes: [
          { at: 'client', text: 'HTTP inside TLS', tone: 'blue' },
          { at: 'net', text: '🔒 encrypted · port 443', tone: 'accent' },
          { at: 'server', text: 'certificate verified ✓', tone: 'green' }
        ],
        flows: [
          { route: ['client', 'net', 'server'], label: '🔒 GET /', kind: 'tls', dur: 1.8, every: 5.0, delay: 0.2 },
          { route: ['server', 'net', 'client'], label: '🔒 200 OK', kind: 'ok', dur: 1.8, every: 5.0, delay: 2.6 }
        ]
      })
    },
    {
      short: 'TLS handshake', kind: 'how', title: 'The TLS handshake',
      body: [
        'Before any encrypted HTTP can flow, the browser and server agree on how to protect it. The client sends **ClientHello** with the TLS versions and cipher suites it supports. The server replies with **ServerHello**, its **certificate**, and its choice of cipher.',
        'The browser verifies the certificate, then both sides derive identical session keys using a key-exchange algorithm. Each sends a **Finished** message to prove the keys work. From then on, HTTP messages travel as encrypted records.'
      ],
      blocks: [
        { type: 'seq', items: [
          'ClientHello — supported versions, ciphers, random value',
          'ServerHello + certificate — chosen cipher, server identity',
          'Verify the certificate against a trusted authority',
          'Key exchange — both sides compute the same secret',
          'Finished from both sides — encrypted HTTP can begin'
        ] }
      ],
      scene: seq(
        { name: 'Browser', sub: 'TLS client', icon: 'browser' },
        { name: 'Web server', sub: 'TLS server', icon: 'server' },
        {
          kicker: 'TLS 1.3 HANDSHAKE',
          ariaLabel: 'The TLS handshake: ClientHello, ServerHello with certificate, verification, keys and Finished',
          events: [
            { dir: 'r', label: 'ClientHello', detail: 'versions + cipher suites + random', kind: 'tls' },
            { dir: 'l', label: 'ServerHello + Certificate', detail: 'chosen cipher and server identity', kind: 'tls' },
            { dir: 'r', label: 'verify certificate ✓', detail: 'chain leads to a trusted root', kind: 'ok' },
            { dir: 'l', label: 'key exchange · Finished', detail: 'both sides derive the same session keys', kind: 'tls' },
            { dir: 'r', label: 'encrypted GET /', detail: 'HTTP now travels inside TLS records', kind: 'tls' }
          ],
          foot: 'A few messages of setup, then a fast encrypted channel.'
        }
      )
    },
    {
      short: 'Certificates & trust', kind: 'depth', title: 'Certificates and the chain of trust',
      body: [
        'A TLS certificate binds a **domain name** to a **public key** and is signed by a **Certificate Authority (CA)**. Your browser has a built-in list of trusted root CAs. If the signature chain checks out and the name matches, the browser trusts the connection.',
        'A certificate also has a validity window and a revocation status. If a site presents an expired, self-signed or wrong-name certificate, you get a warning — that warning is your browser refusing to be fooled.'
      ],
      blocks: [
        { type: 'table', head: ['Certificate field', 'What it says'], rows: [
          ['Subject', 'Which domain the certificate is for'],
          ['Issuer', 'Which CA signed it'],
          ['Public key', 'Used to establish the shared secret'],
          ['Not before / after', 'Validity window'],
          ['Signature', 'Proof the CA vouched for these fields']
        ] },
        { type: 'callout', tone: 'warn', text: '**Trust is not the same as honesty.** A valid certificate proves you reached the right domain — not that the site itself is trustworthy.' }
      ],
      scene: {
        type: 'topology',
        ariaLabel: 'A browser verifies a web server certificate by following a chain to a trusted certificate authority',
        nodes: [
          { id: 'client', type: 'browser', at: [-225, 85], label: 'Browser', sub: 'has trusted root CAs', active: true },
          { id: 'server', type: 'server', at: [-10, -80], label: 'Web server', sub: 'presents certificate', active: true },
          { id: 'ca', type: 'lock', at: [190, 80], label: 'Certificate Authority', sub: 'signs certificates', active: true }
        ],
        links: [{ from: 'client', to: 'server', kind: 'secure' }, { from: 'server', to: 'ca', kind: 'wireless' }, { from: 'ca', to: 'client', kind: 'wireless' }],
        flows: [
          { route: ['server', 'client'], label: 'certificate', kind: 'tls', dur: 1.7, every: 5.2, delay: 0.2 },
          { route: ['client', 'ca', 'server'], label: 'chain verified ✓', kind: 'ok', dur: 2.0, every: 5.2, delay: 2.2 }
        ],
        notes: [
          { at: 'server', text: 'CN = www.example.com', tone: 'blue' },
          { at: 'ca', text: 'trusted root', tone: 'green' }
        ]
      }
    },
    {
      short: 'Recap', kind: 'recap', title: 'HTTP and TLS, wrapped up',
      body: [
        'HTTP defines the conversation — methods, status codes, headers and bodies. TLS protects it — verifying the server and encrypting everything that crosses the network.',
        'You now know what happens after DNS returns an IP address. In the final lesson we put every piece together and follow one web request from the moment you press Enter.'
      ],
      blocks: [{ type: 'checklist', tone: 'green', items: [
        'HTTP is a stateless request/response protocol',
        'Methods say what to do; status codes say how it went',
        'HTTPS is HTTP carried inside a TLS-encrypted channel',
        'TLS negotiates ciphers, verifies a certificate and derives keys',
        'The certificate chain ties the site’s name to a trusted CA'
      ] }],
      scene: httpScene({
        secure: true,
        aria: 'A browser and server maintain a complete encrypted HTTPS conversation',
        active: ['client', 'net', 'server'],
        notes: [
          { at: 'client', text: 'GET / → 200 OK → render', tone: 'blue' },
          { at: 'net', text: 'TCP · IP · TLS', tone: 'accent' },
          { at: 'server', text: 'certificate ✓ · encrypted ✓', tone: 'green' }
        ],
        flows: [
          { route: ['client', 'net', 'server'], label: '🔒 request', kind: 'tls', dur: 1.8, every: 5.0, delay: 0.2 },
          { route: ['server', 'net', 'client'], label: '🔒 response', kind: 'ok', dur: 1.8, every: 5.0, delay: 2.6 }
        ]
      })
    }
  ]
};

/* ───────────────────────── Lesson 12 · Life of a Web Request ───────────────────────── */
const WEB_NODES = [
  { id: 'laptop', type: 'laptop', at: [-280, 90], label: 'Laptop', sub: '192.168.1.10' },
  { id: 'switch', type: 'switch', at: [-130, 8], label: 'Switch', sub: 'home LAN' },
  { id: 'router', type: 'router', at: [10, -88], label: 'Router', sub: 'NAT · gateway' },
  { id: 'dns', type: 'dns', at: [155, -88], label: 'DNS', sub: 'resolver' },
  { id: 'cloud', type: 'cloud', at: [155, 12], label: 'Internet', sub: 'routers & links' },
  { id: 'server', type: 'server', at: [300, 90], label: 'Web server', sub: '93.184.216.34 : 443' }
];
const webScene = (opts = {}) => ({
  type: 'topology',
  ariaLabel: opts.aria || 'The full path of a web request from laptop through DNS, router and internet to a web server',
  nodes: WEB_NODES.map((n) => ({ ...n, active: (opts.active || []).includes(n.id), dim: (opts.dim || []).includes(n.id) })),
  links: [
    { from: 'laptop', to: 'switch' }, { from: 'switch', to: 'router' }, { from: 'router', to: 'dns' },
    { from: 'router', to: 'cloud' }, { from: 'cloud', to: 'server' }
  ],
  flows: opts.flows || [], notes: opts.notes || []
});
const fullRoute = ['laptop', 'switch', 'router', 'cloud', 'server'];
const backRoute = [...fullRoute].reverse();

const webRequest = {
  id: 'life-of-a-web-request',
  title: 'Life of a Web Request',
  summary: 'DNS, ARP, TCP, TLS, HTTP, routing and NAT — the entire stack in one real journey.',
  minutes: 11,
  goals: [
    { text: 'See the whole journey at a glance', step: 1 },
    { text: 'How the name becomes an IP address', step: 2 },
    { text: 'How TCP opens the connection', step: 3 },
    { text: 'How TLS protects it', step: 4 },
    { text: 'How the HTTP request crosses the network', step: 5 },
    { text: 'Why pages need many requests', step: 6 },
    { text: 'How the connection closes', step: 7 },
    { text: 'The capstone recap', step: 8 }
  ],
  steps: [
    {
      short: 'One URL, one journey', kind: 'concept', title: 'What really happens when you press Enter',
      body: [
        'A URL hides an enormous amount of work. Before a single pixel appears, your machine resolves a name, finds the next-hop hardware address, opens a TCP connection, negotiates encryption and sends an HTTP request — across networks you have never seen.',
        'This lesson strings everything together. The diagram shows the cast of characters: your laptop, the local switch, the router performing NAT, a DNS resolver, the wider Internet, and the destination web server.'
      ],
      blocks: [{ type: 'checklist', items: [
        'DNS — turn www.example.com into 93.184.216.34',
        'ARP — find the MAC address of the next hop',
        'TCP — handshake, sequence numbers and reliability',
        'TLS — verify the certificate, agree on keys, encrypt',
        'HTTP — GET the page; IP and routers move the packets'
      ] }],
      scene: webScene({
        aria: 'An overview of every device involved in a single web request',
        active: ['laptop', 'switch', 'router', 'dns', 'cloud', 'server'],
        notes: [
          { at: 'laptop', text: 'browser · DNS · ARP', tone: 'blue' },
          { at: 'router', text: 'NAT · default gateway', tone: 'accent' },
          { at: 'dns', text: 'name → IP', tone: 'green' },
          { at: 'server', text: 'TCP · TLS · HTTP', tone: 'warn' }
        ],
        flows: [
          { route: ['laptop', 'switch', 'router', 'dns'], label: 'DNS?', kind: 'query', dur: 2.0, every: 7.0, delay: 0.2 },
          { route: fullRoute, label: 'GET /', kind: 'req', dur: 2.7, every: 7.0, delay: 2.4 },
          { route: backRoute, label: '200 OK', kind: 'ok', dur: 2.7, every: 7.0, delay: 5.3 }
        ]
      })
    },
    {
      short: 'Step 1 · DNS + ARP', kind: 'how', title: '1 · Find the address and the next hop',
      body: [
        'The browser first checks its caches. On a miss, the operating system sends a DNS query to the recursive resolver and gets back `93.184.216.34`. Now the packet needs to leave the laptop — but the next hop is the router’s **IP**, and Ethernet needs a **MAC**.',
        'The laptop checks its ARP cache. If the gateway’s MAC is missing, it broadcasts an ARP request; the router answers with `9C:3D:5E:21:0B:44`. Now the frame can be built.'
      ],
      blocks: [
        { type: 'seq', items: [
          'DNS cache miss → recursive query → IP address 93.184.216.34',
          'Compare with subnet mask: remote network → use default gateway',
          'ARP cache hit (or broadcast request + reply) → gateway MAC',
          'Build a frame addressed to the router’s MAC'
        ] }
      ],
      scene: seq(
        { name: 'Laptop', sub: '192.168.1.10', icon: 'client' },
        { name: 'Resolver / gateway', sub: 'DNS + ARP', icon: 'server' },
        {
          kicker: 'STEP 1 · NAME AND NEXT HOP',
          ariaLabel: 'A DNS lookup returns an IP address and ARP returns the gateway MAC address',
          events: [
            { dir: 'r', label: 'www.example.com?', detail: 'DNS query — cache miss', kind: 'query' },
            { dir: 'l', label: '93.184.216.34', detail: 'DNS answer, cached with TTL', kind: 'ok' },
            { dir: 'r', label: 'Who has 192.168.1.1?', detail: 'ARP request — broadcast if not cached', kind: 'query' },
            { dir: 'l', label: 'MAC 9C:3D:…0B:44', detail: 'ARP reply — frame can now be built', kind: 'ack' }
          ],
          foot: 'Layers cooperate: DNS gives the IP; ARP gives the local MAC.'
        }
      )
    },
    {
      short: 'Step 2 · TCP handshake', kind: 'how', title: '2 · Open a TCP connection',
      body: [
        'The browser asks the OS for a socket. TCP chooses an ephemeral port — say `51234` — and performs the three-way handshake with `93.184.216.34:443`. The SYN travels through the switch and router; the router NATs the source to its public IP and remembers the mapping.',
        'After SYN, SYN-ACK and ACK, both sides have agreed on initial sequence numbers. The connection is ready for TLS.'
      ],
      blocks: [{ type: 'callout', tone: 'insight', text: '**NAT detail:** on the LAN the connection is `192.168.1.10:51234`; on the Internet it looks like `203.0.113.7:51234`. The router translates both ways.' }],
      scene: seq(
        { name: 'Laptop', sub: ':51234', icon: 'client' },
        { name: 'Web server', sub: ':443', icon: 'server' },
        {
          kicker: 'STEP 2 · TCP · PORT 443',
          ariaLabel: 'The TCP three-way handshake between laptop and web server',
          events: [
            { dir: 'r', label: 'SYN · seq=100', detail: 'source NAT applied at the router', kind: 'syn' },
            { dir: 'l', label: 'SYN-ACK · ack=101', detail: 'server is alive and listening', kind: 'syn' },
            { dir: 'r', label: 'ACK · ack=301', detail: 'connection established', kind: 'ack' }
          ],
          foot: 'A reliable channel now exists — but it is still readable.'
        }
      )
    },
    {
      short: 'Step 3 · TLS handshake', kind: 'how', title: '3 · Agree on a secret',
      body: [
        'The browser sends ClientHello; the server replies with ServerHello, its certificate and its chosen cipher. The browser checks the certificate chain against its trusted roots, then both sides derive identical session keys.',
        'A pair of Finished messages confirms the keys match. All following HTTP messages are encrypted. If the certificate were invalid, you would see a warning instead of a page.'
      ],
      blocks: [{ type: 'checklist', tone: 'green', items: [
        'ClientHello — supported TLS versions and cipher suites',
        'ServerHello + certificate — chosen cipher and identity',
        'Verify chain → trusted root CA',
        'Key exchange → shared session keys',
        'Finished from both sides → encrypted channel ready'
      ] }],
      scene: seq(
        { name: 'Laptop', sub: 'TLS client', icon: 'client' },
        { name: 'Web server', sub: 'TLS server', icon: 'lock' },
        {
          kicker: 'STEP 3 · TLS 1.3',
          ariaLabel: 'The TLS handshake establishes an encrypted channel',
          events: [
            { dir: 'r', label: 'ClientHello', detail: 'versions · ciphers · random', kind: 'tls' },
            { dir: 'l', label: 'ServerHello + cert', detail: 'chosen cipher · identity', kind: 'tls' },
            { dir: 'r', label: 'verify certificate ✓', detail: 'chain reaches a trusted root', kind: 'ok' },
            { dir: 'l', label: 'keys · Finished', detail: 'both sides derive the session keys', kind: 'tls' }
          ],
          foot: 'From here on, the HTTP conversation is a locked box.'
        }
      )
    },
    {
      short: 'Step 4 · HTTP over the network', kind: 'how', title: '4 · The request crosses the network',
      body: [
        'The browser writes `GET / HTTP/1.1` with its headers. TCP splits the bytes into numbered segments; IP wraps them in packets addressed to `93.184.216.34`; Ethernet wraps each packet in frames for the next hop.',
        'At the router, TTL drops from 64 to 63, the source address is translated, and a new Ethernet header is written for the next link. Routers across the Internet repeat this until the packet reaches the server.'
      ],
      blocks: [
        { type: 'table', head: ['Layer', 'On the way out', 'At the router'], rows: [
          ['Application', 'HTTP GET + headers', 'untouched'],
          ['Transport', 'TCP segment, seq numbers', 'port kept, NAT mapping remembered'],
          ['Network', 'IP packet, TTL 64', 'TTL 63, source IP translated'],
          ['Link', 'Frame to gateway MAC', 'new frame for next link']
        ] }
      ],
      scene: webScene({
        aria: 'An HTTPS GET request travels through the LAN, router and Internet to the server and back',
        active: ['laptop', 'switch', 'router', 'cloud', 'server'], dim: ['dns'],
        notes: [
          { at: 'laptop', text: 'GET / · seq=1', tone: 'blue' },
          { at: 'router', text: 'TTL 64 → 63 · NAT', tone: 'accent' },
          { at: 'cloud', text: 'hop by hop', tone: 'warn' },
          { at: 'server', text: '200 OK · HTML', tone: 'green' }
        ],
        flows: [
          { route: fullRoute, label: '🔒 GET /', kind: 'tls', dur: 2.7, every: 5.4, delay: 0.2 },
          { route: backRoute, label: '🔒 200 OK', kind: 'ok', dur: 2.7, every: 5.4, delay: 2.8 }
        ]
      })
    },
    {
      short: 'Step 5 · Many requests', kind: 'example', title: '5 · A page is dozens of requests',
      body: [
        'The HTML response is only the beginning. The browser parses it and discovers CSS, JavaScript, images and fonts — each another URL, either on the same connection or a few parallel connections.',
        'Caching decides what must be fetched again. HTTP/2 and HTTP/3 multiplex many of these requests over one connection, avoiding the head-of-line blocking that made HTTP/1.1 open several connections.'
      ],
      blocks: [
        { type: 'callout', tone: 'tip', text: '**Try it:** open your browser’s Network tab. A single page load can easily trigger 30–100 requests — most of them small resources.' },
        { type: 'table', head: ['Resource', 'Why it matters'], rows: [
          ['HTML', 'Structure and links to everything else'],
          ['CSS', 'Layout and appearance'],
          ['JavaScript', 'Behaviour and data fetching'],
          ['Images / fonts', 'Visual content — often the bulk of the bytes']
        ] }
      ],
      scene: webScene({
        aria: 'Several parallel requests for page resources travel over the same network path',
        active: ['laptop', 'switch', 'router', 'cloud', 'server'], dim: ['dns'],
        notes: [{ at: 'cloud', text: 'HTTP/2 · multiplexed streams', tone: 'accent' }, { at: 'server', text: 'HTML + CSS + JS + images', tone: 'green' }],
        flows: [
          { route: fullRoute, label: 'GET /style.css', kind: 'req', dur: 2.0, every: 7.5, delay: 0.2 },
          { route: fullRoute, label: 'GET /app.js', kind: 'data', dur: 2.0, every: 7.5, delay: 1.5 },
          { route: fullRoute, label: 'GET /hero.jpg', kind: 'data', dur: 2.0, every: 7.5, delay: 2.8 },
          { route: backRoute, label: 'responses', kind: 'ok', dur: 2.2, every: 7.5, delay: 5.0 }
        ]
      })
    },
    {
      short: 'Step 6 · Teardown', kind: 'how', title: '6 · Close the connection',
      body: [
        'When neither side has more to send, TCP closes each direction with a FIN and an ACK. The initiator waits in TIME_WAIT briefly to catch any late packets from the old connection, then releases the socket.',
        'Often the browser keeps the connection alive instead, because the page may ask for more resources. Idle connections are eventually closed by whichever side times out first.'
      ],
      blocks: [{ type: 'callout', tone: 'note', text: '**Keep-alive:** because TLS handshakes are expensive, browsers reuse connections for multiple requests. Closing is not always immediate.' }],
      scene: seq(
        { name: 'Laptop', sub: 'initiates close', icon: 'client' },
        { name: 'Web server', sub: 'closes its side', icon: 'server' },
        {
          kicker: 'STEP 6 · FOUR-WAY TEARDOWN',
          ariaLabel: 'The TCP four-way teardown closes both directions of the connection',
          events: [
            { dir: 'r', label: 'FIN · seq=181', detail: 'client is done sending', kind: 'fin' },
            { dir: 'l', label: 'ACK · ack=182', detail: 'server acknowledges', kind: 'ack' },
            { dir: 'l', label: 'FIN · seq=520', detail: 'server is done sending', kind: 'fin' },
            { dir: 'r', label: 'ACK · ack=521', detail: 'TIME_WAIT, then closed', kind: 'ack' }
          ],
          foot: 'Every layer has now done its job — the page is on screen.'
        }
      )
    },
    {
      short: 'Capstone recap', kind: 'recap', title: 'The whole journey, one picture',
      body: [
        'You typed a name. DNS turned it into an IP; ARP found the next hop; TCP opened a reliable stream; TLS verified the server and encrypted the bytes; HTTP asked for the page; IP and routers moved packets across the Internet; NAT let replies find their way home.',
        'That is the entire networking stack — from the physical bits on a cable to the web page you see. You now have the mental model to reason about any of its parts.'
      ],
      blocks: [{ type: 'checklist', tone: 'green', items: [
        'DNS: name → IP address (cached with TTL)',
        'ARP: next-hop IP → MAC address on the local link',
        'TCP: handshake, byte numbering, ACKs, flow control, teardown',
        'TLS: certificate chain, session keys, encryption',
        'HTTP: request/response for HTML, CSS, JavaScript and images',
        'IP + routers + NAT: packets hop across networks to the right host'
      ] }],
      scene: webScene({
        aria: 'The complete journey of a web request across every layer of the network',
        active: ['laptop', 'switch', 'router', 'dns', 'cloud', 'server'],
        notes: [
          { at: 'laptop', text: 'DNS · ARP · TCP · TLS · HTTP', tone: 'blue' },
          { at: 'router', text: 'TTL-- · NAT · forward', tone: 'accent' },
          { at: 'cloud', text: 'hop by hop across networks', tone: 'warn' },
          { at: 'server', text: '200 OK · page rendered', tone: 'green' }
        ],
        flows: [
          { route: ['laptop', 'switch', 'router', 'dns'], label: 'DNS', kind: 'query', dur: 1.8, every: 8.0, delay: 0.2 },
          { route: fullRoute, label: 'SYN · GET', kind: 'req', dur: 2.6, every: 8.0, delay: 2.2 },
          { route: backRoute, label: 'OK · HTML', kind: 'ok', dur: 2.6, every: 8.0, delay: 5.0 }
        ]
      })
    }
  ]
};

export const appLessons = [dns, httpTls, webRequest];