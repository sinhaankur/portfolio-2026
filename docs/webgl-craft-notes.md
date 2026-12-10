# WebGL craft — learning notes

> Goal: climb toward Igloo-Inc-caliber immersive 3D on **sinhaankur.com**.
> Reference north star: **igloo.inc** by **abeto** (technical-art studio) + **Bureaux**
> (creative direction). Awwwards **Site of the Year 2024**.
> This is a deliberate, multi-step learning path — not a one-session build.

---

## The reference, decoded (abeto case study)

What you see on igloo.inc, and how it's made:

- **Intro sequence** — real-time, in-engine (code + custom shaders), **not a video**.
  Keeps file size down, edits are instant.
- **Ice blocks** — a **crystal-growth algorithm** grows ice inside a base shape
  (cube/cylinder); each project gets its own block. Rendered with Three.js.
- **Scene transitions** — chromatic aberration + a "tech" displacement + a frost effect.
- **Particles** — interactive **GPGPU/FBO particle sim** that swirls into a shape tied
  to the link you pick; colour shifts with particle **speed**, glows while morphing,
  sound follows the movement.
- **Fog/volumes** — a **custom VDB→browser exporter** (compressed smaller than a
  typical web image) + a large-scale fluid sim.
- **Scrolling** — scroll moves the **camera along a path** through 3 sections.
- **Text glitch/scramble** — UI drawn **in WebGL** (not HTML/CSS): glitch = a simple
  shader; scramble = shifting offsets in an **SDF texture** (no layout reflow).

**Their tools:** Houdini + Blender (3D/textures); Three.js, three-mesh-bvh, Svelte,
GSAP, Vite, plain JS (code); custom **in-browser** tools to edit shaders/textures/
models in real time.

---

## abeto's PROCESS (their order — worth copying)

1. **Concept + grey-box planning.** Moodboards/renders/assets + a content outline.
   Map the journey, key interactions, nav with **grey mockups**. Hard-to-explain bits
   got quick **untextured previs** animations (e.g. the camera path to the footer
   particles). **Settle camera moves + pacing BEFORE making anything pretty.**
2. **Code + art built together, in the browser.** Not "Blender → hand to devs." A fast
   real-time feedback loop = a big reason it looks polished.
3. **Procedural assets in Houdini.** Write the crystal-growth algorithm ONCE, run on
   different base shapes. Worth the setup when many assets are expected.
4. **Custom web export pipeline.** VDB → custom browser format → compressed (tiny).
   Slice-based image volumes judged too heavy for web.
5. **UI drawn in WebGL, not HTML** — so text glitch/scramble never triggers layout/
   style recalculation (no stutter).
6. **Intro in code, not video** — smaller, instantly editable.
7. **Constant performance work.** Measured throughout; tuned for low-end devices;
   custom geometry exporters cut load; textures/shaders compiled partly at startup,
   partly in background.

---

## What's REALISTIC for us vs. studio-scale

| Technique | Realistic? | Notes |
|---|---|---|
| Three.js scene + **scroll-driven camera** (GSAP ScrollTrigger) | ✅ Very | We already have R3F in the portfolio |
| **Post-FX**: chromatic aberration + displacement + frost | ✅ Yes | `@react-three/postprocessing` drop-in passes |
| **GPGPU/FBO particle** system morphing between point clouds | ✅ With effort | Sample meshes → FBO sim → morph; colour by velocity |
| **Text scramble** (SDF offset) | 🟡 Partial | Scramble logic easy; WebGL-SDF text = `troika-three-text` |
| **Procedural ice-crystal growth** | 🔴 Hard | Custom Houdini — hard to copy faithfully |
| **VDB→browser fog/volume + fluid sim** | 🔴 Studio-scale | Custom exporter + Houdini fluids |

**Honest expectation:** solo, steps 1–4 below = **weeks**. Matching abeto's *finish*
is studio-level. The scroll-camera + post-FX + particle-morph layer is where we can
genuinely get a similar *feel*.

---

## OUR build order (abeto's recommended path, mapped to us)

1. **Skeleton** — Vite + Three.js. Placeholder boxes along a **camera spline**, driven
   by **GSAP ScrollTrigger**. Gets the "journey" feel early. *(In R3F: drei
   `<ScrollControls>` + a camera-on-curve.)*
2. **Assets** — model in **Blender → compressed glTF** (Draco/meshopt) + **KTX2**
   textures. Stand-in "ice" = geometry nodes OR a refraction/transmission shader on a
   noisy mesh.
3. **Particles** — GPGPU/FBO system reading positions from textures; sample points from
   several meshes, blend between them, colour by velocity.
4. **Transitions** — one post-processing pass: chromatic aberration + displacement +
   frost noise mask, driven by a single `progress` uniform.
5. **Text** — `troika-three-text` (SDF) + a glyph-shuffle shader for scramble.
6. **Polish** — sound (Howler), a lower-quality mode for phones, perf budget.

---

## THE DIYA — our first rung (= abeto steps 1–2)

Finishing the 3D Diwali diya teaches the **asset → compressed-glTF → web** pipeline
every later step depends on. It is not a detour; it's lesson #1.

**Status (Blender, via MCP):**
- Modeled in an isolated `Diya` collection (never touched the user's Jugnu/ISS work).
- Clean bowl = **2D profile + Screw modifier** lathe → Solidify → Subsurf (the right
  way to make a vessel; guarantees manifold geometry + normals).
- Pieces: `Diya_Bowl`, `Diya_Wick`, `Diya_Flame` (emissive), `Diya_FlameLight`
  (point), `Diya_Key` (area), `Diya_Cam`. Materials: matte terracotta clay, brass,
  charred wick, emissive flame.

**Lessons learned the hard way (so we don't repeat them):**
- A mysterious "grey sheet" inside the bowl was **NOT my model** — it was the user's
  existing **Jugnu/ISS objects sitting at the origin (0,0,0)**, overlapping the bowl.
  Fix = move the diya off-origin (+20 X); never edit the user's objects.
- A shared, cluttered scene caused real confusion (overlap + scattered parts). The
  right move = a **fresh .blend file** for the diya (user to open one; save Jugnu/ISS
  first).
- `use_auto_smooth` is gone in Blender 5.x (it's a modifier/geometry-nodes thing now).
- Emission node is addressed by `.type == 'EMISSION'`, not the name `"EMISSION"`.

**DONE so far:**
- Rebuilt the lamp cleanly at x=30 (off-origin), parented bowl+wick+flame+light to a
  `Diya_Root` empty. Assembled, well-lit (3-point + flame light), renders clean from
  all 360° angles.
- The "grey sheet" was finally proven = the user's **ISS trusses span x=24→38** (huge),
  overlapping the diya even off-origin. Fix = render-isolate (hide non-diya for render
  only, with a backup text block, then RESTORE). Never deleted/moved user objects.
- **EXPORTED: `Portfolio/public/models/diya.glb`** — Draco-compressed GLB, **105 KB**
  (bowl+wick+flame, modifiers applied, +Y up for three.js, no cameras/lights). Valid
  GLB (magic `glTF`). This is abeto's "compressed asset smaller than a web image" step.
  Export cmd: `bpy.ops.export_scene.gltf(export_format='GLB', use_selection=True,
  export_apply=True, export_draco_mesh_compression_enable=True, level=6, export_yup=True)`.

**Next on the diya:** build the **360° drag-to-rotate web viewer** (portfolio has R3F;
load diya.glb via `useGLTF` + `<OrbitControls>`) → then polish the model (pinched
spout, brass rim, better flame shader) → wire into a page.

---

## THE 16-WEEK ROADMAP (canonical plan)

From `~/Downloads/Learning roadmap real-time WebGL like igloo.inc.pdf` (Nov 14 2026).
16 weeks @ ~10h/wk, JS→shipping an igloo.inc-style scroll site. **Order matters:
Three.js → shaders → GPU sim → Houdini. Shaders get the most time (everything
depends on them).** 60% study / 40% build; every phase ends in a shippable demo
that's one piece of the final site (capstone = assembly, not new learning).

| Phase | Weeks | Study | **Demo you ship** |
|---|---|---|---|
| 1 · Three.js foundations | 1–3 | Three.js Journey ch.1–2 + GSAP | **Scroll camera journey** (CatmullRomCurve3 + Lenis + damping) — igloo's backbone |
| 2 · Shaders | 4–7 | Book of Shaders (shaping/noise/fbm) + TJ shaders / SimonDev | **Transition pass + text scramble** (RGB split + displacement + frost mask; SDF troika text) |
| 3 · Advanced rendering | 8–10 | Transmission refraction + volumetric raymarching (Maxime Heckel) | **Ice block in raymarched fog** (refractive, object frozen inside, lil-gui) |
| 4 · GPU sim + R3F | 11–13 | GPGPU (Codrops) + curl noise; port demos to R3F | **Particle morph** (65k pts, MeshSurfaceSampler, colour by speed, WebAudio) |
| 5 · Houdini + capstone | 14–16 | Houdini Apprentice + Foundations; grow ice crystal, fog VDB | **Procedural ice + fog VDB** → **capstone: all 5 demos in one scroll experience** |

**Resources:** Three.js Journey ($95, covers phases 1/2/part-4) + Book of Shaders
(free) + Maxime Heckel's blog (free, phases 3–4) + Codrops GPGPU (free) + Houdini
Apprentice (free, non-commercial, 30-day renewable). SimonDev GLSL ($65, optional
deeper shader pass). ~$160 total for paid.

**Practice rules (the anti-tutorial-trap):** copy ONE effect/week (record it, rebuild
without their code); TYPE don't paste (then change 3 things); keep a lab repo (one
folder/experiment, each deployable, post 10s clips); learn maths as it comes up
(dot, matrices, lerp/smoothstep); profile from day 1 (stats.js / r3f-perf, test on
phone); read source (DevTools + Spector.js).

**On-track checks:** W3 explain render loop + camera-on-curve w/ scroll · W7 write a
full-screen fragment effect from blank w/o tutorial · W10 explain transmission
refraction + raymarching in 2 sentences each · W13 build a GPGPU sim + port vanilla→R3F
· W16 capstone 60fps laptop / 30fps phone.

### WHERE WE ALREADY STAND (ahead of the start)
- ✅ JS/TS + Git (the assumed starting point).
- ✅ **Already did an asset pipeline the roadmap doesn't reach until phase 3–5**:
  Blender diya → Draco glTF (105KB) → **live R3F viewer at `/lab/diya`** (useGLTF +
  OrbitControls + local draco decoder + self-contained lights, NO cdn). So the
  Blender→web half of phase 5's export step is done.
- ⬜ NOT yet done (the roadmap's actual spine): **shaders** (phase 2) — the skill
  everything hinges on — and the **scroll-camera journey** (phase 1 demo). These are
  the real next rungs, in order.

**IMMEDIATE NEXT (per roadmap order):** Phase-1 demo = a **scroll-driven camera
journey** on the portfolio (drei ScrollControls or a CatmullRomCurve3 + Lenis),
past placeholder objects — the diya can be one of them. THEN phase 2 shaders.

---

_Sources: Igloo Inc Case Study — Awwwards (abeto); "Learning roadmap: real-time WebGL
like igloo.inc" (@Nu, Nov 14 2026). Ice-growth + VDB are the studio-scale parts._
