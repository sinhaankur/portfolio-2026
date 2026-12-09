"use client"

/**
 * DnaTraits — the curated trait panel, rebuilt to the "Traits" design board.
 *
 * Reads the `traits` map (marker id -> genotype), looks each up in
 * TRAIT_MARKERS, and renders an honest card per marker: a category eyebrow, an
 * evidence tier, the genotype ladder (every possible genotype with "You"
 * marked), what it can and can't tell you, the research behind it (linked), and
 * standing source chips. Markers not on the chip are shown as "No data" rather
 * than guessed.
 *
 * Category tabs + search keep the panel navigable. The "health" group carries
 * its own stronger disclaimer. Everything is built on the shared DNA primitives
 * so it matches the rest of the redesign and themes everywhere.
 */

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { AlertCircle, Search, Baby, Database } from "lucide-react"
import { DnaDeepDive } from "./dna-deep-dive"
import { DnaEvidencePanel } from "./dna-evidence"
import {
  EASE_HOUSE,
  EvidenceChip,
  EvidenceKey,
  tierFromEvidence,
  GenotypeDial,
  laddersFromOutcomes,
  ResearchFound,
  SourceChips,
  CardEyebrow,
  HonestyLine,
  type Citation,
} from "./dna-primitives"
import {
  TRAIT_MARKERS,
  normalizeGenotype,
  type TraitCategory,
  type TraitMarker,
  type TraitOutcome,
} from "@/lib/dna-traits"

type Resolved = {
  marker: TraitMarker
  genotype: string | null
  outcome: TraitOutcome | null
}

const CATEGORY_LABELS: Record<TraitCategory, string> = {
  diet: "Diet",
  fitness: "Fitness",
  skin: "Skin",
  wellness: "Wellness",
  physical: "Traits",
  health: "Health",
  pharma: "Pharma",
}
const CATEGORY_ORDER: TraitCategory[] = [
  "diet", "fitness", "skin", "wellness", "physical", "pharma", "health",
]

/** Resolve EVERY marker — present ones carry a genotype, absent ones are kept so
 *  the panel can honestly show "not on your chip" instead of hiding them. */
function resolve(traits: Record<string, string>): Resolved[] {
  return TRAIT_MARKERS.map((marker) => {
    const raw = traits[marker.id]
    if (!raw) return { marker, genotype: null, outcome: null }
    const norm = normalizeGenotype(raw)
    return { marker, genotype: norm, outcome: marker.outcomes[norm] ?? null }
  })
}

/** Build the citation list for a card from the single curated paper we hold.
 *  (The design shows multiple; we render the one real one we have — honest,
 *  never padded with invented studies.) */
function citationsFor(marker: TraitMarker): Citation[] {
  if (!marker.paper) return []
  return [{ cite: marker.paper.cite, pmid: marker.paper.pmid }]
}

function TraitCard({ r, open }: { r: Resolved; open: boolean }) {
  const { marker, genotype, outcome } = r
  const hasData = genotype !== null
  const tier = tierFromEvidence(marker.evidence, hasData)
  const cat = CATEGORY_LABELS[marker.category] ?? marker.category
  const rungs = hasData ? laddersFromOutcomes(marker.outcomes, genotype!) : []
  const citations = citationsFor(marker)

  return (
    <details
      id={`trait-${marker.id}`}
      open={open}
      className="group scroll-mt-32 rounded-2xl border border-border bg-card transition-colors open:bg-secondary/10"
    >
      <summary
        className="
          flex cursor-pointer list-none items-start gap-4 rounded-2xl px-5 py-4
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent
          focus-visible:ring-offset-2 focus-visible:ring-offset-background
        "
        data-cursor-hover
      >
        <div className="min-w-0 flex-1">
          <CardEyebrow>{cat} · {marker.title}</CardEyebrow>
          <p className="mt-1 font-display text-[1.05rem] font-light leading-snug text-foreground">
            {outcome?.label ?? (hasData ? "No clear call" : "We couldn't read this one")}
          </p>
          <p className="mt-0.5 font-mono text-[10px] tracking-wide text-muted-foreground">
            {marker.gene.split(" ")[0]} · {marker.rsid}{hasData ? ` · ${genotype!.length === 2 ? `${genotype![0]}/${genotype![1]}` : genotype}` : " · —"}
          </p>
        </div>
        <EvidenceChip tier={tier} className="mt-0.5" />
      </summary>

      <div className="space-y-4 border-t border-border/60 px-5 pb-5 pt-4">
        {!hasData ? (
          <p className="font-sans text-sm leading-relaxed text-foreground/75">
            <span className="text-foreground/90">{marker.rsid} isn&apos;t on your chip</span>, so there&apos;s nothing to
            report here. Better to say nothing than to guess from its neighbours.
          </p>
        ) : (
          <>
            <p className="font-sans text-sm leading-relaxed text-foreground/80">
              {outcome?.detail ?? "Your genotype here isn't one of the well-characterised forms, so no interpretation is shown."}
            </p>

            {/* Genotype ladder — every possible genotype, yours marked. */}
            {rungs.length > 0 && <GenotypeDial rungs={rungs} />}

            {/* What it can / can't tell you */}
            {(outcome?.feels || outcome?.tip) && (
              <div className="grid gap-3 sm:grid-cols-2">
                {outcome?.feels && (
                  <div className="rounded-xl bg-secondary/30 px-4 py-3">
                    <p className="mb-1 font-mono text-[9px] tracking-[0.16em] uppercase text-accent">What it can suggest</p>
                    <p className="font-sans text-[13px] leading-relaxed text-foreground/80">{outcome.feels}</p>
                  </div>
                )}
                {outcome?.tip && (
                  <div className="rounded-xl border border-accent/25 px-4 py-3">
                    <p className="mb-1 font-mono text-[9px] tracking-[0.16em] uppercase text-accent">What helps</p>
                    <p className="font-sans text-[13px] leading-relaxed text-foreground/80">{outcome.tip}</p>
                  </div>
                )}
              </div>
            )}

            {/* What the research found */}
            <ResearchFound citations={citations} />

            {/* Inheritance note */}
            {marker.inherit && (
              <div className="flex gap-2.5">
                <Baby className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden />
                <p className="font-sans text-xs leading-relaxed text-muted-foreground">
                  <span className="text-foreground/70">Passing it on — </span>{marker.inherit}
                </p>
              </div>
            )}

            {/* Cited genetics deep-dive + how lifestyle modulates it */}
            <DnaDeepDive rsid={marker.rsid} />
            <DnaEvidencePanel markerId={marker.id} />
          </>
        )}

        {/* Standing provenance + honesty line */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3">
          <SourceChips rsid={marker.rsid} />
          <HonestyLine>Association, not verdict</HonestyLine>
        </div>
      </div>
    </details>
  )
}

export function DnaTraits({
  traits,
  openMarkerId,
}: {
  traits: Record<string, string>
  /** When set, that card starts expanded + scrolls into view (deep-link). */
  openMarkerId?: string | null
}) {
  const resolved = useMemo(() => resolve(traits), [traits])
  const [active, setActive] = useState<TraitCategory | "all">("all")
  const [query, setQuery] = useState("")
  const scrolledFor = useRef<string | null>(null)

  // Deep-link: scroll an opened marker into view once.
  useEffect(() => {
    if (!openMarkerId || scrolledFor.current === openMarkerId) return
    scrolledFor.current = openMarkerId
    const el = document.getElementById(`trait-${openMarkerId}`)
    if (el) setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "center" }), 120)
  }, [openMarkerId])

  const present = CATEGORY_ORDER.filter((c) => resolved.some((r) => r.marker.category === c))

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return resolved.filter((r) => {
      if (active !== "all" && r.marker.category !== active) return false
      if (!q) return true
      return (
        r.marker.title.toLowerCase().includes(q) ||
        r.marker.gene.toLowerCase().includes(q) ||
        (r.outcome?.label.toLowerCase().includes(q) ?? false)
      )
    })
  }, [resolved, active, query])

  if (!resolved.length) return null

  const groups = present
    .map((c) => ({ cat: c, items: filtered.filter((r) => r.marker.category === c) }))
    .filter((g) => g.items.length)

  const foundCount = resolved.filter((r) => r.genotype !== null).length

  return (
    <section>
      <div className="mb-3 flex items-center gap-3">
        <span aria-hidden className="block h-px w-10 bg-accent" />
        <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-accent">
          Traits · {foundCount} read
        </span>
      </div>
      <h2 className="font-display text-3xl font-light leading-[1.05] tracking-[-0.01em] md:text-[2.6rem]">
        What your DNA can — and can&apos;t — say.
      </h2>
      <p className="mt-3 max-w-2xl font-sans text-sm leading-relaxed text-foreground/70 md:text-[15px]">
        Each marker is read from your actual genotype and shown with every
        possible outcome, the strength of the evidence, and a link to the research
        it came from. Where a marker isn&apos;t on your chip, the card says so.
      </p>

      <EvidenceKey className="mt-5" />

      {/* Honest framing */}
      <div className="mt-5 rounded-2xl border border-accent/25 bg-accent/[0.04] p-4 md:p-5">
        <div className="flex gap-3">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
          <div className="space-y-2 font-sans text-[13px] leading-relaxed text-foreground/75">
            <p>
              <strong>These are possibilities, not verdicts.</strong> A genotyping
              array reads a predisposition — a nudge in probability, not a
              certainty. Genes are one input; diet, sleep, stress, and daily habits
              often matter more, and can amplify or completely offset what a variant
              nudges toward.
            </p>
            <p>
              Some traits are far more knowable than others, and a consumer chip
              <strong> cannot</strong> resolve the rare mutations behind serious
              disease. Treat anything health-related as a gentle signal to discuss
              with a clinician — never a diagnosis.
            </p>
          </div>
        </div>
      </div>

      <Link
        href="/dna/databases"
        data-cursor-hover
        className="mt-4 inline-flex items-center gap-2 font-mono text-[10px] tracking-widest uppercase text-muted-foreground hover:text-accent transition-colors"
      >
        <Database className="h-3.5 w-3.5" aria-hidden />
        The data behind this — sources &amp; databases
      </Link>

      {/* Controls */}
      <div className="mt-6 mb-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-1.5">
          {(["all", ...present] as const).map((c) => {
            const label = c === "all" ? "All traits" : CATEGORY_LABELS[c]
            const on = active === c
            return (
              <button
                key={c}
                type="button"
                onClick={() => setActive(c)}
                data-cursor-hover
                className={`min-h-9 rounded-full border px-3.5 py-1.5 font-mono text-[10px] tracking-[0.12em] uppercase transition-colors ${
                  on ? "border-accent bg-accent/10 text-accent" : "border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {label}
              </button>
            )
          })}
        </div>
        <div className="relative sm:ml-auto sm:w-56">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search traits…"
            aria-label="Search traits"
            className="w-full rounded-full border border-border bg-background py-2 pl-9 pr-4 font-sans text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          />
        </div>
      </div>

      {groups.length === 0 ? (
        <p className="py-8 text-center font-sans text-sm text-muted-foreground">No traits match “{query}”.</p>
      ) : (
        <div className="space-y-10">
          {groups.map(({ cat, items }) => (
            <div key={cat}>
              <h3 className="mb-3 font-mono text-[10px] tracking-[0.18em] uppercase text-accent">
                {CATEGORY_LABELS[cat]}
              </h3>

              {cat === "health" && (
                <div className="mb-3 flex gap-3 rounded-2xl border border-[#f06c8d]/40 bg-[#f06c8d]/5 p-4">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#f06c8d]" aria-hidden />
                  <p className="font-sans text-[13px] leading-relaxed text-foreground/80">
                    <strong>Read this first.</strong> These are <em>tendencies</em>, not
                    risk scores or diagnoses. A consumer genotyping chip <strong>cannot</strong>{" "}
                    reliably assess cancer or serious heart disease — a reassuring result here is{" "}
                    <em>not</em> a clean bill of health. Anything worth acting on must be
                    confirmed by a clinician on a validated test.
                  </p>
                </div>
              )}

              <div className="space-y-2.5">
                {items.map((r, i) => (
                  <motion.div
                    key={r.marker.id}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.35, delay: Math.min(i * 0.025, 0.25), ease: EASE_HOUSE }}
                  >
                    <TraitCard r={r} open={r.marker.id === openMarkerId} />
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
