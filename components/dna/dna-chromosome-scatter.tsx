"use client"

/**
 * DnaChromosomeScatter — "Where your markers sit".
 *
 * Lays the 22 autosomes + X out as lanes and places each curated marker as a dot
 * at its real base-position (read straight from the user's own file via
 * data.markerLoci). Hover or keyboard-focus a dot to read its rsID, gene,
 * chromosome, position, and your genotype. Markers that aren't on the chip are
 * listed as "not read" rather than guessed.
 *
 * Positions are scaled against real GRCh38 chromosome lengths so a dot's place
 * along its lane is truthful. Pure SVG + house tokens; themes everywhere.
 */

import { useMemo, useState } from "react"
import { ArrowUpRight } from "lucide-react"
import { TRAIT_MARKERS } from "@/lib/dna-traits"
import type { DnaSummary } from "@/lib/dna-crypto"

// GRCh38 chromosome lengths (bp). Real reference data — used only to scale a
// dot's horizontal position within its lane.
const CHR_LEN: Record<string, number> = {
  "1": 248956422, "2": 242193529, "3": 198295559, "4": 190214555,
  "5": 181538259, "6": 170805979, "7": 159345973, "8": 145138636,
  "9": 138394717, "10": 133797422, "11": 135086622, "12": 133275309,
  "13": 114364328, "14": 107043718, "15": 101991189, "16": 90338345,
  "17": 83257441, "18": 80373285, "19": 58617616, "20": 64444167,
  "21": 46709983, "22": 50818468, "X": 156040895,
}
const LANES = Object.keys(CHR_LEN)

type Dot = {
  markerId: string
  rsid: string
  gene: string
  title: string
  chr: string
  pos: number
  genotype: string
  frac: number // 0..1 along the lane
}

function geno(g: string) {
  return g.length === 2 ? `${g[0]}/${g[1]}` : g
}

export function DnaChromosomeScatter({
  data,
  onOpenMarker,
}: {
  data: DnaSummary
  onOpenMarker?: (markerId: string) => void
}) {
  const [selected, setSelected] = useState<string | null>(null)

  const { byLane, missing } = useMemo(() => {
    const loci = data.markerLoci ?? {}
    const traits = data.traits ?? {}
    const byLane: Record<string, Dot[]> = {}
    const missing: { rsid: string; gene: string; title: string }[] = []
    for (const m of TRAIT_MARKERS) {
      const l = loci[m.id]
      const g = traits[m.id]
      if (l && g && CHR_LEN[l.chr]) {
        const frac = Math.min(1, Math.max(0, l.pos / CHR_LEN[l.chr]))
        ;(byLane[l.chr] ??= []).push({
          markerId: m.id, rsid: m.rsid, gene: m.gene.split(" ")[0],
          title: m.title, chr: l.chr, pos: l.pos, genotype: g, frac,
        })
      } else {
        missing.push({ rsid: m.rsid, gene: m.gene.split(" ")[0], title: m.title })
      }
    }
    return { byLane, missing }
  }, [data])

  const sel = useMemo(() => {
    if (!selected) return null
    for (const lane of LANES) for (const d of byLane[lane] ?? []) if (d.markerId === selected) return d
    return null
  }, [selected, byLane])

  const laneLabel = "font-mono text-[9px] tabular-nums text-muted-foreground/70"

  return (
    <section className="rounded-2xl border border-border bg-card p-5 md:p-6">
      <div className="mb-1 flex items-center gap-3">
        <span aria-hidden className="block h-px w-10 bg-accent" />
        <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-accent">
          Chromosome map
        </span>
      </div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <h3 className="font-display text-xl font-light tracking-[-0.01em] md:text-2xl">
          Where your markers sit
        </h3>
        <a
          href="/dna/tools"
          data-cursor-hover
          className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-widest uppercase text-muted-foreground hover:text-accent transition-colors"
        >
          Open the chromosome browser <ArrowUpRight className="h-3 w-3" aria-hidden />
        </a>
      </div>

      {/* Legend */}
      <div className="mb-4 flex flex-wrap items-center gap-4">
        {[
          ["Read", "bg-foreground/50"],
          ["Selected", "bg-accent"],
        ].map(([label, dot]) => (
          <span key={label} className="inline-flex items-center gap-1.5 font-mono text-[9px] tracking-[0.14em] uppercase text-muted-foreground">
            <span className={`h-2 w-2 rounded-full ${dot}`} aria-hidden />
            {label}
          </span>
        ))}
        {missing.length > 0 && (
          <span className="font-mono text-[9px] tracking-[0.14em] uppercase text-muted-foreground/60">
            · {missing.length} not on your chip
          </span>
        )}
      </div>

      {/* Lanes */}
      <div className="space-y-1.5">
        {LANES.map((lane) => {
          const dots = byLane[lane] ?? []
          return (
            <div key={lane} className="grid grid-cols-[1.4rem_1fr] items-center gap-2">
              <span className={`${laneLabel} text-right`}>{lane}</span>
              <div className="relative h-4 rounded-full bg-secondary/40">
                {dots.map((d) => {
                  const on = d.markerId === selected
                  return (
                    <button
                      key={d.markerId}
                      type="button"
                      aria-label={`${d.rsid} · ${d.gene} · chr${d.chr} · ${geno(d.genotype)}`}
                      data-cursor-hover
                      onMouseEnter={() => setSelected(d.markerId)}
                      onFocus={() => setSelected(d.markerId)}
                      onClick={() => onOpenMarker?.(d.markerId)}
                      className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      style={{ left: `${d.frac * 100}%` }}
                    >
                      <span
                        className={`block rounded-full transition-all ${
                          on ? "h-3 w-3 bg-accent ring-2 ring-accent/30" : "h-2 w-2 bg-foreground/45 hover:bg-foreground/80"
                        }`}
                      />
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      {/* Selection readout */}
      <div className="mt-4 min-h-[2.5rem] rounded-xl border border-border bg-secondary/20 px-4 py-3">
        {sel ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] tracking-wide text-foreground/85">
              {sel.rsid} · {sel.gene} · chr{sel.chr} · {(sel.pos / 1_000_000).toFixed(1)} Mb
              <span className="text-muted-foreground"> — {sel.title}, genotype {geno(sel.genotype)}</span>
            </span>
            {onOpenMarker && (
              <button
                type="button"
                onClick={() => onOpenMarker(sel.markerId)}
                data-cursor-hover
                className="inline-flex items-center gap-1 font-mono text-[9px] tracking-[0.14em] uppercase text-accent hover:text-foreground transition-colors"
              >
                Open card <ArrowUpRight className="h-3 w-3" aria-hidden />
              </button>
            )}
          </div>
        ) : (
          <span className="font-mono text-[10px] tracking-wide text-muted-foreground/70">
            Hover or tab to a dot for its rsID, gene, and your genotype · positions on GRCh38
          </span>
        )}
      </div>
    </section>
  )
}
