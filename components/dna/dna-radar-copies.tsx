"use client"

/**
 * DnaRadarCopies — "How many copies you carry — next to everyone else."
 *
 * The "You vs. average" radar from the "Read your DNA" design board. One spoke
 * per variant; your shape counts the COPIES you carry of that variant's effect
 * allele (0–2, read straight from your genotype). The dashed shape is the
 * average person — 2 × the allele's frequency — and "average" changes with WHO
 * you compare against, so there's a population switch (everyone / European /
 * African). Honest by design: it's copies, not a score; further out is not
 * "better"; variants not on your chip are shown hollow and labelled so.
 *
 * Effect-allele frequencies are the ones the design verified (gnomAD v3/v4
 * unless noted; ALDH2 all = gnomAD exomes, eur/afr = NCBI ALFA; MC1R eur/afr =
 * gnomAD exomes; HERC2 European ≈ 0.76). Pure SVG, no chart library.
 */

import { useMemo, useState } from "react"
import { normalizeGenotype } from "@/lib/dna-traits"

type Pop = "all" | "eur" | "afr"

type Spoke = {
  label: string
  gene: string
  rsid: string
  allele: string
  /** tool marker id to read the genotype from, or null if not on the panel. */
  markerId: string | null
  f: Record<Pop, number>
}

const SPOKES: Spoke[] = [
  { label: "Lactase persistence", gene: "MCM6", rsid: "rs4988235", allele: "T", markerId: "lactose", f: { all: 0.397, eur: 0.635, afr: 0.121 } },
  { label: "Caffeine · inducible", gene: "CYP1A2", rsid: "rs762551", allele: "A", markerId: "caffeine-metabolism", f: { all: 0.673, eur: 0.709, afr: 0.605 } },
  { label: "Blue-eye allele", gene: "HERC2", rsid: "rs12913832", allele: "G", markerId: "eye-color", f: { all: 0.487, eur: 0.76, afr: 0.126 } },
  { label: "Bitter taster", gene: "TAS2R38", rsid: "rs713598", allele: "G", markerId: null, f: { all: 0.447, eur: 0.404, afr: 0.475 } },
  { label: "Sun-sensitive", gene: "IRF4", rsid: "rs12203592", allele: "T", markerId: "pigment", f: { all: 0.1, eur: 0.168, afr: 0.033 } },
  { label: "Alcohol flush", gene: "ALDH2", rsid: "rs671", allele: "A", markerId: "alcohol-flush", f: { all: 0.019, eur: 0.0001, afr: 0.0005 } },
  { label: "Red-hair R151C", gene: "MC1R", rsid: "rs1805007", allele: "T", markerId: null, f: { all: 0.048, eur: 0.072, afr: 0.013 } },
]

const POPS: { id: Pop; name: string; note: string }[] = [
  { id: "all", name: "Everyone", note: "gnomAD, all populations pooled" },
  { id: "eur", name: "European", note: "European-ancestry samples" },
  { id: "afr", name: "African", note: "African-ancestry samples" },
]

const W = 640, H = 540, CX = 320, CY = 270, R = 170
const N = SPOKES.length

function pt(i: number, v: number): [number, number] {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / N
  const r = (R * v) / 2
  return [CX + r * Math.cos(a), CY + r * Math.sin(a)]
}
const poly = (vals: number[]) => vals.map((v, i) => pt(i, v).map((n) => n.toFixed(1)).join(",")).join(" ")

/** Copies of the effect allele in a genotype string ("AA" → 2 of A). */
function copies(genotype: string | undefined, allele: string): number | null {
  if (!genotype) return null
  const g = normalizeGenotype(genotype)
  if (!g) return null
  return [...g].filter((c) => c === allele).length
}

export function DnaRadarCopies({ traits }: { traits: Record<string, string> }) {
  const [pop, setPop] = useState<Pop>("all")

  const rows = useMemo(
    () =>
      SPOKES.map((s) => {
        const you = s.markerId ? copies(traits[s.markerId], s.allele) : null
        const freq = s.f[pop]
        return { ...s, you, avg: 2 * freq, share: 1 - (1 - freq) ** 2 }
      }),
    [traits, pop],
  )

  const youVals = rows.map((r) => r.you ?? 0)
  const avgVals = rows.map((r) => r.avg)
  const popMeta = POPS.find((p) => p.id === pop)!

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <div className="min-w-0 flex-[999_1_520px]">
          <div className="mb-3 flex items-center gap-3">
            <span aria-hidden className="block h-px w-10 bg-accent" />
            <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-accent">You vs. average</span>
          </div>
          <h2 className="font-display text-[2rem] font-light leading-[1.05] tracking-[-0.025em] md:text-[2.8rem]">
            How many copies you carry — next to everyone else.
          </h2>
        </div>
        <p className="flex-[1_1_300px] font-sans text-sm leading-relaxed text-foreground/70 md:text-[15px]">
          Each spoke is one variant. Your shape counts your copies, from 0 to 2.
          The dashed shape is the average person — and &ldquo;average&rdquo; changes
          a lot depending on who you compare with.
        </p>
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Compared with</span>
        <div className="inline-flex rounded-full border border-border p-0.5">
          {POPS.map((p) => (
            <button
              key={p.id} type="button" onClick={() => setPop(p.id)} data-cursor-hover aria-pressed={pop === p.id}
              className={`rounded-full px-3.5 py-1.5 font-sans text-[13px] font-medium transition-colors ${
                pop === p.id ? "bg-accent text-white" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>
        <span className="hidden font-mono text-[10px] text-muted-foreground/70 sm:inline">{popMeta.note}</span>
      </div>

      <div className="mt-5 grid gap-8 lg:grid-cols-[1fr_minmax(0,0.85fr)] lg:items-center">
        {/* the radar */}
        <div>
          <svg
            viewBox={`0 0 ${W} ${H}`} className="w-full" role="img"
            aria-label="Radar chart: your copies of seven variants compared with the average for the selected population"
          >
            {[0.5, 1, 1.5, 2].map((v) => (
              <polygon key={v} points={poly(SPOKES.map(() => v))} fill="none" stroke="var(--border)" strokeWidth={1} />
            ))}
            {SPOKES.map((_, i) => {
              const [x, y] = pt(i, 2)
              return <line key={i} x1={CX} y1={CY} x2={x} y2={y} stroke="var(--border)" strokeWidth={1} />
            })}
            <polygon
              points={poly(avgVals)} fill="var(--muted-foreground)" fillOpacity={0.06}
              stroke="var(--muted-foreground)" strokeWidth={1.4} strokeDasharray="4 4"
              className="transition-all duration-500 ease-out"
            />
            <polygon
              points={poly(youVals)} fill="var(--accent)" fillOpacity={0.14}
              stroke="var(--accent)" strokeWidth={2} className="transition-all duration-500 ease-out"
            />
            {rows.map((r, i) => {
              if (r.you == null) return null
              const [x, y] = pt(i, r.you)
              return <circle key={i} cx={x} cy={y} r={4} fill="var(--accent)" stroke="var(--background)" strokeWidth={1.5} />
            })}
            {SPOKES.map((s, i) => {
              const a = -Math.PI / 2 + (i * 2 * Math.PI) / N
              const x = CX + (R + 22) * Math.cos(a)
              const y = CY + (R + 22) * Math.sin(a)
              const c = Math.cos(a)
              const anchor = Math.abs(c) < 0.3 ? "middle" : c > 0 ? "start" : "end"
              const dy = Math.sin(a) < -0.9 ? -6 : Math.sin(a) > 0.9 ? 14 : 4
              const off = rows[i].you == null
              return (
                <g key={s.rsid}>
                  <text x={x} y={y + dy} textAnchor={anchor} className="fill-foreground font-sans" style={{ fontSize: 12.5, fontWeight: 500 }}>
                    {s.label}
                  </text>
                  <text x={x} y={y + dy + 13} textAnchor={anchor} className="fill-muted-foreground font-mono" style={{ fontSize: 9.5, letterSpacing: "0.04em" }}>
                    {s.gene} · {s.allele}{off ? " · off chip" : ""}
                  </text>
                </g>
              )
            })}
          </svg>
          <div className="mt-1 flex flex-wrap items-center justify-center gap-5 font-mono text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-accent" /> You</span>
            <span className="inline-flex items-center gap-2"><span className="h-0 w-5 border-t-2 border-dashed border-muted-foreground" /> Average · {popMeta.name}</span>
          </div>
        </div>

        {/* the table */}
        <div className="overflow-hidden rounded-2xl border border-border">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-border font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
                <th className="px-4 py-2.5 font-medium">Variant</th>
                <th className="px-2 py-2.5 text-right font-medium">You</th>
                <th className="px-2 py-2.5 text-right font-medium">Avg</th>
                <th className="px-4 py-2.5 text-right font-medium">Carry it</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.rsid} className="border-b border-border/50 last:border-0">
                  <td className="px-4 py-2.5">
                    <span className="block font-sans text-[13px] text-foreground">{r.label}</span>
                    <span className="block font-mono text-[10px] text-muted-foreground">{r.gene} · {r.allele} allele</span>
                  </td>
                  <td className="px-2 py-2.5 text-right font-mono text-[13px] tabular-nums">
                    {r.you == null ? <span className="text-muted-foreground/60">—</span> : <span className="font-semibold text-accent">{r.you}</span>}
                  </td>
                  <td className="px-2 py-2.5 text-right font-mono text-[13px] tabular-nums text-muted-foreground">{r.avg.toFixed(2)}</td>
                  <td className="px-4 py-2.5 text-right font-mono text-[12px] tabular-nums text-foreground/70">{(r.share * 100).toFixed(r.share < 0.1 ? 1 : 0)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-8 grid gap-3 md:grid-cols-3">
        {[
          ["Copies, not scores", "Each spoke counts letters, 0 to 2. Further out isn't better or worse — it's just more copies of that particular variant."],
          ["“Average” is a choice", "Lactase persistence is common in European samples and rare in African and East Asian ones. The same genotype can look ordinary or unusual depending on the comparison."],
          ["Open databases, with gaps", "Frequencies come from gnomAD and NCBI ALFA, which under-sample many populations — so read “average” as a guide, not a verdict."],
        ].map(([h, p]) => (
          <div key={h} className="rounded-2xl border border-border bg-card/40 p-5">
            <h3 className="font-display text-lg font-light text-foreground">{h}</h3>
            <p className="mt-2 font-sans text-[13px] leading-relaxed text-foreground/70">{p}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
