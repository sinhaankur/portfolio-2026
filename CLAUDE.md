# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository overview

The **live site** is a Next.js 16 / React 19 / Tailwind v4 portfolio that lives
**at the repository root**. The Next.js App Router is in [`app/`](./app); shared
React components are in [`components/`](./components); static assets are in
[`public/`](./public).

Deployed via **GitHub Pages** using [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml).
Custom domain: `www.sinhaankur.com` (see [`CNAME`](./CNAME)). The
[`netlify.toml`](./netlify.toml) is kept as a fallback config but Netlify is not
the live host.

The previous hand-written static HTML portfolio is parked in
[`archive/`](./archive/README.md) (switched over 2026-05-21) and is no longer
deployed. Do **not** link the live site to anything inside `archive/` — if you
need an asset from there, copy it into [`public/`](./public/) and reference it
from there.

## Local development

```bash
pnpm install
pnpm dev          # serves on http://localhost:3000
```

- `pnpm dev` — Next.js dev server (Turbopack).
- `pnpm build` — production static export. The GitHub Pages workflow runs this.
- `pnpm start` — serve the production build.
- `pnpm lint` — ESLint over the repo. Baseline is 0 errors; keep it there.
- `pnpm test:site` — full-route smoke test ([`scripts/smoke-site.mjs`](./scripts/smoke-site.mjs)).
  Serve the build first: `(cd out && python3 -m http.server 8899 &)`. It boots every
  route as a first-time visitor and fails on any console error, asset 404, stuck
  intro curtain, or blank page. **Adding a route? Add it to the ROUTES list there,
  to `app/sitemap.ts` (unless the page is noindex), and to the site map below.**
- `pnpm check:assets` — GLB/texture size budget check.
- `pnpm test:perf` — headless perf pass (`--gpu` variant for a real GPU).

## Deployment

GitHub Pages workflow at [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml):

- `pnpm install --frozen-lockfile=false`
- `pnpm build` (Next.js static export — `next.config.mjs` sets `output: "export"`).
- Uploads `out/` to Pages via `actions/upload-pages-artifact@v3` + `actions/deploy-pages@v4`.

Because the site uses `output: "export"`, every dynamic feature (custom cursor,
theme toggle, galaxy scene, SoundCloud widget) runs client-only. Don't introduce
server-component data fetching that breaks static export.

## Site map (live)

App-router routes under [`app/`](./app):

- `/` — home (Hero galaxy + About + Works + Usability summary + Stack & Beliefs + Footer).
- `/lab` — **The Lab index page** (flagship + supporting open-source projects). Moved
  off the home scroll into its own route 2026-06-17; navbar "Lab" → `/lab`, and lab
  case studies link back to `/lab` (not `/#lab`). Renders `components/lab.tsx`.
- `/works/oracle`, `/works/deloitte`, `/works/snowtint`, `/works/rage` — company case studies.
- `/lab/unhosted` — Unhosted (flagship open-source project case study).
- `/lab/celestial` — the **Satellite Engine**: live real-time solar system + real
  satellite orbits + Mars/Moon imaging + live space data. Hosts the **AI copilot**
  (✦ button) — folded in here 2026-07 from the retired `/lab/universe-assistant`
  (that route now redirects here). The copilot is **keyless + on-device by default**
  (in-browser tiny LLM via `@mlc-ai/web-llm`; see `lib/webllm-*`), falling back to
  deterministic search/fly-to tools where WebGPU is absent.
- `/lab/helion-drift` — **Helion Drift**, rebuilt 2026-11 as an open Solar-System
  flight game: every planet where it really is today (Universe Engine orbital
  elements), fuel + stations (refuel/repair/rearm/sell ore/upgrades), surveys of
  real bodies, asteroid fields, five hostile bases. Code: `games/star-cleaver/drift/`
  (see its README). Player ship = the **Shrike**, an original hull built in code.
  Still **unlisted** (noindex, not in the sitemap or Gamelist) while it's play-tested.
  It's a fixed full-screen shell, so it's in `app/template.tsx` NO_WRAP.
  `/lab/star-cleaver` is a legacy redirect (→ /lab while unlisted).
- `/lab/mars-hawc` — **Mars HAWC**, a third-person mech game on the real Martian
  surface (a tribute to G-NOME, 7th Level 1997; browser edition of the Godot repo
  `sinhaankur/gnome-hd-mars`). Core fantasy = the hijack loop: eject, HAWK an
  enemy HAWC, steal the intact hull. Ships as a **self-contained static bundle**
  at `public/games/mars-hawc/index.html` (a Claude-Docs `.dc.html` export + its
  three.js 0.160 engine in `hawc/*.js`, same `support.js` dc-runtime as
  `/games/ritam-3d`). Made offline-safe for the site: React/ReactDOM/Babel
  vendored to `public/vendor/` via `window.__resources`, and the engine's
  jsdelivr three.js imports remapped to local vendored modules
  (`public/vendor/three-0.160.0.module.js` + `public/games/mars-hawc/vendor/jsm/*`)
  through an **import map** in the bundle's `index.html` — only fonts are external.
  The route `app/lab/mars-hawc` hosts it full-screen in an iframe and is in
  `app/template.tsx` NO_WRAP. Listed: in the sitemap, the smoke ROUTES and the
  `/lab` index. Not an app route for the bundle itself — the game is served from
  `public/`. (The `uploads/` dev scratch + `.dc.html` design docs from the source
  zip are intentionally NOT shipped.)
- `/lab/big-bang` — real-time cosmic timeline (Planck → today → Earth forms →
  oceans → life → us); every element Blender-baked (`blender/big-bang/bake_elements.py`).
- `/lab/usability-engine` — Usability Engine case study (design rationale +
  checkability framework; the live engine itself remains at `/usability`).
- `/skills` — skills matrix with category + project filters.
- `/library` — craft library: 9 disciplines (Design, Web Dev, Mathematics,
  Full-Stack, DevOps, Product Mgmt, Visual Design, Video Editor, 3D Modeler),
  each card with tools + proof links to real work. `components/capabilities-library.tsx`.
- `/usability` — long-form usability guide (hosts the interactive engine). The
  "Usability" navbar tab was removed 2026-07 (it duplicated the Lab's presence);
  the live engine is still reachable from `/lab/usability-engine`.
- `/upcoming` — roadmap.
- `/universe-engine/math` — **"The Math Behind the Universe Engine"**: the real
  formulas that drive the engine (J2000 epoch, mean anomaly, Kepler's equation,
  SGP4, ECI→topocentric). A public teaching page — keep it; linked from the
  footer ("The Math").
- `/games/Gamelist.html` — retro neobrutalism mini-games index, served from
  `public/games/` (preserved from the previous build as a separate visual language).
- `/games/ritam-3d` — Ritam 3D platformer. Served as a **self-contained static
  bundle** at `public/games/ritam-3d/index.html` (not an app route — the former
  `app/games/ritam-3d` route was removed 2026-10-12 so the static file serves
  without a build collision). The bundle inlines its own game modules and loads
  three.js r160 from `public/vendor/three-0.160.0.module.js` (vendored locally via
  `window.__resources.three`, no external CDN). `/games/dave-3d` is a legacy
  redirect → `/games/ritam-3d`. (`/games/star-cleaver` is a static redirect stub
  in `public/` → `/lab/helion-drift`.) The old R3F engine under
  `games/dave-3d/engine/` is now orphaned (nothing imports it).
- `/bharat/temples-3d.html` — **"Forty-two sacred places, in 3D"**, a
  self-contained static bundle (one inline script; only Google Fonts + source
  citations external) from the **Bharat** project (the sourced India atlas, live
  at `sinhaankur.github.io/bharat`). 42 temples/stepwells/stupas across the
  subcontinent, grouped, with a drum selector, per-site sky, raga music, and
  client-side .obj/facts download (geometry is generated in-browser — the 344 MB
  model export is NOT shipped). Carries the **Bharat masthead** (seal mark +
  "Bharat / Indic designs" wordmark + atlas link; accent = seal-gold `#cc8900`).
  **Fully SEO'd + indexable** (title/description/keywords + Open Graph + Twitter
  card using `public/img/bharat-temples-og.png` + JSON-LD CreativeWork; canonical
  → its own URL; in `app/sitemap.ts`). Surfaced via the `/lab` Bharat card too.
  Not an app route. In the smoke ROUTES. (Was briefly noindex/lab-only — reversed
  2026-11-25.)
- `/bharat/kailasa-3d.html` — **"Kailasa, Ellora: one rock, cut into a temple"**
  (added 2026-12-05 from a new Bharat docs export): the monolith from the 42 forms
  taken further — a self-contained real-time 3D of Kailasanatha (Ellora Cave 16),
  Dawn/Noon/Dusk/Night lighting, an Outside/Walk-inside toggle, time scrubber,
  built from sourced measures. Verified **offline-safe** (only Google Fonts +
  source citations external; React inlined — the jsdelivr refs are inert manifest
  metadata). Carries the Bharat masthead. **Fully SEO'd + indexable** (OG/Twitter
  using its own `public/img/bharat-kailasa-og.png` — a 4-panel composite of the
  model + JSON-LD; canonical → its own URL; in `app/sitemap.ts`). Surfaced via the
  `/lab` Bharat card ("Kailasa in detail").
  Not an app route. In the smoke ROUTES.
- `/solar` — **"The solar system, from orbit to the ground"**: a self-contained
  static bundle (`public/solar/index.html`, ~6.8 MB) — every world Mercury→Pluto
  at its true size/colour/axial-tilt from real data (JPL ephemeris, USGS rotation,
  MOLA/ETOPO elevation), a time scrubber, and a "stand here and walk" surface mode
  that imagines what it'd be like from the ground (sky, gravity readout). Honest:
  rendering is self-contained; only source citations are external. Deep-links via
  hash: `#w=mars` (a world), `#t=` (time), `#ll=lat,lon`. Offered on `/lab/celestial`
  as "Mars · orbit to the ground" (→ `/solar/#w=mars`) and "Every world · orbit to
  the ground" (→ `/solar/`). Canonical → `/solar/`. NOT the live engine — that's
  the richer interactive `/lab/celestial`; this is the shareable offline artifact.
- `/mars` — a **redirect stub** (`public/mars/index.html`, noindex) → `/solar/#w=mars`;
  the Mars viewer was folded into the fuller `/solar` page. Keeps old links alive.
- `/systems` — **"How the site keeps itself working"**: the autonomous systems
  with LIVE status (`components/systems-status.tsx` pings the sky-copilot Worker's
  `/health` + reads `/data/*.json` freshness client-side). Documents the daily
  data-freshness worker (deploy.yml cron → fetch TLEs/conjunctions/flights →
  commit back → `scripts/check-data-freshness.mjs` tripwire) and `sky-copilot`
  (`worker/sky-copilot.js` on Cloudflare Workers AI — free GPU, OpenAI-compatible,
  the `cfai` provider in `lib/llm-provider.ts`, quota-adaptive tier cascade). The
  README's "Autonomous systems" section mirrors this. Rule: degrade, never break.
- `/about` — the About page (journey imagery; links the family pages below).
- More Lab entries: `/lab/terrain` (real 3D planetary surfaces via 3D-tiles),
  `/lab/cognitive-twin` (local-first personal AI runtime; sub-page
  `/lab/cognitive-twin/brain` = **"Vera's brain, made visible"** — the 9
  anatomical regions + the REAL limbic neural net (trained-with-backprop weights
  ported from the Human Brain Engine, forward pass runs in-browser via
  `components/vera-brain/`) + the RAG retrieval stage), `/lab/firmament`
  (the Universe Engine as an iOS app), `/lab/brainrot` (feed-bias visualizer),
  `/lab/optical-flow` (library-porting writeup), `/lab/pi` (**Pie** — how π is
  calculated + why it has no exact value: a two-arm harmonograph whose irrational
  π-ratio never closes, plus live Archimedes/Leibniz/Monte-Carlo convergence;
  `components/pi/`), `/lab/wave` (The Waves — an
  exploration of how the sea changes; writeup that links the full-screen
  `/waves` experience: a procedural real-time Gerstner ocean under a real
  sun/moon from `lib/sea-astronomy.ts`, real footage as reference at
  `public/video/wave.mp4`, wind + day-scrubber + wave sound).
- `/waves` — full-screen living sea (like `/sky`): real footage OR our own
  procedural WebGL ocean (`components/ocean/`), real astronomical sky, the four
  forces (Moon/Sun/wind/climate). Ocean is 8K-native (geometry+shaders).
- `/waves/math` — **"The Math Behind the Waves"**: the real equations that drive
  the ocean (Gerstner trochoidal waves + analytic normals, deep-water dispersion
  `c=√(gL/2π)`, the wind→spectrum wave-train model / Phillips idea, sun & moon
  ephemeris from `lib/sea-astronomy.ts`, spring/neap tide driver, Fresnel + sun
  glint). Sibling to `/universe-engine/math`; code shown verbatim from source.
- `/rag` — **"What is a RAG system?"**: a teaching page explaining
  Retrieval-Augmented Generation (chunk → embed → retrieve → generate) beside the
  real code of a small, fully on-device RAG engine (lives in the separate
  `~/Documents/rag-engine` repo). Sibling to `/universe-engine/math` + `/waves/math`.
- `/llm` — **"How a language model works"**: teaching page for the LLM pipeline
  (tokens → embeddings → attention → layers → next-token) beside the real code of
  the LLM Internals Lab (`unhosted-core/models/llm-lab`). Sibling to `/rag`.
- `/math` — **"Mathematics, made visible"**: the HUB for the *equations, visible*
  series — links `/lab/pi`, `/lab/euler`, `/lab/fourier`, `/lab/golden-ratio`,
  `/waves/math`, `/universe-engine/math`. Each is an original interactive
  visualization of real math (`components/{pi,euler,fourier,phi,waves}/`). More
  Lab members of the series: `/lab/euler` (e^{iπ}+1=0 on the unit circle),
  `/lab/fourier` (any wave = spinning circles / epicycles → square wave),
  `/lab/golden-ratio` (φ + phyllotaxis sunflower packing).
- `/earth` — **the Earth-data HUB** (`app/earth/page.tsx`): φ-proportioned hub for
  the "living planet from real data" theme; cards deep-link into `/lab/terrain#earth`
  (measured 3D surface + GIBS deep-zoom imagery + **click-the-globe → live weather**),
  the `/lab/celestial` weather/imagery/space-weather panels. Live feeds live in
  `lib/weather.ts` (Open-Meteo, keyless), `lib/gibs.ts` (whole-Earth true-colour +
  land-temp + deep-zoom imagery), `lib/himawari.ts`, `lib/space-weather.ts`. NORTH-STAR
  = Google-Earth/Mars ground-level depth (roadmap: imagery deep-zoom ✓, more regional
  DEMs, quadtree LOD).
- `/framework` — Universal Experience Framework (Laws of UX & cognition,
  interactive demos). Linked from the navbar.
- `/writing` — writing index. Long posts are folder routes
  (`/writing/universe-engine`, `/writing/how-its-built`); short posts render
  through `/writing/[slug]` from `lib/writing-posts.ts` — a new short post means
  updating that file plus the sitemap + smoke ROUTES.
- `/reference/spacecraft` — spacecraft catalog; `/reference/satellites` — the
  readable satellite catalogue (families, debris events, sizes, TLE math; stats
  computed at build from `public/data/satellites.json`, rows deep-link into the
  engine via `?selectsat`); `/references` — references &
  data sources.
- `/photos` — photography.
- `/dna` (+ `/dna/databases`, `/dna/tools`, `/dna/how-it-works`) — DNA/ancestry
  pages. Only derived, encrypted data ships (`scripts/encrypt-dna.mjs`); the raw
  genome CSV is never committed.
- Family pages: `/family` (noindex hub), `/dr-randhir-sinha` (father —
  sericulture research archive), `/vera` (mother — Anita Sinha). The two
  individual pages are indexable by design and linked from `/about`.
- `/sky` — "The Sky — a quiet place": full-screen ambient sky (webOS TV remote
  support lives here).
- `/ja`, `/ar` — Japanese and Arabic localized homes (`/ar` is **Arabic**, not
  augmented reality).
- `/academic/p2p-streaming`, `/academic/rubik-cube` — academic projects
  (equations beside the real code). `/academic/rubik-cube-graph` — **"Solving a
  Rubik's Cube with Graph Theory"**: states=nodes, turns=edges, solve=shortest
  path; an interactive, verified 2×2×2 BFS solver (3,674,160 states, God's Number
  14 in QTM) beside the real code. Companion to the OpenGL rubik-cube page.
- `/mirofish` — unlisted project page (noindex; copy in `content/mirofish.json`).
- Noindex utility routes: `/tv` (TV landing), `/story` (alt-home experiment),
  `/aero` (Aero Engine 3D), `/embed/satellites` (embeddable satellite tracker).

## Component conventions

- Section eyebrow numbering on home keeps the NUMBERS but the labels were
  humanized 2026-11-05 (the ALL-CAPS jargon words read as AI-template slop):
  `02 — what I work on`, `03 — A BIT ABOUT ME`, `04 — where I've worked`,
  `06 — USABILITY`, `07 — what I build with`, `08 — CONTACT`.
  (`01 — DISCIPLINE` was retired when the hero's top-left became the name
  block, and `05 — THE LAB` now lives on the standalone `/lab` page, so the
  home sequence starts at 02 and skips 05.) Keep the NUMBERS in order if you
  add a new section; write the label in a human voice, not a jargon word.
- All sections wrap content in `max-w-6xl px-6 md:px-12` (or the `Container`
  primitive) so nothing stretches edge-to-edge on wide displays.
- Type ramp: `Inter` (sans), `Fraunces` (display + italic moments, with `opsz`/`SOFT`/`WONK`
  axes wired via `font-variation-settings`), `Instrument Serif` for short
  inline italic emphasis, `JetBrains Mono` (eyebrows, mono labels). Configured in `app/layout.tsx`.
- Case studies use shared primitives from
  [`components/case-study/case-study-layout.tsx`](./components/case-study/case-study-layout.tsx):
  `CaseStudyLayout`, `CaseSectionHeading`, `CaseProse`, `CaseList`, `CasePullQuote`,
  `CaseLessons`, `CaseMoments`, `ProjectStory`, `CaseNextLinks`.
- Case-study back link is configurable via `backTo={{ label, href }}` on
  `CaseStudyLayout`. Lab case studies (Unhosted) point back to `/#lab`;
  company case studies default to `/#works`.
- Case-study moment images live under `public/img/case-studies/<company>/`.

## The Universe Engine

**Standards:** every change is held to the five pillars in
[`components/universe-engine/ENGINE-STANDARDS.md`](./components/universe-engine/ENGINE-STANDARDS.md)
(Truth · Performance · Presentation · Robustness · Accessibility). True north:
restore the real sky, faithfully + understandably; reverence over spectacle; real
over invented. Pure-GLSL — no GLB meshes in the engine (Blender may bake textures only).
**Build every body from real, known data (NASA/JPL/ESA/HYG/SIMBAD) — be EXACT**: a
star's measured composition / temperature / size drives how it's rendered; where
data genuinely isn't known, label it as inference, never present a guess as fact.
**Architecture:** the engine is an orchestrator of domain sub-engines (planet · star
· black-hole · nebula · galaxy · sub-system) — see
[`components/universe-engine/ENGINE-ARCHITECTURE.md`](./components/universe-engine/ENGINE-ARCHITECTURE.md).

The galaxy hero is powered by a self-contained R3F module in
[`components/universe-engine/`](./components/universe-engine):

```
types.ts        Shared types (BodyInfo, Constellation, Planet, etc.)
astronomy.ts    Real-world data + scene-scale + helpers (no React, no R3F)
shaders.ts      GLSL for the spiral-arm point field
scene.tsx       All R3F components, composed via <SceneContents />
hud.tsx         DOM overlays (InfoPanel, TimelineControl, ResetViewButton)
mobile-sheet.tsx  Slide-up bottom sheet for touch devices
static-starfield.tsx  CSS fallback used during lazy-load + on the 404 page
index.tsx       <UniverseEngine /> entry + public re-exports
```

Consumers mount `<UniverseEngine interactive showHud showMusic invert />` and
nothing else. Adding a new planet, moon, or constellation is a one-file edit in
`astronomy.ts`.

`components/hero.tsx` lazy-loads `<UniverseEngine />` via `next/dynamic` with a
`<StaticStarfield />` fallback so the ~250 KB R3F bundle doesn't block first paint.
Solar-system positioning uses real AU values, axial tilts, and J2000 RA/Dec for
the seven constellations (Big Dipper, Polaris, Orion, Cassiopeia, Leo, Lyra, Cygnus).

## Music attribution

The galaxy hero's music chip cycles **quiet → piano → drone → quiet**
(one button; the webOS TV remote's OK key clicks the same button on `/sky`):

- **Piano** — SoundCloud widget pointing at
  `https://soundcloud.com/ludovicoeinaudi/experience-reimagined`. The iframe is
  visually hidden — all control runs through the SoundCloud Widget API.
- **Deep Field drone** — an original generative ambient bed synthesized live in
  pure Web Audio ([`lib/space-drone.ts`](./lib/space-drone.ts)). No samples, no
  streaming, no licensing; it works offline, so TVs still get music when the
  SoundCloud embed can't load (the cycle then skips the piano).

Playback only starts after the user clicks; it never auto-plays.

## Navbar

Anchor-based nav items (`#works`, `#lab`, `#contact`) resolve to `/#anchor` when
not on the home route, so clicking them from a case-study page navigates back to
the home page and then scrolls. Don't revert to in-page-only `#anchor` hrefs.

## Things to avoid

- Don't link the live site to anything in `archive/`.
- Don't add a route without registering it in `app/sitemap.ts` (unless noindex),
  the smoke ROUTES list in `scripts/smoke-site.mjs`, and the site map above —
  all three are hand-maintained and drift otherwise.
- Don't put case-study images in `/public/img/*` at the root level; nest them
  under `/public/img/case-studies/<company>/` to keep things tidy.
- Don't auto-play music. The galaxy music chip is strictly opt-in.
- Don't ship features that depend on the legacy Netlify URL
  (`sinhaankur-portfolio.netlify.app/Mocks/...`). If a PDF needs to be linked,
  copy it into `public/` first or use a mailto CTA.
- Don't add `Co-Authored-By` trailers in commits — the repo enforces a single
  canonical author (see `.mailmap` + git history rewrite log).
