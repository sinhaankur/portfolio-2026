"use client"

/**
 * DnaGate — the public DNA tool landing.
 *
 * PRIVACY: this public page carries NO personal genome data. It is an
 * upload-your-own tool only. You drop a raw genotyping file (MyHeritage /
 * 23andMe / AncestryDNA) and it's parsed and analyzed ENTIRELY in your browser
 * via lib/dna-parse.ts — never uploaded, stored, or sent anywhere. There is no
 * server (static export), so nothing leaves the device.
 *
 * (Ankur's own genome lives in a separate PRIVATE repo and is never served
 * here — see the project notes.)
 *
 * The layout follows the "Read your DNA" design board: an honest headline, a
 * drag-and-drop upload with a "check your Network tab" trust line, a 3-step
 * explainer, a stat band, the provider help table, the migration-globe teaser,
 * and honest fine print in three columns.
 */

import { useRef, useState } from "react"
import dynamic from "next/dynamic"
import { motion, AnimatePresence } from "framer-motion"
import { Loader2, Upload, ShieldCheck, Share2, FileText, Cpu, Sparkles, Globe, ArrowUpRight, Check } from "lucide-react"
import { type DnaSummary } from "@/lib/dna-crypto"
import { parseDnaFile } from "@/lib/dna-parse"
import { DnaVisualization } from "./dna-visualization"
import { ClearCacheButton } from "@/components/clear-cache-button"
import { CHAPTERS, HUMAN_ROOT } from "./dna-origins"
import { EASE_HOUSE } from "./dna-primitives"

// Teaser globe — the human-migration story, illustrative (no personal data;
// nothing is uploaded yet). Lazy + toggle-gated so the upload paints instantly.
const DnaMigrationGlobe = dynamic(
  () => import("./dna-migration-globe").then((m) => ({ default: m.DnaMigrationGlobe })),
  {
    ssr: false,
    loading: () => (
      <div className="grid h-[340px] w-full place-items-center rounded-2xl border border-border bg-[#05070d] font-mono text-[10px] tracking-widest uppercase text-white/50">
        Loading globe…
      </div>
    ),
  },
)

// Where to get your raw file — real provider menu paths, each linking the
// provider's own help page (not a scrape, just a signpost).
const PROVIDERS: { name: string; path: string; help: string }[] = [
  { name: "23andMe", path: "Settings → 23andMe data → Download raw data", help: "https://customercare.23andme.com/hc/en-us/articles/212196868" },
  { name: "AncestryDNA", path: "DNA → Settings → Download DNA data", help: "https://support.ancestry.com/s/article/Downloading-DNA-Data" },
  { name: "MyHeritage", path: "DNA → Manage DNA kits → ⋯ → Download", help: "https://education.myheritage.com/article/how-do-i-export-my-dna-data-from-myheritage/" },
]

export function DnaGate() {
  const [data, setData] = useState<DnaSummary | null>(null)
  const [parsing, setParsing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [showGlobe, setShowGlobe] = useState(false)
  const [dragging, setDragging] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  // Share the TOOL (never any data). Native share sheet on mobile; copy-link
  // fallback everywhere else. What's shared is only the public /dna URL.
  async function shareTool() {
    const url = typeof window !== "undefined" ? `${window.location.origin}/dna` : "https://www.sinhaankur.com/dna"
    const shareData = {
      title: "Read your DNA — free & private",
      text: "See what your DNA says — traits, a personalized plan, ancestry, and the real science. 100% in your browser; your file never leaves your device.",
      url,
    }
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share(shareData)
        return
      }
    } catch { /* user cancelled or unsupported — fall through to copy */ }
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { /* clipboard blocked — no-op */ }
  }

  async function readFile(file: File) {
    setParsing(true)
    setError(null)
    const result = await parseDnaFile(file)
    setParsing(false)
    if (result.ok) setData(result.summary)
    else setError(result.error)
  }

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    await readFile(file)
    if (fileRef.current) fileRef.current.value = ""
  }

  async function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) await readFile(file)
  }

  if (data) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE_HOUSE }}
      >
        {/* Results view stays clean — the privacy explainer lives on the upload
            screen only. Here we keep just the essential reset controls, right-
            aligned + quiet, with a tiny on-device reassurance icon. */}
        <div className="mb-8 flex items-center justify-end gap-3">
          <span className="mr-auto inline-flex items-center gap-1.5 font-mono text-[10px] tracking-widest uppercase text-muted-foreground/70">
            <ShieldCheck className="h-3.5 w-3.5 text-accent/70" aria-hidden />
            On-device
          </span>
          <button
            type="button"
            onClick={() => setData(null)}
            data-cursor-hover
            className="font-mono text-[10px] tracking-widest uppercase text-accent hover:text-foreground border-b border-accent hover:border-foreground pb-0.5 transition-colors"
          >
            Clear genome
          </button>
          <ClearCacheButton />
        </div>
        <DnaVisualization data={data} />
      </motion.div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-16 py-6">
      {/* ── Hero + upload ─────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE_HOUSE }}
        className="w-full max-w-2xl text-center"
      >
        <div className="mb-5 inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.25em] uppercase text-accent">
          <Sparkles className="h-3.5 w-3.5" aria-hidden />
          An exploration, not a test
        </div>
        {/* Headline with the Fraunces italic "your" — the board's signature. */}
        <h1 className="font-display text-[2.6rem] font-light leading-[1.02] tracking-[-0.02em] md:text-6xl">
          Read your <span className="italic">DNA</span>
        </h1>
        <p className="mx-auto mt-4 max-w-md font-sans text-[15px] leading-relaxed text-foreground/70 md:text-base">
          I was curious what my own raw DNA file actually said — so I built a
          reader that never lets it leave your browser.
        </p>

        {/* The upload card — drag or click; the whole card is a drop target. */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`mt-8 rounded-2xl border bg-card p-5 text-left transition-colors ${
            dragging ? "border-accent bg-accent/[0.04]" : "border-border"
          }`}
        >
          <p className="flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] uppercase text-accent/90">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
            100% private — no server, no account, no storage
          </p>

          <input
            ref={fileRef}
            type="file"
            accept=".csv,.txt,.tsv,text/csv,text/plain"
            onChange={handleFile}
            className="sr-only"
            id="dna-upload"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={parsing}
            data-cursor-hover
            className="
              mt-3 inline-flex w-full items-center justify-center gap-2.5
              rounded-xl bg-accent px-5 py-4 min-h-14
              font-mono text-xs tracking-[0.14em] uppercase text-accent-foreground
              hover:brightness-[1.03] disabled:opacity-50
              transition-[filter,opacity]
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent
              focus-visible:ring-offset-2 focus-visible:ring-offset-background
            "
          >
            {parsing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                Reading…
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" aria-hidden />
                Choose your DNA file
              </>
            )}
          </button>
          <p className="mt-2.5 text-center font-mono text-[10px] tracking-wider text-muted-foreground">
            .txt or .csv · MyHeritage · 23andMe · AncestryDNA · or drag it here
          </p>

          {/* The three guarantees, as a row. */}
          <ul className="mt-4 grid gap-2 border-t border-border/60 pt-4 sm:grid-cols-3">
            {[
              ["No server", "This page is static. There's nowhere to send it."],
              ["No account", "Nothing to sign up for, nothing to log in to."],
              ["No storage", "Read in memory, gone when you close the tab."],
            ].map(([h, b]) => (
              <li key={h} className="flex gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent/70" aria-hidden />
                <span>
                  <span className="block font-mono text-[9px] tracking-[0.16em] uppercase text-foreground/80">{h}</span>
                  <span className="mt-0.5 block font-sans text-[12px] leading-snug text-muted-foreground">{b}</span>
                </span>
              </li>
            ))}
          </ul>

          <AnimatePresence>
            {error && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-3 font-sans text-xs leading-relaxed text-[#f06c8d]"
              >
                {error}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* The trust kicker — verifiable, in the board's exact voice. */}
        <p className="mx-auto mt-4 max-w-md font-sans text-[12px] leading-relaxed text-muted-foreground">
          Don&apos;t take my word for it — open your browser&apos;s Network tab.
          Choosing a file makes zero requests.
        </p>

        <div className="mt-5 flex items-center justify-center gap-5">
          <a
            href="#get-your-file"
            data-cursor-hover
            className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-widest uppercase text-accent hover:text-foreground transition-colors"
          >
            No file yet? Here&apos;s where to get it
            <ArrowUpRight className="h-3 w-3" aria-hidden />
          </a>
          <button
            type="button"
            onClick={shareTool}
            data-cursor-hover
            className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-widest uppercase text-muted-foreground hover:text-foreground transition-colors"
          >
            <Share2 className="h-3 w-3" aria-hidden />
            {copied ? "Link copied ✓" : "Share this tool"}
          </button>
        </div>
      </motion.div>

      {/* ── Stat band ─────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1, ease: EASE_HOUSE }}
        className="grid w-full max-w-3xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-4"
      >
        {[
          { n: "41", label: "markers read" },
          { n: "4+", label: "open databases" },
          { n: "100%", label: "on your device" },
          { n: "0", label: "uploads, ever" },
        ].map((s) => (
          <div key={s.label} className="bg-background p-5 text-center">
            <div className="font-display text-[2rem] font-light tabular-nums leading-none">{s.n}</div>
            <div className="mt-1.5 font-mono text-[9px] tracking-[0.14em] uppercase leading-tight text-muted-foreground">
              {s.label}
            </div>
          </div>
        ))}
      </motion.div>

      {/* ── Three steps ──────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.15, ease: EASE_HOUSE }}
        className="w-full max-w-3xl"
      >
        <div className="mb-3 flex items-center gap-3">
          <span aria-hidden className="block h-px w-10 bg-accent" />
          <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-accent">
            What happens when you upload
          </span>
        </div>
        <h2 className="font-display text-2xl font-light tracking-[-0.01em] md:text-3xl">
          Three steps, all inside this tab.
        </h2>
        <p className="mt-2 max-w-xl font-sans text-sm leading-relaxed text-foreground/70">
          Everything that reads your file ships with the page itself. There is no
          back end to call — so there&apos;s nothing to log, keep, or leak.
        </p>

        <ol className="mt-6 grid gap-3 md:grid-cols-3">
          {[
            { icon: FileText, step: "01 · Read", title: "Read in memory", body: "Hundreds of thousands of lines — an rsID and two letters each — parsed straight from the file you picked. Nothing is written anywhere." },
            { icon: Cpu, step: "02 · Match", title: "Matched to 41 markers", body: "Each curated marker is checked against your genotypes, using a reference built from dbSNP, ClinVar and gnomAD." },
            { icon: Sparkles, step: "03 · Show", title: "Shown with sources", body: "Plain-language cards, each with its evidence level and a link to the paper it came from. Association, never verdict." },
          ].map((s) => (
            <li key={s.step} className="rounded-2xl border border-border bg-card p-5">
              <div className="mb-2 flex items-center gap-2">
                <s.icon className="h-4 w-4 text-accent" aria-hidden />
                <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-accent">{s.step}</span>
              </div>
              <h3 className="font-display text-base font-light leading-snug text-foreground">{s.title}</h3>
              <p className="mt-1.5 font-sans text-[13px] leading-relaxed text-foreground/70">{s.body}</p>
            </li>
          ))}
        </ol>
      </motion.div>

      {/* ── Where to get your file ───────────────────────────────────── */}
      <motion.div
        id="get-your-file"
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.6, ease: EASE_HOUSE }}
        className="w-full max-w-3xl scroll-mt-28"
      >
        <div className="mb-3 flex items-center gap-3">
          <span aria-hidden className="block h-px w-10 bg-accent" />
          <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-accent">
            Where to get your file
          </span>
        </div>
        <h2 className="font-display text-2xl font-light tracking-[-0.01em] md:text-3xl">
          Download your raw data first.
        </h2>
        <p className="mt-2 max-w-xl font-sans text-sm leading-relaxed text-foreground/70">
          Every testing company lets you export it. Menus move around, so each row
          links to the provider&apos;s own help page.
        </p>

        <ul className="mt-5 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
          {PROVIDERS.map((p) => (
            <li key={p.name} className="flex items-center gap-4 px-4 py-3.5">
              <span className="w-24 shrink-0 font-mono text-[11px] tracking-wide text-foreground/85">{p.name}</span>
              <span className="min-w-0 flex-1 font-sans text-[12px] leading-snug text-muted-foreground">{p.path}</span>
              <a
                href={p.help}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor-hover
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border px-3 py-1.5 font-mono text-[9px] tracking-[0.14em] uppercase text-muted-foreground hover:border-accent/50 hover:text-foreground transition-colors"
              >
                Help <ArrowUpRight className="h-3 w-3" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-2.5 font-sans text-[12px] leading-relaxed text-muted-foreground">
          Files often arrive as a <span className="font-mono text-[11px]">.zip</span> — unzip it and choose the{" "}
          <span className="font-mono text-[11px]">.txt</span> or <span className="font-mono text-[11px]">.csv</span> inside.
        </p>

        <p className="mt-4 font-sans text-[12px] leading-relaxed text-muted-foreground">
          Don&apos;t have a file at all? You can still explore{" "}
          <a href="/dna/how-it-works" className="text-accent underline underline-offset-2 hover:text-foreground transition-colors">what the engine does</a>,{" "}
          the <a href="/dna/databases" className="text-accent underline underline-offset-2 hover:text-foreground transition-colors">sources</a>, and the{" "}
          <a href="/dna/tools" className="text-accent underline underline-offset-2 hover:text-foreground transition-colors">DNA tools</a> — all open, no file needed.
        </p>
      </motion.div>

      {/* ── Migration globe teaser ───────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.6, ease: EASE_HOUSE }}
        className="w-full max-w-3xl"
      >
        <div className="mb-3 flex items-center gap-3">
          <span aria-hidden className="block h-px w-10 bg-accent" />
          <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-accent">
            Teaser · human migration
          </span>
        </div>
        <h2 className="mb-5 font-display text-2xl font-light tracking-[-0.01em] md:text-3xl">
          Where variants like yours became common.
        </h2>
        {showGlobe ? (
          <div>
            <DnaMigrationGlobe
              root={HUMAN_ROOT}
              chapters={CHAPTERS.map((c) => ({ origin: c.origin, spreadTo: c.spreadTo }))}
              showcase
              className="relative h-[340px] w-full overflow-hidden rounded-2xl border border-border bg-[#05070d]"
            />
            <p className="mt-2 text-center font-mono text-[10px] tracking-wider text-muted-foreground/70">
              Every human left Africa ~60,000 years ago — variants arose + spread from there. Upload to see the chapters <em>your</em> markers trace.
            </p>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowGlobe(true)}
            data-cursor-hover
            className="group flex w-full items-center justify-center gap-2 rounded-2xl border border-accent/30 bg-accent/[0.05] py-6 font-mono text-[11px] tracking-widest uppercase text-accent transition-colors hover:bg-accent/10"
          >
            <Globe className="h-4 w-4 transition-transform group-hover:rotate-12" aria-hidden />
            Load the globe
          </button>
        )}
        <p className="mt-2 text-center font-sans text-[12px] text-muted-foreground/80">
          Opt-in, because it loads extra map data. Nothing about you is sent.
        </p>
      </motion.div>

      {/* ── Honest fine print, three columns ─────────────────────────── */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.6, ease: EASE_HOUSE }}
        className="w-full max-w-3xl border-t border-border/60 pt-6"
      >
        <div className="grid gap-6 sm:grid-cols-3">
          {[
            {
              h: "Association, not destiny",
              b: "This reads 41 well-studied markers out of millions. Each result is a statistical association from published research — not a diagnosis, and not a prediction about you. If something worries you, talk to a doctor or a genetic counsellor.",
            },
            {
              h: "Sources",
              b: "Every claim links to where it came from: dbSNP, ClinVar, gnomAD and peer-reviewed papers. When the evidence is thin, the card says so.",
            },
            {
              h: "Privacy",
              b: "A static site with no server behind it. Your file lives in this tab's memory until you close it or press Clear genome.",
            },
          ].map((c) => (
            <div key={c.h}>
              <p className="mb-1.5 font-mono text-[9px] tracking-[0.2em] uppercase text-muted-foreground/70">{c.h}</p>
              <p className="font-sans text-[11px] leading-relaxed text-muted-foreground/80">{c.b}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
