# "Read your DNA" — the redesign, and where it landed

The DNA tool at [`/dna`](../app/dna/page.tsx) is a free, 100%-on-device raw-DNA
reader (MyHeritage / 23andMe / AncestryDNA): upload a file, see your traits, a
plan, ancestry origins, and the science — nothing is uploaded or stored.

On **9 Dec 2026** a full redesign of the tool was exported from the Claude Design
canvas (17 views, each in light + dark, plus the generator that produced them).
The canvas source is staged under [`docs/dna-redesign/`](./dna-redesign/)
(`CANVAS-README.md` + the `generator/` Python templates).

## What the redesign changed

The live tool was *already* built from this design board — the components under
[`components/dna/`](../components/dna/) each say so in their header comments, and
the information architecture matches one-to-one:

- the two-level nav (**Your DNA analysis** · **How DNA works & sources**) with
  the sub-views At a glance / Your plan / Build type / Traits / You vs. average /
  Origins — and How DNA works / Inheritance / The helix / Sources — is
  [`components/dna/dna-tabs.tsx`](../components/dna/dna-tabs.tsx);
- the "A few things your DNA hints at" glance (provenance card, evidence-dot
  trait cards, chromosome map) is [`dna-hero.tsx`](../components/dna/dna-hero.tsx);
- the plan, radar ("you vs. average"), inheritance, helix and build-type views
  all already exist.

So the redesign was, for the most part, a re-export of the shipped design. Rather
than churn a working, matching tool, the port brought over the **one thing the
live tool was missing**: the redesign's richer **Sources** view.

## What was ported in

[`lib/dna-citations.ts`](../lib/dna-citations.ts) — **33 primary research
citations**, grouped by topic, every URL PubMed/DOI-verified (extracted verbatim
from the canvas's `generator/make_sources.py`, which notes they were checked
against PubMed in Dec 2026). These are the actual papers behind each trait the
reader reports — Enattah 2002 (lactase), Yang 2003 (ACTN3), Watson & Crick 1953,
and so on — **including the honest nulls** (meta-analyses that found no effect),
kept in so the tool never overstates.

They render as "**The research behind every card — and the skills to check it
yourself**" at the top of the Sources view
([`components/dna/dna-study.tsx`](../components/dna/dna-study.tsx)): a numbered
reference list, each entry with authors · journal · year, one honest line on what
the paper found, a source chip, and a link out. Every claim on the page is now
traceable to its source.

## Rebuilding the canvas artboards

See [`docs/dna-redesign/CANVAS-README.md`](./dna-redesign/CANVAS-README.md). The
`generator/*.py` scripts expand `tpl_*.html` templates into the light/dark
artboards. The palette and fonts are the site's own (bg `#f5f5f0`, amber accent
`#cf9a2c`, Fraunces / Inter / JetBrains Mono), so no theme change was needed.
