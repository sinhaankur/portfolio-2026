# YouTube playbook — "how it's really built"

A faceless-but-crafted science/tech channel carried by the **real, running
engines on sinhaankur.com**. The whole edge: nobody else can film a real-data
solar system, a measured 3D temple, π that never closes, or a living AI's memory
graph — because nobody else has the engines. Stock-footage channels can't touch it.

> ⚠️ **Money, first — read this.** Ankur is in Canada on a **closed (employer-specific)
> work permit**. Monetized YouTube (AdSense/YPP) is **active income = work**, and
> likely counts as *unauthorized work* on a closed permit. **Do not enable
> monetization** until a licensed immigration lawyer / RCIC confirms it, or status
> changes (PR / open permit). This playbook is therefore **"build the audience now,
> monetize later"**: create, grow, get algorithm-ready, and flip earnings on the day
> it's cleared. Building/uploading is almost certainly fine; *earning* is the gated part.

---

## 1. The one fix that unlocks growth: FOCUS

The existing channel (@sinhaankur, ~265 subs, ~635 videos) is scattered across
travel, gaming, family, music and craft. That's *why* it hasn't grown — YouTube's
algorithm can't decide who to recommend it to. The channel's own data already
points the way: the craft/nature videos ("Waves and true music," 273; "Ritam";
the spatial-video experiment) are the ones that lead somewhere, and a Short already
hit 1.1K.

**Do:** commit the channel's *identity and new uploads* to one lane —
**"how it's really built" (original 3D/WebGL/science/craft)**. Keep the old
travel/gaming/family videos up (don't erase your life), but file them into
playlists so a new visitor sees a clear story.

**Playlists to make now (free algorithm fuel):**
`Things I Built` · `Waves & Nature` · `Travel` · `Music & Live` · `Gaming`.

**Channel trailer + banner + about:** replace "Random stuff I post" with a real
line, e.g. *"I build real things with code and 3D — then show you how they work."*

---

## 2. The first 10 videos (each = an asset you already have)

| # | Title (thumbnail-ready) | Asset / capture preset | Why it works |
|---|---|---|---|
| 1 | I rebuilt the solar system from NASA's real data | `/solar` → `solar` | Every planet true size/tilt/place today |
| 2 | What the sky looked like the night you were born | `/sky`, `/universe-engine/math` | Personal + real J2000 stars |
| 3 | They carved this temple from ONE rock — top down | `/bharat/temples-3d.html` → `kailasa` | The 30 m excavation; evergreen |
| 4 | I gave an AI a brain that runs on my laptop | Vera + memory graph → `verabrain` | The glowing graph IS the thumbnail |
| 5 | Why π never ends — shown, not told | `/lab/pi` → `pi` | Hypnotic never-closing curve |
| 6 | e^(iπ)+1=0, finally made obvious | `/lab/euler` → `euler` | Math's most beautiful equation |
| 7 | Any wave = spinning circles (Fourier) | `/lab/fourier` → `fourier` | Proven viral format |
| 8 | I made a Mars mech game you play in a browser | Mars HAWC | Real Martian surface |
| 9 | How a language model actually works | `/llm` | Rides the AI wave, with real depth |
| 10 | The real math behind ocean waves | `/waves`, `/waves/math` → `waves` | 8K ocean, real physics |

All evergreen (earn for years once monetized), high-retention, and the hard part
is already built.

---

## 3. The production pipeline

### a) Capture the engine (the unique asset) — `scripts/capture-broll.mjs`
Turns a live engine page into a clean mp4, automatically.
```bash
# serve the site first:
(cd out && python3 -m http.server 8899 &)      # or: pnpm dev  (then --base http://localhost:3000)
# then capture a preset:
node scripts/capture-broll.mjs solar --secs 20
node scripts/capture-broll.mjs kailasa --secs 18
node scripts/capture-broll.mjs fourier --secs 15
# or any route:
node scripts/capture-broll.mjs --url /lab/euler/ --secs 12
```
Output: `.build-artifacts/broll/<name>.mp4` (1080p by default; `--scale 2` for
retina, `--w/--h/--fps/--secs` to taste). Presets: `solar, mars, kailasa, pi,
fourier, euler, waves, celestial, verabrain`. Add new ones in the `PRESETS` map.
> Tuning note: full-page engines (Kailasa) capture the whole layout incl. the text
> panel; for model-only b-roll, point `--url` at a canvas-filling view or add a
> preset that hides the UI chrome first.

### b) Script (the words) — template
Keep videos **3–8 min** long-form, **20–40 s** for Shorts. Structure:
```
HOOK (0–8s):   the single most surprising claim, stated flat. Show the payoff
               visual immediately. "This temple was carved from one rock — from
               the top down. Here's the proof."
CONTEXT (8–30s): why it matters / the question the video answers. Keep it tight;
               retention is decided in the first 30 seconds.
BODY (the middle): 3–5 beats, each: a claim → the engine footage that proves it →
               one number. Cut on motion. Never let a shot sit still > 4s.
TURN:          the "wait, really?" moment — the most counterintuitive fact.
PAYOFF/CTA:    land the idea; "subscribe for more real builds." (No "smash like.")
```
Draft with AI, then **rewrite in your own voice** — the 2025 inauthentic-content
policy demonetizes templated TTS-slop; original commentary + real editing keep you
safe. Faceless is fine; zero-judgment is not.

### c) Voiceover (the narration)
Two good options, both of which you already have access to:
- **Your own Kokoro voice stack** (the `af_heart` pipeline from Vera / `lib/kokoro-voice.ts`)
  — on-device, free, consistent, already wired up. Generate narration WAV from the
  script, no subscription.
- **ElevenLabs** (or similar) if you want a more produced broadcast timbre.
Either way: write for the ear (short sentences), and cut the footage to the VO,
not the other way round.

### d) Thumbnail + title (90% of whether anyone clicks)
- **Thumbnail = one frame from the engine + 2–4 huge words.** You already have a
  house design system — reuse the tokens (Fraunces display, the dark palette,
  `--ease-house`). One idea per thumbnail. High contrast. Readable at phone size.
- **Title formulas that work for this niche:**
  - "I rebuilt X from real data"
  - "Why X never [ends / closes / stops]"
  - "They did X — here's how" / "X, finally made obvious"
  - Curiosity + a concrete payoff, never clickbait you don't deliver.
- Make **3 thumbnail/title pairs** per video; pick the boldest.

### e) Shorts = the discovery engine
A small channel grows through Shorts now (your 1.1K Short proves it). Take the
single most arresting 15–25 s moment from each long video — solar system forming,
π never closing, the memory graph igniting — vertical crop, punchy caption,
end on a loop. Shorts feed subscribers to the long videos.

---

## 4. Channel setup / growth checklist (no monetization yet)

- [ ] **Pick the lane** and say it in the channel description + trailer.
- [ ] **Playlists** for the 635 existing videos (5 buckets above).
- [ ] **Banner + avatar + handle** consistent with the craft identity.
- [ ] **Upload defaults:** end screens, a consistent intro (≤3s), captions on.
- [ ] **SEO per video:** title (the hook), description (first 2 lines matter;
      link the live project on sinhaankur.com), 5–8 tags, a custom thumbnail.
- [ ] **Cadence:** 1 solid long-form / week beats 5 rushed ones. Batch-capture
      b-roll with the script above to make this sustainable.
- [ ] **Cross-link:** each video description → the live thing on your site; each
      site project → its video. The channel and the portfolio feed each other.
- [ ] **Monetization (DO LATER, when cleared):** YPP needs 1,000 subs +
      4,000 public watch-hours/12mo (or 1,000 subs + 10M Shorts views/90 days),
      2-step verification, AdSense, no strikes. **Confirm work-permit eligibility
      with an RCIC/lawyer before enabling.**

---

## 5. Honest expectations

- **Ad money is small + slow.** Science/tech RPM is ~$4–$12 per 1,000 long-form
  views; Shorts far less. 1M long-form views in this niche ≈ a few thousand dollars.
  The channel's real value is **audience + credibility** that feeds your work,
  opportunities, and (later, legally) products — not the ad cheque.
- **Consistency + focus beat volume.** 20 great focused videos will outgrow the
  current 635 scattered ones.
- **Your moat is the engines.** Lean into the thing only you can film.
