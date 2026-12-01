/**
 * capture-broll.mjs — turn a LIVE sinhaankur.com engine into clean YouTube b-roll.
 *
 * Loads an engine page headless (system Chrome, WebGPU on), runs a smooth timed
 * camera/interaction path, captures frames at high resolution, and assembles them
 * to an mp4 with ffmpeg. This is the channel's unfair advantage: nobody else can
 * film a REAL real-data solar system, a measured 3D temple, π that never closes,
 * or a living AI's memory graph — because nobody else has the running engines.
 *
 * It records whatever the page draws on screen (canvas included) by screenshotting
 * each frame, so it works for any of the engines without engine-specific hooks.
 * For a cinematic move, pass a scene with a `drive(page, t)` that nudges the view
 * each frame (drag, key, scroll, hash) — or rely on the engine's own idle motion.
 *
 * Usage:
 *   # serve the site first (either the dev server or the static build):
 *   (cd out && python3 -m http.server 8899 &)      # or: pnpm dev (port 3000)
 *   node scripts/capture-broll.mjs solar            # a named preset below
 *   node scripts/capture-broll.mjs solar --base http://localhost:3000 --secs 20 --fps 30
 *   node scripts/capture-broll.mjs --url /lab/fourier/ --secs 15   # any route
 *
 * Output: .build-artifacts/broll/<name>.mp4  (+ the raw frames alongside)
 */
import { mkdirSync, rmSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";

// ── args ──────────────────────────────────────────────────────────────────────
const argv = process.argv.slice(2);
const flag = (k, d) => { const i = argv.indexOf("--" + k); return i >= 0 ? argv[i + 1] : d; };
const preset = argv[0] && !argv[0].startsWith("--") ? argv[0] : null;
const base = (flag("base", "http://localhost:8899")).replace(/\/$/, "");
const SECS = Number(flag("secs", 18));
const FPS = Number(flag("fps", 30));
const W = Number(flag("w", 1920));
const H = Number(flag("h", 1080));
const SCALE = Number(flag("scale", 1)); // 2 = retina (heavier, sharper)

// ── presets: a path per engine. `settle` = ms before recording; `drive` nudges
// the view each frame (0..1 progress). Keep moves slow and eased — calm is the
// house style and reads better on video than frantic motion. ───────────────────
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2); // in-out cubic
const PRESETS = {
  solar: {
    url: "/solar/",
    settle: 4000,
    // slow orbital drift + a gentle zoom via scroll; the page already animates
    drive: async (page, t) => { await page.mouse.wheel(0, Math.sin(t * Math.PI) * -6); },
    caption: "The solar system, from real data",
  },
  mars: {
    url: "/solar/#w=mars",
    settle: 4500,
    drive: async (page, t) => { await page.mouse.wheel(0, Math.sin(t * Math.PI) * -5); },
    caption: "Mars, true size and tilt",
  },
  kailasa: {
    url: "/bharat/temples-3d.html#ellora",
    settle: 5000,
    // reveal stage 2 (the carved temple) a few seconds in, then let it turn
    drive: async (page, t, { once }) => {
      if (t > 0.25) await once("stage2", async () => { const b = (await page.$$("#stages button"))[1]; if (b) await b.click(); });
    },
    caption: "Kailasa — carved top-down from one rock",
  },
  pi: { url: "/lab/pi/", settle: 3500, caption: "Why pi never ends" },
  fourier: { url: "/lab/fourier/", settle: 3500, caption: "Any wave = spinning circles" },
  euler: { url: "/lab/euler/", settle: 3500, caption: "e^(iπ)+1=0, made visible" },
  waves: { url: "/waves/", settle: 5000, caption: "A real-time ocean from real physics" },
  celestial: { url: "/lab/celestial/", settle: 7000, caption: "The live solar system" },
  verabrain: {
    // the memory graph viewer we built (if present locally); falls back to --url
    url: "file://" + process.env.HOME + "/.cognitive-twin/twins/default/viz/memory-graph.html",
    settle: 6000, caption: "An AI's memory, mapped", absoluteUrl: true,
  },
};

const scene = preset ? PRESETS[preset] : null;
if (preset && !scene) {
  console.error(`Unknown preset "${preset}". Presets: ${Object.keys(PRESETS).join(", ")}`);
  process.exit(1);
}
const routeOrUrl = flag("url", scene ? scene.url : null);
if (!routeOrUrl) {
  console.error("Give a preset (e.g. `solar`) or --url </route/>. Presets: " + Object.keys(PRESETS).join(", "));
  process.exit(1);
}
const name = preset || routeOrUrl.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "broll";
const target = scene?.absoluteUrl ? scene.url : base + routeOrUrl;

// ── setup ───────────────────────────────────────────────────────────────────
const OUT = ".build-artifacts/broll";
const FRAMES = `${OUT}/${name}-frames`;
if (existsSync(FRAMES)) rmSync(FRAMES, { recursive: true });
mkdirSync(FRAMES, { recursive: true });

const { chromium } = await import("playwright").catch(() =>
  import("/opt/homebrew/lib/node_modules/playwright/index.mjs"));

const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-webgpu", "--ignore-gpu-blocklist", "--use-angle=metal", "--hide-scrollbars"],
});
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: SCALE });

const errs = [];
page.on("pageerror", (e) => errs.push(String(e).slice(0, 120)));

console.log(`▶ capturing "${name}"  ${W}×${H}@${FPS}  ${SECS}s  →  ${target}`);
await page.goto(target, { waitUntil: "load", timeout: 60000 });
await page.waitForTimeout(scene?.settle ?? 4000);

// run the path + grab frames
const total = Math.round(SECS * FPS);
const onceDone = new Set();
const once = async (key, fn) => { if (onceDone.has(key)) return; onceDone.add(key); await fn(); };
const frameMs = 1000 / FPS;
const pad = (n) => String(n).padStart(5, "0");

for (let i = 0; i < total; i++) {
  const t = total > 1 ? i / (total - 1) : 0;
  if (scene?.drive) { try { await scene.drive(page, ease(t), { once }); } catch { /* keep rolling */ } }
  await page.screenshot({ path: `${FRAMES}/f${pad(i)}.png` });
  // pace loosely toward real-time so engine animation advances between frames
  await page.waitForTimeout(Math.max(0, frameMs - 8));
}
await browser.close();
if (errs.length) console.log(`  (page had ${errs.length} console/page error(s); first: ${errs[0]})`);

// ── assemble mp4 (H.264, yuv420p so it plays everywhere incl. YouTube) ─────────
const mp4 = `${OUT}/${name}.mp4`;
console.log(`▶ encoding → ${mp4}`);
const ff = spawnSync("ffmpeg", [
  "-y", "-framerate", String(FPS),
  "-i", `${FRAMES}/f%05d.png`,
  "-c:v", "libx264", "-pix_fmt", "yuv420p",
  "-crf", "17", "-preset", "slow",
  "-movflags", "+faststart",
  mp4,
], { stdio: ["ignore", "ignore", "inherit"] });

if (ff.status === 0) {
  console.log(`\n✓ ${mp4}`);
  if (scene?.caption) console.log(`  caption idea: "${scene.caption}"`);
  console.log(`  raw frames kept in ${FRAMES}/ (delete when done)`);
} else {
  console.error("ffmpeg failed — frames are in " + FRAMES);
  process.exit(1);
}
