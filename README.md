# Net Visualized

An interactive, animated course that makes **computer networking** concepts visible. It is modelled on the learning experience of [OS Visualized](https://os-visualized.vercel.app/) — the step-by-step lessons, declarative animated scenes, searchable course tree, warm design system and dark mode — but every lesson, diagram, illustration and line of copy here is original and about networks.

## What you get

- **12 lessons / 6 chapters / 74 steps** covering the network from the link layer up to a complete web request.
- **Five custom scene engines**: isometric topologies, OSI/TCP-IP stacks, encapsulation animations, an interactive subnet explorer, and message-sequence diagrams.
- **Playground** — a Packet Lab where you choose destination, protocol and TTL, then watch each hop, NAT, TTL expiry and the packet inspector update.
- **Exercises** — 12 multiple-choice questions with immediate explanations and a persisted best score.
- **Reference** — searchable ports, CIDR table, OSI ↔ TCP/IP mapping, useful formulas, commands and a glossary.
- **Search palette** (`Ctrl`/`Cmd` + `K`) across all lessons, every step and every page.
- Responsive layout, reduced-motion support, keyboard navigation and light/dark themes.

## Run it

```bash
cd net-visualized
npm install
npm run dev
```

Open <http://127.0.0.1:5173>. The empty hash redirects to the first lesson in progress.

For a production build:

```bash
npm run build
npm run preview
```

## Course map

| Chapter | Lessons |
| --- | --- |
| Foundations | What Is a Network? · The OSI & TCP/IP Models · Packets, Frames & Encapsulation |
| The Link Layer | Ethernet & Switching · ARP |
| The Network Layer | IP Addressing & Subnets · Routing |
| The Transport Layer | TCP vs UDP · TCP: Handshake, Reliability & Teardown |
| The Application Layer · Capstone | DNS · HTTP & TLS · Life of a Web Request |

## Keyboard

| Key | Action |
| --- | --- |
| `→` / `←` | Next / previous step (crosses lesson boundaries) |
| `Space` | Pause or resume the current animation |
| `R` | Replay the animation from the start |
| `Ctrl` / `Cmd` + `K` | Open the search palette |
| `↑` / `↓`, `Enter`, `Esc` | Navigate, open or close the search palette |

## Project structure

```
net-visualized/
├── index.html
├── public/favicon.svg
├── src/
│   ├── main.js                  app shell, router wiring, search palette, keyboard
│   ├── styles/
│   │   ├── tokens.css           light/dark design tokens
│   │   ├── app.css              shell, sidebar, rail, stepper, search palette
│   │   ├── scenes.css           SVG + HTML scene styling
│   │   └── pages.css            playground, exercises, reference
│   ├── lib/                     icons, storage, text formatting, hash router
│   ├── data/
│   │   ├── index.js             chapters, lessons, helpers
│   │   ├── lessons/*.js         the 12 lessons as declarative data
│   │   ├── quiz.js              exercise questions
│   │   └── glossary.js          reference tables and glossary
│   ├── scenes/                  topology, stack, encap, subnet, sequence engines
│   └── views/                   tutorials, playground, exercises, reference
└── docs/REVERSE_ENGINEERING.md   findings from studying the reference site
```

## How a lesson is described

Each lesson has `{ id, title, summary, minutes, goals, steps }`. Each step has `{ short, kind, title, body, blocks, scene }`:

- `kind` drives the coloured pill (`concept`, `how`, `depth`, `example`, `tradeoff`, `problem`, `recap`).
- `blocks` are declarative content: `callout`, `checklist`, `table`, `compare`, `code`, `formula`, `terms`, `seq`.
- `scene` is a small JSON-like object the scene dispatcher turns into SVG or HTML. For example, the topology engine accepts `{ nodes, links, flows, notes }`, where a flow is `{ route, label, kind, every, delay, dur }`.

Progress, theme, quiz best score and the last lesson are stored in `localStorage` under `netviz:` keys.

## Credits

Design and interaction patterns were studied from **OS Visualized** by Dilum Sanjaya. No code, assets, lesson text or diagrams were copied from that project; the scene engines, artwork, course content and implementation here were written from scratch for computer networking. Fonts are bundled via Fontsource (Inter and JetBrains Mono, SIL Open Font License).