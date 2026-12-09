# Read your DNA — design files

A free, private, browser-only tool for reading a raw DNA file (MyHeritage, 23andMe, AncestryDNA). This folder holds the whole design as it stood on the Claude Design canvas on 9 December 2026: 17 views, each in light and dark, plus the scripts that generated them.

## What's inside

| Folder | What it is |
|---|---|
| `project/` | The canvas itself: `canvas.json` (the layout) and 34 artboards (`.dc.html`), copied exactly from the canvas. |
| `assets/` | The images the artboards load: the atom-by-atom helix, the scrolling helix strip and its amber "reading" copy, and the dot globe, each in light and dark. |
| `generator/` | Python templates and build scripts that produced every artboard, so the design can be rebuilt or changed in one place. |

## The views

| Light | Dark | View |
|---|---|---|
| Main | LandingDark | Landing and upload |
| States | StatesDark | Reading, drag-over and error states |
| Glance | GlanceDark | Results · At a glance |
| Plan | PlanDark | Your plan |
| Build | BuildDark | Build type |
| Radar | RadarDark | You vs. average (interactive) |
| Stress | StressDark | Traits · Stress vs skin |
| Modules | ModulesDark | Trait card and Origins globe |
| Breakdown | BreakdownDark | Your DNA, broken down |
| Engine | EngineDark | How the engine works |
| Helix | HelixDark | How DNA works · The helix |
| Inherit | InheritDark | Inheritance (interactive Punnett square) |
| Extract | ExtractDark | From spit to file: understand, extract, use (interactive) |
| Sources | SourcesDark | Sources and study material (33 citations) |
| PhoneLanding / PhoneResults / PhoneSheet | …Dark | Phone width |

## Opening the files

The `.dc.html` artboards are written in the Claude Design format. They render inside the Claude Design canvas, not on their own in a browser. For images or a PDF of any artboard, use **Share › Export** on the canvas.

Images are referenced by their canvas upload address (`/_blob/…`). The matching files in `assets/`:

| Upload address | File |
|---|---|
| `/_blob/9ef09688019e729501a61c32e8a78ba6` | helix-light.svg |
| `/_blob/bff8e7ef358a044486ef862e4b3429fc` | helix-dark.svg |
| `/_blob/4b97ef7c16127261e6db6f3f3da6d571` | strip-light.svg |
| `/_blob/9fd2e989f34e31dc870b6c991d05c86f` | strip-dark.svg |
| `/_blob/8e96e1f29a4ba5c659b8e5c5c6096ade` | strip-amber-light.svg |
| `/_blob/52dd4884d4684969c09dac8b47684aea` | strip-amber-dark.svg |
| `/_blob/5eb8330a6ab917a85d0736e0edefda1a` | globe-light.svg |
| `/_blob/fa7945ad6433633872cb7466a80e3d4c` | globe-dark.svg |

## Rebuilding

Run everything from inside `generator/`. Each `make_*.py` writes a `tpl_*.html` template; `build.py` expands a template into its light and dark artboards in `../project/`:

```
cd generator
python3 make_extract.py
python3 build.py tpl_extract.html Extract "Read your DNA · From spit to file" 1440 5140
```

Arguments are: template, artboard name, page title, width, height. Frame sizes for every artboard are in `project/canvas.json`. `helix.py`, `helix_strip.py` and `helix_strip_amber.py` redraw the helix images into `../assets/`; `globe.mjs` redraws the globe (needs Node with `d3-geo` and `world-atlas`).

## Design system

- Background #f5f5f0 / #0a0a0a, ink #0a0a0a / #f5f5f0, amber accent #cf9a2c (light) / #e9b545 (dark); amber link text #7f5a10 in light mode for 4.5:1 contrast.
- Fraunces (display, light weight), Inter (body), JetBrains Mono (eyebrows), loaded from Google Fonts.
- Motion: 0.6 s rise on cubic-bezier(0.16, 1, 0.3, 1); everything stops under prefers-reduced-motion.

## Good to know

- Genotypes, file details and marker counts in the results are illustrative sample data. The rsIDs, genes, positions and papers are real.
- The engine steps are the design's model of the pipeline. Check the labels against the real code before shipping.
- Every claim links to its source; the full list is on the Sources view.
