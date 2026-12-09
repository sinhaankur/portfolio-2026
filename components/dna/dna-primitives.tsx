"use client"

/**
 * DnaPrimitives — the shared design language of the redesigned DNA tool.
 *
 * These are the small, repeated pieces the design spec (the "Read your DNA"
 * board set) uses on every screen: the section eyebrow, the hairline card, the
 * evidence-tier chip, the genotype dial/ladder (every possible genotype with
 * "You" marked), the research-citation row, and the honest "where X actually
 * comes from" flow strip.
 *
 * Everything is built on the site's house tokens (bg-background / text-accent /
 * border-border / font-display · font-mono) so it themes correctly in light,
 * dark, and observatory for free — no raw hex. Motion uses the house ease curve
 * and is disabled under prefers-reduced-motion.
 */

import type { ReactNode } from "react"
import { FileText } from "lucide-react"

/** House ease curve, shared so every DNA motion matches the rest of the site. */
export const EASE_HOUSE = [0.16, 1, 0.3, 1] as const

/* ───────────────────────── Evidence tiers ───────────────────────── */

/**
 * How strongly a claim is supported — the honest spine of the whole tool.
 * Derived from a marker's free-text `evidence` string where present, so the
 * cards degrade gracefully from the data we already have.
 */
export type EvidenceTier = "strong" | "moderate" | "early" | "disputed" | "none"

const TIER_LABEL: Record<EvidenceTier, string> = {
  strong: "Strong",
  moderate: "Moderate",
  early: "Early",
  disputed: "Disputed",
  none: "No data",
}

/** Map an existing free-text evidence note onto a tier. Conservative: anything
 *  unrecognised reads as "moderate" rather than overclaiming "strong". */
export function tierFromEvidence(evidence?: string, hasGenotype = true): EvidenceTier {
  if (!hasGenotype) return "none"
  if (!evidence) return "moderate"
  const e = evidence.toLowerCase()
  if (/dispute|conflict|mixed|unclear|weak/.test(e)) return "disputed"
  if (/early|prelim|reported|tentative|small/.test(e)) return "early"
  if (/clinical|well-established|strong|established|replicat/.test(e)) return "strong"
  return "moderate"
}

/** The small pill shown on every trait: Strong / Moderate / Early / … */
export function EvidenceChip({ tier, className = "" }: { tier: EvidenceTier; className?: string }) {
  // Strong = amber (the one hot colour); everything softer reads as muted so the
  // page doesn't light up — restraint is the point.
  const tone =
    tier === "strong"
      ? "border-accent/50 text-accent bg-accent/10"
      : tier === "none"
        ? "border-border text-muted-foreground/70 bg-transparent"
        : "border-border text-foreground/70 bg-secondary/30"
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[9px] tracking-[0.14em] uppercase ${tone} ${className}`}
    >
      {tier !== "none" && (
        <span
          aria-hidden
          className={`h-1.5 w-1.5 rounded-full ${tier === "strong" ? "bg-accent" : "bg-foreground/40"}`}
        />
      )}
      {TIER_LABEL[tier]}
    </span>
  )
}

/** The three-tier key the design shows at the top of the results grid. */
export function EvidenceKey({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <span className="font-mono text-[9px] tracking-[0.18em] uppercase text-muted-foreground/70">
        Evidence
      </span>
      <EvidenceChip tier="strong" />
      <EvidenceChip tier="moderate" />
      <EvidenceChip tier="early" />
    </div>
  )
}

/* ───────────────────────── Section eyebrow ───────────────────────── */

/** The site-wide section lead: amber rule + mono eyebrow, then a Fraunces head.
 *  Used verbatim in the boards; matches the rest of sinhaankur.com. */
export function SectionLead({
  eyebrow,
  title,
  children,
  className = "",
}: {
  eyebrow?: string
  title: ReactNode
  children?: ReactNode
  className?: string
}) {
  return (
    <div className={className}>
      {eyebrow && (
        <div className="mb-3 flex items-center gap-3">
          <span aria-hidden className="block h-px w-10 bg-accent" />
          <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-accent">
            {eyebrow}
          </span>
        </div>
      )}
      <h2 className="font-display text-3xl font-light leading-[1.05] tracking-[-0.01em] md:text-[2.6rem]">
        {title}
      </h2>
      {children && (
        <div className="mt-3 max-w-2xl font-sans text-sm leading-relaxed text-foreground/70 md:text-[15px]">
          {children}
        </div>
      )}
    </div>
  )
}

/* ───────────────────────── Hairline card ───────────────────────── */

/** The repeated surface: a warm card on the page with a 1px hairline border.
 *  `tone` lifts it to the secondary paper fill (for "shaped by your DNA" etc). */
export function Card({
  children,
  className = "",
  tone = "card",
}: {
  children: ReactNode
  className?: string
  tone?: "card" | "quiet" | "accent"
}) {
  const base =
    tone === "accent"
      ? "border-accent/25 bg-accent/[0.04]"
      : tone === "quiet"
        ? "border-border bg-secondary/20"
        : "border-border bg-card"
  return (
    <div className={`rounded-2xl border ${base} ${className}`}>{children}</div>
  )
}

/** The tiny category eyebrow that sits above a card title (e.g. "Diet · Lactose"). */
export function CardEyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="font-mono text-[9px] tracking-[0.18em] uppercase text-muted-foreground">
      {children}
    </span>
  )
}

/* ───────────────────────── Genotype dial / ladder ───────────────────────── */

export type GenotypeRung = {
  /** The genotype as shown, e.g. "A/A" or "Val/Val". */
  code: string
  /** Optional sub-label, e.g. "Often called fast" / "Most studied". */
  note?: string
  /** True for the visitor's own genotype. */
  you?: boolean
}

/**
 * The genotype ladder from the boards: every possible genotype laid out left to
 * right, the visitor's own one marked "You". Honest by construction — it shows
 * the whole space of outcomes, not just the one that was read.
 */
export function GenotypeDial({
  rungs,
  leftLabel,
  rightLabel,
  className = "",
}: {
  rungs: GenotypeRung[]
  leftLabel?: string
  rightLabel?: string
  className?: string
}) {
  return (
    <div className={className}>
      {(leftLabel || rightLabel) && (
        <div className="mb-2 flex items-center justify-between font-mono text-[9px] tracking-[0.14em] uppercase text-muted-foreground/70">
          <span>{leftLabel}</span>
          <span>{rightLabel}</span>
        </div>
      )}
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${rungs.length}, minmax(0, 1fr))` }}>
        {rungs.map((r) => (
          <div
            key={r.code}
            className={`rounded-xl border px-2 py-2.5 text-center transition-colors ${
              r.you
                ? "border-accent bg-accent/10"
                : "border-border bg-secondary/20"
            }`}
          >
            <div className={`font-mono text-sm tabular-nums ${r.you ? "text-accent" : "text-foreground/80"}`}>
              {r.code}
            </div>
            {r.you ? (
              <div className="mt-0.5 font-mono text-[9px] tracking-[0.14em] uppercase text-accent">You</div>
            ) : r.note ? (
              <div className="mt-0.5 font-mono text-[9px] tracking-[0.1em] uppercase text-muted-foreground/70 leading-tight">
                {r.note}
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  )
}

/**
 * Build the genotype ladder for a marker from its `outcomes` map + the visitor's
 * genotype. Renders a rung per known outcome, ordered so the visitor's genotype
 * is marked. Pure helper — no fabricated genotypes; only the ones the marker
 * actually defines.
 */
export function laddersFromOutcomes(
  outcomes: Record<string, { label: string }>,
  normalizedYours: string,
): GenotypeRung[] {
  // Each outcome key is a sorted genotype like "AG"; render as "A/G".
  return Object.keys(outcomes).map((key) => ({
    code: key.length === 2 ? `${key[0]}/${key[1]}` : key,
    you: key === normalizedYours,
  }))
}

/* ───────────────────────── Research citation ───────────────────────── */

export type Citation = {
  cite: string
  pmid?: string
  /** A one-line plain summary of what the study actually found. */
  finding?: string
}

/** A single "what the research found" row — links to the PubMed record. */
export function CitationRow({ c }: { c: Citation }) {
  const inner = (
    <>
      <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent/70" aria-hidden />
      <span className="min-w-0">
        <span className="font-sans text-[12px] text-foreground/85">{c.cite}</span>
        {c.pmid && <span className="font-mono text-[10px] text-muted-foreground"> · PubMed {c.pmid} ↗</span>}
        {c.finding && (
          <span className="mt-1 block font-sans text-[12px] leading-relaxed text-muted-foreground">
            {c.finding}
          </span>
        )}
      </span>
    </>
  )
  const cls =
    "flex items-start gap-2 rounded-xl border border-border bg-secondary/15 px-3.5 py-2.5 transition-colors"
  return c.pmid ? (
    <a
      href={`https://pubmed.ncbi.nlm.nih.gov/${c.pmid}/`}
      target="_blank"
      rel="noopener noreferrer"
      data-cursor-hover
      className={`${cls} hover:border-accent/50`}
    >
      {inner}
    </a>
  ) : (
    <div className={cls}>{inner}</div>
  )
}

/** The labelled "What the research found" block wrapping one or more citations. */
export function ResearchFound({ citations, className = "" }: { citations: Citation[]; className?: string }) {
  if (!citations.length) return null
  return (
    <div className={className}>
      <p className="mb-2 font-mono text-[10px] tracking-[0.18em] uppercase text-muted-foreground">
        What the research found
      </p>
      <div className="space-y-2">
        {citations.map((c, i) => (
          <CitationRow key={c.pmid ?? i} c={c} />
        ))}
      </div>
    </div>
  )
}

/** Source chips: dbSNP + SNPedia + gnomAD, the standing provenance links. */
export function SourceChips({ rsid }: { rsid: string }) {
  const chip =
    "inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 font-mono text-[9px] tracking-[0.12em] uppercase text-muted-foreground/85 hover:border-accent/50 hover:text-foreground transition-colors"
  return (
    <div className="flex flex-wrap gap-1.5">
      <a href={`https://www.ncbi.nlm.nih.gov/snp/${rsid}`} target="_blank" rel="noopener noreferrer" data-cursor-hover className={chip}>
        dbSNP · {rsid} ↗
      </a>
      <a href={`https://www.snpedia.com/index.php/${rsid}`} target="_blank" rel="noopener noreferrer" data-cursor-hover className={chip}>
        SNPedia ↗
      </a>
      <a href={`https://gnomad.broadinstitute.org/variant/${rsid}`} target="_blank" rel="noopener noreferrer" data-cursor-hover className={chip}>
        gnomAD ↗
      </a>
    </div>
  )
}

/* ───────────────────────── Honest "says so" line ───────────────────────── */

/** The recurring footer line: "Association, not verdict." / "Association, not
 *  destiny." — the tool's standing honesty, in the design's exact voice. */
export function HonestyLine({ children = "Association, not verdict", className = "" }: { children?: ReactNode; className?: string }) {
  return (
    <p className={`font-mono text-[10px] tracking-[0.16em] uppercase text-muted-foreground/70 ${className}`}>
      {children}
    </p>
  )
}
