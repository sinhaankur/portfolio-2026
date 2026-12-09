"use client"

/**
 * DnaPlan — the personalised course of action, rebuilt to the "Your plan" board.
 *
 * Turns YOUR genotypes into a short list of actions grouped by area (food &
 * drink, movement, …). Each action is tagged honestly: "Shaped by your DNA"
 * (with the evidence tier + the marker it came from) or "Good for anyone" where
 * the advice is the same for everyone and your result just confirms it. The
 * header counts how many of each, and a print button saves it on-device.
 * Informational, never a prescription.
 */

import { useMemo } from "react"
import { buildDnaPlan, type Recommendation } from "@/lib/dna-plan"
import { Utensils, Activity, Pill, Ban, Printer } from "lucide-react"
import { TRAIT_MARKERS } from "@/lib/dna-traits"
import { EASE_HOUSE, EvidenceChip, tierFromEvidence } from "./dna-primitives"
import { motion } from "framer-motion"

/** A rec is "shaped by your DNA" when it was triggered by a notable/variant
 *  genotype; "watch"/"consider"/"lean-in" all come FROM a marker, so every rec
 *  here is marker-derived — we distinguish by whether the evidence is strong. */
function markerFor(rec: Recommendation) {
  return TRAIT_MARKERS.find((m) => m.id === rec.because.markerId)
}

function geno(g: string) {
  return g.length === 2 ? `${g[0]}/${g[1]}` : g
}

function ActionCard({ rec, i }: { rec: Recommendation; i: number }) {
  const marker = markerFor(rec)
  const tier = tierFromEvidence(marker?.evidence, true)
  // "Good for anyone" when the action is general and the result just confirms it
  // (lean-in on a neutral/common outcome); otherwise it's shaped by the DNA.
  const shaped = rec.tone !== "lean-in"
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.35, delay: Math.min(i * 0.03, 0.25), ease: EASE_HOUSE }}
      className="rounded-2xl border border-border bg-card p-5"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <span
          className={`font-mono text-[9px] tracking-[0.16em] uppercase ${shaped ? "text-accent" : "text-muted-foreground"}`}
        >
          {shaped ? "Shaped by your DNA" : "Good for anyone"}
        </span>
        <EvidenceChip tier={tier} />
      </div>
      <p className="font-display text-[1.05rem] font-light leading-snug text-foreground">{rec.what}</p>
      <p className="mt-1.5 font-sans text-[13px] leading-relaxed text-foreground/70">{rec.why}</p>
      {marker && (
        <p className="mt-3 border-t border-border/60 pt-3 font-mono text-[10px] tracking-wide text-muted-foreground">
          {rec.because.gene} · {marker.rsid} · {geno(rec.because.genotype)}
        </p>
      )}
    </motion.div>
  )
}

function Area({ icon, title, recs }: { icon: React.ReactNode; title: string; recs: Recommendation[] }) {
  if (!recs.length) return null
  return (
    <div>
      <div className="mb-3 flex items-center gap-2.5">
        <span className="text-accent">{icon}</span>
        <h3 className="font-display text-lg font-light text-foreground">{title}</h3>
        <span className="font-mono text-[10px] tracking-wide text-muted-foreground">
          {recs.length} action{recs.length === 1 ? "" : "s"}
        </span>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {recs.map((r, i) => <ActionCard key={`${r.because.markerId}-${i}`} rec={r} i={i} />)}
      </div>
    </div>
  )
}

export function DnaPlan({ traits }: { traits: Record<string, string> }) {
  const plan = useMemo(() => buildDnaPlan(traits), [traits])
  const all = [...plan.supplements, ...plan.diet, ...plan.habits, ...plan.avoid]
  const total = all.length
  if (total === 0) return null

  const shapedCount = all.filter((r) => r.tone !== "lean-in").length
  const anyoneCount = total - shapedCount

  return (
    <section>
      <div className="mb-3 flex items-center gap-3">
        <span aria-hidden className="block h-px w-10 bg-accent" />
        <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-accent">Your plan</span>
      </div>
      <h2 className="font-display text-3xl font-light leading-[1.05] tracking-[-0.01em] md:text-[2.6rem]">
        Small things — and which ones your DNA actually changes.
      </h2>
      <p className="mt-3 max-w-2xl font-sans text-sm leading-relaxed text-foreground/70 md:text-[15px]">
        Most good advice is the same for everyone. This plan marks the few places
        your results nudge it, and says so plainly when they don&apos;t. A starting
        point for a conversation with a doctor or dietitian — not a prescription.
      </p>

      {/* Counts + print */}
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-4">
          {[
            [String(total), "actions"],
            [String(shapedCount), "shaped by your DNA"],
            [String(anyoneCount), "good for anyone"],
          ].map(([n, l]) => (
            <div key={l} className="flex items-baseline gap-1.5">
              <span className="font-display text-2xl font-light tabular-nums">{n}</span>
              <span className="font-mono text-[9px] tracking-[0.14em] uppercase text-muted-foreground">{l}</span>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => typeof window !== "undefined" && window.print()}
          data-cursor-hover
          className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-1.5 font-mono text-[9px] tracking-[0.14em] uppercase text-muted-foreground hover:border-accent/50 hover:text-foreground transition-colors"
        >
          <Printer className="h-3 w-3" aria-hidden /> Save as PDF · made on this device
        </button>
      </div>

      <div className="mt-8 space-y-10">
        <Area icon={<Utensils className="h-5 w-5" />} title="Food & drink" recs={[...plan.diet, ...plan.supplements]} />
        <Area icon={<Activity className="h-5 w-5" />} title="Movement" recs={plan.habits} />
        <Area icon={<Ban className="h-5 w-5" />} title="Steer clear" recs={plan.avoid} />

        {/* The long game */}
        {plan.overTime.length > 0 && (
          <div className="rounded-2xl border border-border bg-secondary/20 p-5 md:p-6">
            <div className="mb-3 flex items-center gap-2.5">
              <Pill className="h-5 w-5 text-accent" aria-hidden />
              <h3 className="font-display text-lg font-light text-foreground">Over time</h3>
            </div>
            <p className="mb-4 font-sans text-sm leading-relaxed text-muted-foreground">
              None of this is a quick fix. These are the levers that compound for{" "}
              <em>this</em> genome:
            </p>
            <ul className="space-y-3">
              {plan.overTime.map((line, i) => (
                <li key={i} className="flex gap-3">
                  <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  <span className="font-sans text-sm leading-relaxed text-foreground/80">{line}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <p className="mt-6 font-mono text-[10px] tracking-wider text-muted-foreground/80">
        Informational only · not medical advice · discuss supplements + big diet changes with a professional
      </p>
    </section>
  )
}
