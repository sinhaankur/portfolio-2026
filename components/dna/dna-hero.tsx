"use client"

/**
 * DnaHero — the "at a glance" view shown the moment a genome is read.
 *
 * Follows the "Results · At a glance" design board: an honest eyebrow counting
 * how many of the curated markers were actually found, a Fraunces headline, a
 * provenance card (file · lines · markers found · uploaded = nothing), the
 * evidence key, a grid of highlight trait cards, and the chromosome scatter
 * ("where your markers sit"). Nothing here overstates — each card is a nudge,
 * not a verdict, and the two markers that aren't on the chip say so.
 */

import { useMemo } from "react"
import { motion } from "framer-motion"
import { ShieldCheck, ArrowUpRight } from "lucide-react"
import { TRAIT_MARKERS, normalizeGenotype, type TraitMarker } from "@/lib/dna-traits"
import type { DnaSummary } from "@/lib/dna-crypto"
import {
  EASE_HOUSE,
  EvidenceChip,
  EvidenceKey,
  tierFromEvidence,
  CardEyebrow,
} from "./dna-primitives"
import { DnaChromosomeScatter } from "./dna-chromosome-scatter"

const CATEGORY_LABEL: Record<string, string> = {
  diet: "Diet",
  fitness: "Fitness",
  skin: "Skin",
  wellness: "Wellness",
  physical: "Traits",
  health: "Health",
  pharma: "Pharma",
}

/** Pick the most interesting markers to surface: prefer "notable" outcomes
 *  (something stands out), then fill with well-covered ones, de-duping genes. */
function pickHighlights(data: DnaSummary, n = 6): { marker: TraitMarker; genotype: string }[] {
  const traits = data.traits ?? {}
  const present = TRAIT_MARKERS.flatMap((marker) => {
    const raw = traits[marker.id]
    if (!raw) return []
    const g = normalizeGenotype(raw)
    const outcome = marker.outcomes[g]
    return [{ marker, genotype: g, notable: outcome?.tone === "notable" }]
  })
  // Notables first, then the rest, keeping stable order within each bucket.
  const sorted = [...present].sort((a, b) => Number(b.notable) - Number(a.notable))
  const seenGene = new Set<string>()
  const out: { marker: TraitMarker; genotype: string }[] = []
  for (const p of sorted) {
    if (seenGene.has(p.marker.gene)) continue
    seenGene.add(p.marker.gene)
    out.push({ marker: p.marker, genotype: p.genotype })
    if (out.length >= n) break
  }
  return out
}

function geno(g: string) {
  return g.length === 2 ? `${g[0]}/${g[1]}` : g
}

export function DnaHero({
  data,
  onOpenTraits,
  onOpenMarker,
}: {
  data: DnaSummary
  /** Jump to the full traits view (the grid links here). */
  onOpenTraits?: () => void
  /** Open a specific marker's card (optional). */
  onOpenMarker?: (markerId: string) => void
}) {
  const found = data.meta.markersFound ?? Object.keys(data.traits ?? {}).length
  const total = TRAIT_MARKERS.length
  const highlights = useMemo(() => pickHighlights(data), [data])
  const provider = data.meta.provider ?? "Your file"

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: EASE_HOUSE }}
    >
      {/* Eyebrow + headline */}
      <div className="mb-3 flex items-center gap-3">
        <span aria-hidden className="block h-px w-10 bg-accent" />
        <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-accent">
          At a glance · {found} of {total} markers found
        </span>
      </div>
      <h1 className="font-display text-[2.4rem] font-light leading-[1.05] tracking-[-0.02em] md:text-5xl">
        A few things your DNA hints at.
      </h1>
      <p className="mt-3 max-w-2xl font-sans text-sm leading-relaxed text-foreground/70 md:text-[15px]">
        Each card is an association seen across large studies — a nudge in
        probability, not a verdict about you. Open any card for the evidence and
        its source.
      </p>

      {/* Provenance card + evidence key */}
      <div className="mt-6 grid gap-4 md:grid-cols-[1fr_auto] md:items-start">
        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="mb-3 flex items-center gap-2">
            <ShieldCheck className="h-3.5 w-3.5 text-accent/80" aria-hidden />
            <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-muted-foreground">
              Read on this device
            </span>
          </div>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
            {[
              ["Source", provider],
              ["Lines read", data.meta.totalSnps.toLocaleString()],
              ["Markers found", `${found} of ${total}`],
              ["Uploaded", "Nothing"],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="font-mono text-[9px] tracking-[0.14em] uppercase text-muted-foreground/70">{k}</dt>
                <dd className="mt-1 font-display text-lg font-light tabular-nums leading-none text-foreground">{v}</dd>
              </div>
            ))}
          </dl>
          {found < total && (
            <p className="mt-4 border-t border-border/60 pt-3 font-sans text-[12px] leading-relaxed text-muted-foreground">
              {total - found} marker{total - found === 1 ? "" : "s"} aren&apos;t on
              your chip. Their cards say so instead of guessing.
            </p>
          )}
        </div>
        <div className="flex md:flex-col md:items-end md:gap-3">
          <EvidenceKey className="md:justify-end" />
        </div>
      </div>

      {/* Highlights grid */}
      <div className="mt-10 mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span aria-hidden className="block h-px w-10 bg-accent" />
          <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-accent">
            {highlights.length} highlights
          </span>
        </div>
        {onOpenTraits && (
          <button
            type="button"
            onClick={onOpenTraits}
            data-cursor-hover
            className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-widest uppercase text-muted-foreground hover:text-accent transition-colors"
          >
            See all traits <ArrowUpRight className="h-3 w-3" aria-hidden />
          </button>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {highlights.map(({ marker, genotype }, i) => {
          const outcome = marker.outcomes[genotype]
          const tier = tierFromEvidence(marker.evidence, true)
          const cat = CATEGORY_LABEL[marker.category] ?? marker.category
          return (
            <motion.button
              key={marker.id}
              type="button"
              onClick={() => onOpenMarker?.(marker.id)}
              data-cursor-hover
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4, delay: Math.min(i * 0.04, 0.3), ease: EASE_HOUSE }}
              className="group flex flex-col rounded-2xl border border-border bg-card p-5 text-left transition-colors hover:border-accent/40"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <CardEyebrow>{cat} · {marker.title.split(" ")[0]}</CardEyebrow>
                <EvidenceChip tier={tier} />
              </div>
              <h3 className="font-display text-[1.05rem] font-light leading-snug text-foreground">
                {outcome?.label ?? "No clear call"}
              </h3>
              <p className="mt-1.5 flex-1 font-sans text-[12.5px] leading-relaxed text-foreground/70">
                {outcome?.detail ?? marker.about}
              </p>
              <div className="mt-3 flex items-center justify-between gap-2 border-t border-border/60 pt-3">
                <span className="font-mono text-[10px] tracking-wide text-muted-foreground">
                  {marker.gene.split(" ")[0]} · {marker.rsid} · {geno(genotype)}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[9px] tracking-[0.14em] uppercase text-accent/80 opacity-0 transition-opacity group-hover:opacity-100">
                  Details <ArrowUpRight className="h-3 w-3" aria-hidden />
                </span>
              </div>
            </motion.button>
          )
        })}
      </div>

      {/* Chromosome scatter — where the markers sit, from the user's own file. */}
      <div className="mt-12">
        <DnaChromosomeScatter data={data} onOpenMarker={onOpenMarker} />
      </div>

      <p className="mt-8 text-center font-mono text-[10px] tracking-[0.16em] uppercase text-muted-foreground/70">
        Read on this device · association, not destiny — this is not a medical diagnosis
      </p>
    </motion.section>
  )
}
