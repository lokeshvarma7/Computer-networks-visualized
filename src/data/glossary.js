export const referenceSections = [
  {
    id: 'ports', title: 'Common ports', icon: 'link', type: 'table',
    head: ['Port', 'Transport', 'Service', 'What it does'],
    rows: [
      ['20 / 21', 'TCP', 'FTP', 'File transfer — data / control'],
      ['22', 'TCP', 'SSH', 'Encrypted remote shell'],
      ['53', 'UDP / TCP', 'DNS', 'Name resolution'],
      ['67 / 68', 'UDP', 'DHCP', 'Automatic IP configuration'],
      ['80', 'TCP', 'HTTP', 'Web pages, plaintext'],
      ['110', 'TCP', 'POP3', 'Retrieve email'],
      ['143', 'TCP', 'IMAP', 'Sync email folders'],
      ['443', 'TCP / QUIC', 'HTTPS', 'Web pages over TLS'],
      ['3306', 'TCP', 'MySQL', 'Database access'],
      ['5432', 'TCP', 'PostgreSQL', 'Database access']
    ]
  },
  {
    id: 'cidr', title: 'CIDR quick reference', icon: 'network', type: 'table',
    head: ['Prefix', 'Mask', 'Addresses', 'Usable hosts'],
    rows: [
      ['/8', '255.0.0.0', '16,777,216', '16,777,214'],
      ['/16', '255.255.0.0', '65,536', '65,534'],
      ['/24', '255.255.255.0', '256', '254'],
      ['/25', '255.255.255.128', '128', '126'],
      ['/26', '255.255.255.192', '64', '62'],
      ['/27', '255.255.255.224', '32', '30'],
      ['/28', '255.255.255.240', '16', '14'],
      ['/29', '255.255.255.248', '8', '6'],
      ['/30', '255.255.255.252', '4', '2'],
      ['/32', '255.255.255.255', '1', '1 (host route)']
    ]
  },
  {
    id: 'models', title: 'OSI ↔ TCP/IP', icon: 'layers', type: 'table',
    head: ['OSI', 'TCP/IP', 'Protocols / hardware', 'PDU'],
    rows: [
      ['7 · Application', 'Application', 'HTTP, DNS, SMTP', 'Data'],
      ['6 · Presentation', 'Application', 'TLS, JPEG, gzip', 'Data'],
      ['5 · Session', 'Application', 'Sessions, cookies', 'Data'],
      ['4 · Transport', 'Transport', 'TCP, UDP, QUIC', 'Segment / datagram'],
      ['3 · Network', 'Internet', 'IP, ICMP, routers', 'Packet'],
      ['2 · Data Link', 'Network Access', 'Ethernet, Wi-Fi, switches', 'Frame'],
      ['1 · Physical', 'Network Access', 'Cables, fibre, radio', 'Bits']
    ]
  },
  {
    id: 'formulas', title: 'Useful formulas', icon: 'cpu', type: 'table',
    head: ['Question', 'Formula', 'Example'],
    rows: [
      ['Usable hosts', '2^(32 − prefix) − 2', '/24 → 2⁸ − 2 = 254'],
      ['Network address', 'IP AND mask', '192.168.1.42 AND /24 → 192.168.1.0'],
      ['Broadcast address', 'network OR NOT(mask)', '.0/24 → 192.168.1.255'],
      ['Block size', '256 − last mask octet', '/26 → mask .192 → block size 64']
    ]
  },
  {
    id: 'commands', title: 'Command cheat sheet', icon: 'terminal', type: 'table',
    head: ['Command', 'Shows you'],
    rows: [
      ['ipconfig /all  ·  ip addr', 'Your IP address, mask, gateway and DNS servers'],
      ['ping host', 'Whether a host responds to ICMP echo requests'],
      ['traceroute host  ·  tracert host', 'The routers a packet passes through'],
      ['arp -a', 'The local IP → MAC cache'],
      ['nslookup name  ·  dig name', 'DNS records and which server answered'],
      ['netstat -tuln  ·  ss -tuln', 'Listening ports and active connections'],
      ['curl -I https://host', 'HTTP response headers only']
    ]
  },
  {
    id: 'glossary', title: 'Glossary', icon: 'book-open', type: 'terms',
    items: [
      { term: 'Bandwidth', text: 'How much data a link can carry per second — usually bits per second.' },
      { term: 'Broadcast', text: 'A frame sent to every device on a local network (MAC FF:FF:FF:FF:FF:FF).' },
      { term: 'CIDR', text: 'Classless Inter-Domain Routing — writes an address and prefix length, e.g. 192.168.1.0/24.' },
      { term: 'Collision domain', text: 'A set of devices whose simultaneous transmissions can interfere. A switch port is its own.' },
      { term: 'Default gateway', text: 'The router a host sends packets to when the destination is off its local network.' },
      { term: 'Encapsulation', text: 'Wrapping data in a header (and sometimes trailer) as it moves down the layers.' },
      { term: 'Frame', text: 'A Layer 2 unit carrying a packet plus Ethernet header and checksum.' },
      { term: 'Full-duplex', text: 'Both ends can send and receive at the same time without collisions.' },
      { term: 'Hop', text: 'One router-to-router step on the path to a destination.' },
      { term: 'ICMP', text: 'Internet Control Message Protocol — diagnostics such as ping and Time Exceeded.' },
      { term: 'Latency', text: 'How long data takes to travel from source to destination.' },
      { term: 'MAC address', text: 'A 48-bit hardware address used to deliver frames on one local link.' },
      { term: 'MTU', text: 'Maximum Transmission Unit — the largest frame a link will carry.' },
      { term: 'NAT', text: 'Network Address Translation — rewriting addresses, usually private → public, at a router.' },
      { term: 'Packet', text: 'A Layer 3 unit: an IP header plus its payload.' },
      { term: 'Port', text: 'A 16-bit number identifying a process or service at a host.' },
      { term: 'Prefix', text: 'The number of leading network bits in a CIDR address.' },
      { term: 'RTT', text: 'Round-trip time — how long a packet takes to reach a host and come back.' },
      { term: 'Segment', text: 'A Layer 4 unit produced by TCP; UDP produces datagrams.' },
      { term: 'Subnet mask', text: 'A 32-bit number marking which address bits are network and which are host.' },
      { term: 'TTL', text: 'Time To Live — a hop counter that drops by one at each router.' },
      { term: 'VLAN', text: 'A virtual LAN: ports grouped into separate broadcast domains on one switch.' }
    ]
  }
];