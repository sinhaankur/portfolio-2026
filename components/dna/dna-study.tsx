/**
 * DnaStudy — the Sources & study-material view.
 *
 * Two parts, following the "Read your DNA" design board:
 *  1. "The research behind every card" — the primary papers each trait read
 *     draws on (DNA_CITATIONS), grouped by topic, numbered, every URL PubMed/
 *     DOI-verified. This is the honest receipts: every claim the tool makes is
 *     traceable to its source, and the honest nulls (meta-analyses that found
 *     no effect) are kept in so nothing is overstated.
 *  2. Curated study materials for going deeper (DNA_STUDY) — real, authoritative,
 *     mostly-free learning resources, grouped so a beginner and a researcher
 *     each have a path. Every link is a public educational source; nothing
 *     personal here.
 */

import { ExternalLink } from "lucide-react"
import { DNA_STUDY, type StudyResource } from "@/lib/dna-study"
import { DNA_CITATIONS, DNA_CITATION_COUNT } from "@/lib/dna-citations"

const LEVEL_STYLE: Record<StudyResource["level"], string> = {
  "start here": "text-emerald-300 border-emerald-500/30 bg-emerald-500/[0.06]",
  "go deeper": "text-accent border-accent/30 bg-accent/[0.06]",
  reference: "text-muted-foreground border-border bg-background/40",
}

export function DnaStudy() {
  // Continuous numbering across groups, so the reference list reads 1…33.
  let n = 0
  return (
    <div className="space-y-14">
      {/* ── The research behind every card ───────────────────────────────── */}
      <section>
        <div className="mb-3 flex items-center gap-3">
          <span aria-hidden className="block h-px w-10 bg-accent" />
          <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-accent">
            {DNA_CITATION_COUNT} sources · PubMed / DOI-checked
          </span>
        </div>
        <h2 className="font-display text-[2rem] font-light leading-[1.05] tracking-[-0.02em] md:text-[2.6rem]">
          The research behind every card — and the skills to check it yourself.
        </h2>
        <p className="mt-3 max-w-2xl font-sans text-sm leading-relaxed text-foreground/70 md:text-[15px]">
          Every read on this page traces back to a published paper. Here they are,
          grouped by topic, each with one honest line on what it actually found —
          including the meta-analyses that found <em>no</em> effect. Follow any link
          to the source and check it for yourself.
        </p>

        <div className="mt-8 space-y-10">
          {DNA_CITATIONS.map((group) => (
            <div key={group.group}>
              <h3 className="mb-4 font-mono text-[11px] tracking-[0.2em] uppercase text-muted-foreground">
                {group.group}
              </h3>
              <ol className="space-y-3">
                {group.cites.map((c) => {
                  n += 1
                  return (
                    <li key={c.url + c.title}>
                      <a
                        href={c.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-cursor-hover
                        className="group flex gap-4 rounded-xl border border-border bg-card/40 p-4 transition-colors hover:border-accent/50"
                      >
                        <span className="mt-0.5 shrink-0 font-display text-lg font-light tabular-nums leading-none text-accent/70">
                          {String(n).padStart(2, "0")}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                            <span className="font-sans text-[15px] leading-snug text-foreground transition-colors group-hover:text-accent">
                              {c.title}
                            </span>
                          </span>
                          <span className="mt-1 block font-mono text-[11px] tracking-wide text-foreground/60">
                            {c.authors} · <span className="italic">{c.journal}</span>
                            {c.year !== "—" ? ` · ${c.year}` : ""}
                          </span>
                          <span className="mt-2 block font-sans text-[13px] leading-relaxed text-foreground/70">
                            {c.summary}
                          </span>
                        </span>
                        <span className="flex shrink-0 flex-col items-end gap-2">
                          <span className="rounded-full border border-border bg-background/40 px-2 py-1 font-mono text-[9px] tracking-[0.14em] uppercase text-muted-foreground">
                            {c.kind}
                          </span>
                          <ExternalLink className="h-3.5 w-3.5 text-foreground/40 transition-colors group-hover:text-accent" aria-hidden />
                        </span>
                      </a>
                    </li>
                  )
                })}
              </ol>
            </div>
          ))}
        </div>
      </section>

      {/* ── Go deeper: curated learning resources ────────────────────────── */}
      <section className="space-y-12 border-t border-border/60 pt-14">
        <div className="mb-1 flex items-center gap-3">
          <span aria-hidden className="block h-px w-10 bg-accent" />
          <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-accent">
            Learn more
          </span>
        </div>
        {DNA_STUDY.map((group) => (
          <div key={group.heading}>
            <h2 className="font-display text-xl md:text-2xl font-light text-foreground mb-1">{group.heading}</h2>
            <p className="font-sans text-sm text-muted-foreground leading-relaxed max-w-2xl mb-5">{group.blurb}</p>
            <div className="grid md:grid-cols-2 gap-3">
              {group.items.map((r) => (
                <a
                  key={r.url + r.title}
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor-hover
                  className="group rounded-xl border border-border bg-card/40 p-4 hover:border-accent/50 transition-colors"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-sans text-sm md:text-base text-foreground leading-snug group-hover:text-accent transition-colors">
                      {r.title}
                    </h3>
                    <span className={`shrink-0 font-mono text-[10px] tracking-[0.14em] uppercase px-2 py-1 rounded-full border ${LEVEL_STYLE[r.level]}`}>
                      {r.level}
                    </span>
                  </div>
                  <p className="mt-2 font-sans text-sm text-foreground/70 leading-relaxed">{r.what}</p>
                  <div className="mt-3 inline-flex items-center gap-1.5 font-mono text-[10px] tracking-wider text-foreground/65 group-hover:text-accent transition-colors">
                    {r.by}
                    <ExternalLink className="w-3 h-3" />
                  </div>
                </a>
              ))}
            </div>
          </div>
        ))}
      </section>
    </div>
  )
}
