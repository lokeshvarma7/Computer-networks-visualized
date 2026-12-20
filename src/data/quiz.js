export const questions = [
  {
    topic: 'Foundations',
    q: 'A packet is best described as…',
    options: ['A whole file sent in one piece', 'A small chunk of data with addressing information', 'A physical cable connector', 'The name of a network protocol'],
    answer: 1,
    why: 'Large messages are split into small, self-contained packets so links can be shared and lost pieces can be resent.'
  },
  {
    topic: 'OSI model',
    q: 'At which OSI layer does a router primarily operate?',
    options: ['Layer 1 · Physical', 'Layer 2 · Data Link', 'Layer 3 · Network', 'Layer 7 · Application'],
    answer: 2,
    why: 'A router reads IP addresses to decide the next hop. That is the Network layer (Layer 3).'
  },
  {
    topic: 'Encapsulation',
    q: 'The unit of data at the Transport layer is called a…',
    options: ['Frame', 'Bit', 'Packet', 'Segment'],
    answer: 3,
    why: 'Application data becomes a segment at the Transport layer, a packet at the Network layer, a frame at the Link layer, and bits on the wire.'
  },
  {
    topic: 'Ethernet',
    q: 'Which address does a switch use to forward a frame to the correct port?',
    options: ['IP address', 'MAC address', 'Port number', 'Domain name'],
    answer: 1,
    why: 'A switch learns which MAC address lives on which port and forwards frames by destination MAC.'
  },
  {
    topic: 'ARP',
    q: 'An ARP request is sent to…',
    options: ['The default gateway only', 'A broadcast MAC address (FF:FF:FF:FF:FF:FF)', 'The DNS resolver', 'The destination web server'],
    answer: 1,
    why: 'The sender does not know the target MAC, so the request is broadcast to every device on the local link; only the owner answers.'
  },
  {
    topic: 'Subnets',
    q: 'How many usable host addresses does a /26 network have?',
    options: ['30', '62', '64', '126'],
    answer: 1,
    why: 'A /26 leaves 6 host bits: 2⁶ = 64 addresses, minus the network and broadcast addresses gives 62 usable hosts.'
  },
  {
    topic: 'Routing',
    q: 'When several routing-table entries match, a router chooses…',
    options: ['The first entry in the table', 'The entry with the smallest prefix', 'The longest prefix match', 'A random entry'],
    answer: 2,
    why: 'Longest prefix match means the most specific route wins; 0.0.0.0/0 is the fallback default route.'
  },
  {
    topic: 'TTL',
    q: 'What happens when a packet’s TTL reaches zero?',
    options: ['It is delivered anyway', 'It is discarded and an ICMP Time Exceeded message is sent back', 'It is converted into a frame', 'It restarts at 255'],
    answer: 1,
    why: 'TTL prevents packets from looping forever. The router drops the packet and reports the failure with ICMP.'
  },
  {
    topic: 'TCP',
    q: 'How many messages are exchanged in a TCP three-way handshake?',
    options: ['Two', 'Three', 'Four', 'Six'],
    answer: 1,
    why: 'SYN, SYN-ACK and ACK — three messages establish initial sequence numbers in both directions.'
  },
  {
    topic: 'TCP reliability',
    q: 'A TCP acknowledgement number of 501 means…',
    options: ['Byte 501 was lost', 'The receiver expects byte 501 next', 'Exactly 501 bytes were sent', 'The sender must resend everything'],
    answer: 1,
    why: 'ACKs are cumulative: 501 confirms everything through byte 500 and names the next byte expected.'
  },
  {
    topic: 'UDP',
    q: 'Why is UDP often preferred for live voice and video?',
    options: ['It guarantees delivery', 'It retransmits lost packets', 'A late packet is worse than a missing one, so it avoids delay', 'It always uses port 443'],
    answer: 2,
    why: 'Real-time traffic values freshness over perfection. A retransmitted packet arriving late is useless.'
  },
  {
    topic: 'DNS / HTTPS',
    q: 'What does a valid TLS certificate prove?',
    options: ['The site is trustworthy', 'The domain name is bound to a public key and signed by a trusted CA', 'The page will load quickly', 'The connection cannot be intercepted by anyone'],
    answer: 1,
    why: 'A certificate ties a name to a key and is vouched for by a CA. It proves identity — not that the site itself is honest.'
  }
];