# Reverse engineering notes: OS Visualized → Net Visualized

These notes record what was learned by studying `https://os-visualized.vercel.app/` and how those findings were translated into the networking course in this repository.

## 1. Method

- Fetched the production bundle (`net-research/os-site-bundle.js`, ~784 KB minified) and stylesheet (`net-research/os-site-style.css`, ~92 KB).
- Inspected the bundle for framework signatures, route strings, lesson data and animation code; there was no source map.
- Loaded the site in a browser and captured the landing lesson, a later step, dark mode and the search palette at desktop width.
- Identified 21 extra i18n chunks (`ar`, `de`, `es`, …), confirming a client-side SPA rather than server-rendered pages.

## 2. Architecture of the reference

| Aspect | Finding |
| --- | --- |
| Stack | Vanilla JavaScript + Vite. No React/Vue/Svelte runtime in the main bundle. |
| Routing | Hash based: `#/<lessonId>/<step>`. Empty hash redirects to lesson 1. |
| Content | A declarative course model embedded in the bundle: 55 lessons in 11 chapters, all authored as data. |
| Views | Tutorial lesson view, plus `Playground`, `Exercises`, `Reference` nav entries that are marked “soon” on the reference site. |
| Shell | 64 px header, 276 px sidebar, flexible stage, ~345 px right rail, bottom lesson bar. Sidebar becomes an off-canvas drawer below 1280 px. |
| Step UI | Right rail card shows kind pill, step title, prose and rich blocks; goals card below; bottom bar has per-step buttons and prev/next. |
| Search | `Ctrl/Cmd+K` opens a centered command palette with grouped rows and keyboard navigation. |
| Persistence | Theme, progress and UI preferences in `localStorage`. |

### The reference data model

```js
{
  id, title, summary, minutes,
  goals: [{ text, step }],
  steps: [{
    short, kind, title, body: [],
    blocks: [{ type, tone?, text?, head?, rows?, items?, cols?, lines? }],
    scene: { entities, links, flows }
  }]
}
```

Step kinds observed: `concept`, `how`, `depth`, `example`, `tradeoff`, `problem`, `recap`.
Block types observed include `callout`, `diagram`, `code`, `checklist`, `table`, `compare`, `formula`, `slices`, `number`, `changed`, `sequence`.

### The reference scene engine

- Custom **isometric projection**: platforms are diamonds drawn in three layers (`ent-floor`, `ent-over`, `ent-top`) so devices sit convincingly on them.
- Scenes are **declarative**: entities carry a position and type; links describe cables; flows describe animated packets with `route`, `kind`, `label`, `every`, `delay`, `dur`, `back`.
- A single `requestAnimationFrame` loop advances time; packets are interpolated along routes and fade at the ends.
- UI affordances: paused pill with a `Space` hint, pause/replay controls, `ResizeObserver` refit, `prefers-reduced-motion` handling.

### Design tokens

Light theme: background `#fef4ec`, surface `#fef6f0`, primary accent `#cf7b57`, accent ink `#6d2615`, navy ink `#13213d`.
Dark theme: background `#1a1817`, surface `#211e1c`, accent `#d6744a`, accent ink `#f5bd9c`.
Typeface: Inter. The warm paper/terracotta palette, generous line height and subtle card shadows are the main visual signatures.

## 3. What we built from it

We kept the **experience patterns** and rebuilt everything else around networking:

| Reference pattern | Our networking equivalent |
| --- | --- |
| Lesson tree + step card + goals + stepper | Same shell, driven by our own 12-lesson course data |
| Isometric entity/link/flow scenes | `src/scenes/iso.js` — platforms, 15 device illustrations, cables, packet pills, notes |
| Layer diagrams | `src/scenes/stack.js` — OSI 7 layers, TCP/IP 4 layers, mapping bands and PDU token |
| Step-by-step block content | `src/scenes/encap.js` and the rich block renderers in `views/tutorials.js` |
| Interactive explanation where the reference uses diagrams | `src/scenes/subnet.js` — live CIDR explorer with presets, bit grid and computed ranges |
| Animated conversation diagrams | `src/scenes/sequence.js` — TCP, TLS, ARP, DNS and teardown exchanges, including a lost-segment animation |
| “Soon” nav entries | Implemented for real: Playground (Packet Lab), Exercises (quiz) and Reference (cheat sheets) |
| `Ctrl+K` palette | Search over lessons, individual steps and pages; arrow keys + Enter + Escape |
| Design tokens / dark mode / responsive drawer | Re-created in `tokens.css`, `app.css`, `pages.css` with our own brand mark and network-inspired illustrations |

### Deliberate differences

- No copied code, assets, lesson text or imagery; the bundle was only read to understand structure and interaction.
- Our course is smaller and technically deeper: 12 lessons / 74 steps, with all “soon” sections implemented.
- We added HTML-based scenes (encapsulation and subnet lab) alongside the SVG engine.
- Scene colours are CSS variables where possible so dark mode is handled by tokens; device illustrations are original inline SVG.

## 4. Files that encode the findings

- `src/data/lessons/*.js` — the declarative course model, directly inspired by the reference’s lesson shape.
- `src/scenes/index.js` — a small dispatcher modelled on the reference’s scene abstraction.
- `src/styles/tokens.css` — re-created light/dark palettes.
- `src/views/tutorials.js` — shell update logic, HUD, keyboard-driven step navigation.
- `src/main.js` — hash router, search palette and global shortcuts.

## 5. Verification

- `npm run build` succeeds (30 modules transformed).
- Browser checks at desktop width: no console errors; light and dark themes; topology, stack, encapsulation, subnet and sequence scenes; search palette; stepper and keyboard navigation; deep links; playground send/TTL-expiry path; quiz feedback; reference filtering; Finish → Exercises.