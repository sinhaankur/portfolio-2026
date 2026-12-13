"use client"

import { useEffect, useRef, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import { useTheme } from "next-themes"
import { VeraMark } from "@/components/vera-mark"
import { useVeraVoice } from "@/components/use-vera-voice"
import { mailto as buildMailto } from "@/lib/obfuscated-email"
import { answerFromSite, groundingFor, navIntent, siteCommand, isHrQuestion } from "@/lib/site-knowledge"
import {
  getWebLLMEngine,
  isWebGPUAvailable,
  DEFAULT_WEBLLM_MODEL,
  type WebLLMProgress,
} from "@/lib/webllm-engine"

/**
 * SiteAI — a small, quiet guide orb in the corner of the site.
 *
 * TWO LAYERS, matching the project's "deterministic core, LLM for phrasing" rule:
 *
 *   1. GROUNDED BRAIN (always, instant, works everywhere) — every answer is
 *      resolved by lib/site-knowledge.ts: it understands the question (intent +
 *      entity) and returns a TRUE fact plus a link to the RIGHT page. So "oracle
 *      work" lands on /works/oracle, not a generic roster. No download, no WebGPU.
 *
 *   2. ON-DEVICE TINY LLM (opt-in) — when the visitor turns on "warmer answers",
 *      a small model (~380 MB, cached after first load) runs entirely in their
 *      browser via WebGPU and PHRASES the grounded facts conversationally. The
 *      facts and the link still come from the brain, so it can't hallucinate a
 *      page or a claim. If WebGPU is absent or the model errors, we fall straight
 *      back to the grounded sentence — the guide never breaks.
 *
 * Deliberately small and unobtrusive — present, not intrusive.
 */

type Msg = {
  role: "you" | "vera"
  text: string
  href?: string
  cta?: string
  /** Tappable next actions. `href` navigates; `send` instead submits that text
   *  to Vera (so a chip like "Show me the moon" runs the command, not a link). */
  followups?: { label: string; href?: string; send?: string }[]
  /** A ready-to-open mailto to Ankur, pre-filled with the visitor's note — the
   *  "Send this to Ankur" action. Set only on the confirmation message. */
  note?: string
}

// Ankur's inbox is assembled at runtime (lib/obfuscated-email) so the address
// is never a literal in the shipped source for scrapers/AI crawlers to harvest.

/** Does this read like the visitor wants to actually reach Ankur (not ask about
 *  the work)? Triggers the leave-a-note flow. */
function wantsToReachAnkur(q: string): boolean {
  const s = q.toLowerCase()
  return /\b(chat with (you|him|ankur)|talk to (you|him|ankur)|message (you|him|ankur)|reach (you|him|ankur)|leave (a|him) (note|message)|send (you|him|ankur) a|get in touch with|i'?d love to chat|can i chat|wanna chat|want to chat|contact (you|him|ankur) directly|dm (you|him)|write to (you|him|ankur))\b/.test(s)
}

/** Render **bold** markers in Vera's replies (e.g. **Oracle**) as real bold,
 *  so the emphasis reads instead of showing literal asterisks. */
function renderBold(text: string): React.ReactNode {
  if (!text.includes("**")) return text
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**")
      ? <strong key={i} className="font-semibold text-foreground">{part.slice(2, -2)}</strong>
      : <span key={i}>{part}</span>,
  )
}

const GREETING: Msg = {
  role: "vera",
  text: "Hi — I'm Vera, your guide to Ankur's work. Where to?",
  followups: [
    { label: "The work", href: "/#works" },
    { label: "The Lab", href: "/lab" },
    { label: "Show me the moon", send: "show me the moon" },
    { label: "Meet the full Vera", href: "/lab/cognitive-twin" },
  ],
}

// The tiny model follows EXAMPLES better than rules, so the prompt is few-shot:
// it must answer using ONLY the grounded context, warmly, in 1–2 sentences.
const SYSTEM = `You are the warm, precise guide to Ankur Sinha's portfolio — a UX designer and engineer who builds what he designs.

Rules:
- Answer in 1–2 short, friendly sentences. No preamble, no "As an AI", no lists.
- Use ONLY the facts in the provided Context. NEVER invent a project, number, or claim.
- IMPORTANT distinction: his PROFESSIONAL work is the case studies — Oracle, Deloitte, Snowtint, Rage. The Lab (Vera, the engines, the math, the games) is IDEAS AND EXPLORATION — never call a Lab project client work, a job, or a professional engagement. If the Context frames something as a Lab exploration, keep that framing.
- Never mention when or how much he works, or anything personal that could be misread.
- If the Context doesn't cover it, say briefly what he does have and invite them to explore.

Example:
Context:
- the Oracle case study: At Oracle, Ankur designed enterprise product experiences — turning dense, high-stakes workflows into interfaces people could actually move through.
User: oracle work
Answer: At Oracle, Ankur designed enterprise product experiences — taking dense, high-stakes workflows and making them something people could actually move through. There's a full case study.`

// Routes that have their OWN on-page AI (the ✦ orb copilot, or a full-screen
// experience). The global guide must NOT appear there — two AIs overlapping is
// confusing, and Vera/the orb is the true AI of those pages. The site guide is
// for NAVIGATION across the portfolio, not for competing with the page's own AI.
const ROUTES_WITHOUT_GUIDE = [
  "/lab/celestial",   // the Satellite Engine's ✦ copilot (the orb) lives here
  "/sky",             // full-screen ambient experiences
  "/waves",
  "/tv",
  "/embed",           // embeddable widgets
  "/lab/helion-drift", // full-screen game: its HUD owns every corner
]

// Is a model reply actually grounded (usable), or did the tiny model drift into
// confused/garbage territory? Cheap, deterministic checks — no model needed.
function isGroundedReply(reply: string, context: string): boolean {
  const r = reply.toLowerCase()
  // 1) Known-bad drift: confusing the VISITOR with Ankur, or meta-nonsense.
  const BAD = [
    "you are at oracle", "you are ankur", "you're ankur", "you can be",
    "you are the one", "you're the one", "as an ai", "i am an ai language model",
    "contribute to your portfolio", "your portfolio", "you work at",
  ]
  if (BAD.some((p) => r.includes(p))) return false
  // 2) It should share real vocabulary with the grounded context (not invent).
  const ctxWords = new Set(
    context.toLowerCase().match(/[a-z]{4,}/g) || [],
  )
  const replyWords = (r.match(/[a-z]{4,}/g) || [])
  if (replyWords.length === 0) return false
  const overlap = replyWords.filter((w) => ctxWords.has(w)).length
  // require a modest grounding overlap — a reply that shares almost nothing with
  // the real facts is the model making things up.
  return overlap / replyWords.length >= 0.25
}

export function SiteAI() {
  const pathname = usePathname()
  // Hide the global guide on pages that own their AI / are full-screen.
  const hidden = ROUTES_WITHOUT_GUIDE.some(
    (r) => pathname === r || pathname.startsWith(r + "/"),
  )

  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState("")
  const [msgs, setMsgs] = useState<Msg[]>([GREETING])
  const [thinking, setThinking] = useState(false)
  // The orb's living state — same idle/listening/thinking/speaking arc as the big
  // Vera orb, so the small guide visibly reacts: it listens as you type, thinks
  // while it works, glows while it answers, then settles.
  const [phase, setPhase] = useState<"idle" | "listening" | "thinking" | "speaking">("idle")
  const speakTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  // SHARED voice — the same on-device Kokoro voice the big Vera orb uses, so the
  // guide speaks its answers in Vera's real voice. Opt-in (a speaker toggle),
  // off by default; never talks unasked. One voice path for every orb.
  const [sound, setSound] = useState(false)
  const voice = useVeraVoice(sound)
  // When true, the NEXT thing the visitor types is captured as a note to Ankur
  // (opened as a pre-filled email) rather than sent to the Q&A brain.
  const [noteMode, setNoteMode] = useState(false)
  // live voice loudness (0..1) → feeds the orb's wave so it rides the real audio.
  const [level, setLevel] = useState(0)
  const rafRef = useRef<number | null>(null)
  // Opt-in on-device LLM for warmer phrasing. Off by default (the grounded brain
  // already answers correctly); turning it on streams the first model download.
  const [llmOn, setLlmOn] = useState(false)
  const [llmProgress, setLlmProgress] = useState<WebLLMProgress | null>(null)
  const [llmReady, setLlmReady] = useState(false)
  const webgpu = useRef(false)

  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const abortRef = useRef<AbortController | null>(null)

  // --- INTUITIVE ORB affordances -------------------------------------------
  // The bare orb read as decoration (Ankur: "if it doesn't have an intuitive
  // vibe then it's bad"). Show an "Ask Vera" label + a gentle attract pulse so
  // it clearly invites a tap, until the visitor has engaged once.
  const [showHint, setShowHint] = useState(false)
  // Lift the orb above the first-visit consent banner so the two never overlap
  // in the bottom-right corner (the reported collision).
  const [consentPending, setConsentPending] = useState(false)
  useEffect(() => {
    if (typeof window === "undefined") return
    // consent not yet chosen → banner is up → lift the orb
    try { setConsentPending(localStorage.getItem("cookie-consent-v1") == null) } catch { /* ignore */ }
    const onConsent = () => setConsentPending(false)
    window.addEventListener("consent:choice", onConsent)
    // show the "Ask Vera" hint once per visitor, a beat after load, then let it
    // rest (it reappears on a fresh session). Dismissed the moment they open her.
    let seen = true
    try { seen = localStorage.getItem("vera-hint-seen") === "1" } catch { /* ignore */ }
    const t = seen ? null : setTimeout(() => setShowHint(true), 2200)
    return () => {
      window.removeEventListener("consent:choice", onConsent)
      if (t) clearTimeout(t)
    }
  }, [])
  // once she's opened, retire the hint for this visitor
  useEffect(() => {
    if (!open) return
    setShowHint(false)
    try { localStorage.setItem("vera-hint-seen", "1") } catch { /* ignore */ }
  }, [open])

  const router = useRouter()
  const { setTheme } = useTheme()
  // Remember where we were, so "go back" / "take me back" works (handheld feel).
  const prevPath = useRef<string | null>(null)
  // true when the Universe Engine is on screen (home hero or /lab/celestial) —
  // gates "fly to Mars" so it only runs where there's a sky to fly in.
  const onEngine = pathname === "/" || pathname.startsWith("/lab/celestial")

  useEffect(() => {
    // Only DETECT WebGPU on mount (cheap) — do NOT download the ~5.8 MB on-device
    // model on page load. That would cost every visitor megabytes they never
    // asked for and tank page-load perf (it's the biggest JS chunk on the site).
    // The model warms when the visitor actually OPENS the orb (below), so it's
    // "smart when used" without the cost on every page view. The grounded brain +
    // HR answers are already excellent; the model only adds warmer phrasing.
    webgpu.current = isWebGPUAvailable()
  }, [])

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 120)
      // Warm the on-device model now that the visitor has engaged with the orb.
      if (webgpu.current && !llmOn) enableLLM()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  // While the orb is speaking with sound on, sample the live voice loudness each
  // frame so the orb's wave rides the REAL audio (like the Vera app). Idle otherwise.
  useEffect(() => {
    if (phase !== "speaking" || !sound) { setLevel(0); return }
    let alive = true
    const tick = async () => {
      if (!alive) return
      try {
        const { getVoiceLevel } = await import("@/lib/kokoro-voice")
        setLevel(getVoiceLevel())
      } catch { /* ignore */ }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => { alive = false; if (rafRef.current) cancelAnimationFrame(rafRef.current) }
  }, [phase, sound])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" })
  }, [msgs, thinking, llmProgress])

  // Warm the on-device model when the visitor opts in (first time only).
  async function enableLLM() {
    setLlmOn(true)
    if (!webgpu.current) return // no WebGPU → stays on the grounded brain
    try {
      await getWebLLMEngine(DEFAULT_WEBLLM_MODEL, (p) => setLlmProgress(p))
      setLlmReady(true)
      setLlmProgress(null)
    } catch {
      setLlmReady(false)
      setLlmProgress(null)
    }
  }

  /** Phrase the grounded answer with the on-device model, streaming into `msgs`. */
  async function phraseWithLLM(query: string): Promise<boolean> {
    if (!llmOn || !webgpu.current) return false
    let { context, link, followups } = groundingFor(query)
    // SEMANTIC boost: if the loaded model has an embedding head, fold the best
    // semantic matches into the context so a paraphrase ("the thing that tracks
    // space junk") still grounds on the right project. Keyword grounding above is
    // always kept; this only adds. Fails silent → keyword-only, as before.
    try {
      const { semanticTop } = await import("@/lib/site-semantic")
      const sem = await semanticTop(query, 3)
      if (sem.length) {
        const extra = sem
          .map((s) => `- ${s.entry.topic}: ${s.entry.text}`)
          .filter((line) => !context.includes(line))
          .join("\n")
        if (extra) context = `${context}\n${extra}`.trim()
        // if keyword found nothing, let semantics drive the link + follow-ups
        if (!link?.href || link.href === "/lab") {
          const top = sem[0].entry
          link = { text: top.text, href: top.href, cta: top.cta }
          followups = top.followups
        }
      }
    } catch {
      /* semantic unavailable → keyword grounding stands */
    }
    try {
      const engine = await getWebLLMEngine(DEFAULT_WEBLLM_MODEL, (p) => setLlmProgress(p))
      setLlmReady(true)
      setLlmProgress(null)
      abortRef.current = new AbortController()
      const prompt = `Context:\n${context}\n\nUser: ${query}\n\nAnswer:`
      const stream = (await engine.chat.completions.create({
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: prompt },
        ],
        temperature: 0.2,   // low: it should REPHRASE the facts, not free-associate
        max_tokens: 160,
        stream: true,
      })) as unknown as AsyncIterable<{ choices: { delta?: { content?: string } }[] }>

      // Push an empty assistant message we append streamed tokens into.
      setThinking(false)
      setPhase("speaking") // the orb glows while the answer streams in
      setMsgs((m) => [...m, { role: "vera", text: "", href: link?.href, cta: link?.cta, followups }])
      let acc = ""
      for await (const chunk of stream) {
        const delta = chunk.choices?.[0]?.delta?.content ?? ""
        if (!delta) continue
        acc += delta
        setMsgs((m) => {
          const copy = m.slice()
          const last = copy[copy.length - 1]
          if (last && last.role === "vera") copy[copy.length - 1] = { ...last, text: acc.trim() }
          return copy
        })
      }
      // QUALITY GUARD. The tiny model sometimes free-associates garbage that
      // undermines the whole site ("Yes, you are at Oracle", "you can be!") — for
      // real visitors, a wrong/weird answer is worse than a plain correct one. So
      // if the streamed reply is empty, OR drifts (confuses the VISITOR with
      // Ankur, or doesn't actually use the grounded facts), replace it with the
      // reliable grounded sentence. The grounded brain is the source of truth; the
      // model only gets to REPHRASE it, never override it.
      let out = acc.trim()
      if (!out || !isGroundedReply(out, context)) {
        const g = answerFromSite(query)
        out = g.text
        setMsgs((m) => {
          const copy = m.slice()
          copy[copy.length - 1] = { role: "vera", text: g.text, href: g.href, cta: g.cta, followups: g.followups }
          return copy
        })
      }
      speakThenIdle(out) // Vera speaks the final answer, then settles
      return true
    } catch {
      setLlmProgress(null)
      return false // fall back to the grounded sentence
    }
  }

  // Hold the "speaking" glow for a moment after an answer lands, then settle to
  // idle — the same gentle settle the big orb has. When sound is on, Vera's real
  // voice SPEAKS the answer (same Kokoro voice as the big orb) and the glow holds
  // for roughly how long she talks.
  function speakThenIdle(text?: string) {
    setPhase("speaking")
    if (speakTimer.current) clearTimeout(speakTimer.current)
    if (sound && text) {
      voice.speak(text.replace(/\*\*/g, "")) // don't read the markdown markers aloud
      // settle a little after she'd finish (~ reading time), min 2.6s
      const dur = Math.max(2600, text.split(/\s+/).length * 360)
      speakTimer.current = setTimeout(() => setPhase("idle"), dur)
    } else {
      speakTimer.current = setTimeout(() => setPhase("idle"), 2600)
    }
  }

  function send(e?: React.FormEvent) {
    e?.preventDefault()
    sendText(typed)
  }
  // Core submit — usable by the form AND by a chip's `send` (a canned command).
  function sendText(raw: string) {
    const q = raw.trim()
    if (!q) return
    // unlock audio inside this click/submit gesture so Vera's voice can play
    // later (generation is async; priming now keeps playback allowed).
    if (sound) voice.unlock()
    setTyped("")
    setMsgs((m) => [...m, { role: "you", text: q }])

    // LEAVE-A-NOTE — if we're capturing a note, THIS message is it: build a
    // pre-filled email to Ankur and offer the "Send" button. The visitor's words
    // never touch a server; the mailto opens in their own mail app.
    if (noteMode) {
      setNoteMode(false)
      const subject = "Hello from your site — someone wants to connect"
      const body = `${q}\n\n— sent from the Vera chat on sinhaankur.com`
      const noteLink = buildMailto(subject, body)
      const line = "Got it. Tap below and it'll open your email, ready to send to Ankur — add your name/email so he can reply."
      setMsgs((m) => [...m, { role: "vera", text: line, note: noteLink, cta: "Send this to Ankur ✉" }])
      speakThenIdle(line)
      return
    }

    // WANTS TO REACH ANKUR — invite the note instead of answering about the work.
    if (wantsToReachAnkur(q)) {
      setNoteMode(true)
      const line = "Of course — I'll pass it straight to Ankur. What would you like to say? (Type your message and I'll turn it into an email to him.)"
      setMsgs((m) => [...m, { role: "vera", text: line }])
      speakThenIdle(line)
      return
    }

    // SITE COMMANDS — the orb DOES things: switch theme, fly to a planet in the
    // engine, scroll to a section. Checked first (most specific).
    const cmd = siteCommand(q, onEngine)
    if (cmd) {
      setMsgs((m) => [...m, { role: "vera", text: cmd.text }])
      speakThenIdle(cmd.text)
      if (cmd.kind === "theme") setTheme(cmd.value)
      else if (cmd.kind === "fly" && typeof window !== "undefined") {
        if (cmd.needsNav) {
          // Not on an engine page — go to the Universe Engine, then fly to the
          // body once it's loaded (sessionStorage hands the target to the engine
          // page, which honours it on mount). The orb actually delivers.
          try { sessionStorage.setItem("ue:flyTo", cmd.pointId) } catch { /* ignore */ }
          prevPath.current = pathname
          router.push("/lab/celestial")
        } else {
          window.dispatchEvent(new CustomEvent("universe:sky-focus", { detail: { pointId: cmd.pointId } }))
        }
      } else if (cmd.kind === "music" && typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("universe:music", { detail: { action: cmd.action } }))
      } else if (cmd.kind === "scroll") {
        if (pathname === "/") document.querySelector(cmd.anchor)?.scrollIntoView({ behavior: "smooth" })
        else { prevPath.current = pathname; router.push("/" + cmd.anchor) }
      }
      return
    }

    // NAVIGATION — "take me to / show me / go to X" should actually walk the
    // visitor there (handheld), and "go back" returns. The orb announces the
    // move, then routes. This runs before the Q&A brain.
    const lower = q.toLowerCase()
    if (/\b(go back|take me back|back again|previous page|return)\b/.test(lower) && prevPath.current) {
      const dest = prevPath.current
      const line = "Taking you back — here we go."
      setMsgs((m) => [...m, { role: "vera", text: line }])
      speakThenIdle(line)
      setTimeout(() => { prevPath.current = pathname; router.push(dest) }, 650)
      return
    }
    // HR/recruiter questions ("show me proof he can ship", "does he have
    // enterprise experience") must be ANSWERED, not treated as navigation —
    // "show me" would otherwise route them somewhere random. So skip nav for them.
    const nav = isHrQuestion(q) ? null : navIntent(q)
    if (nav && nav.href !== pathname) {
      setMsgs((m) => [...m, { role: "vera", text: nav.text, href: nav.href, cta: `Go to ${nav.topic}` }])
      speakThenIdle(nav.text)
      setTimeout(() => {
        prevPath.current = pathname
        if (nav.href.startsWith("/#")) {
          // same-page anchor from home, or route home then scroll
          router.push(nav.href)
        } else router.push(nav.href)
      }, 700)
      return
    }

    setThinking(true)
    setPhase("thinking")

    // HR/recruiter questions get the CURATED answer (Oracle-anchored), skipping
    // the tiny LLM — its phrasing of "are you hiring" etc. is worse and off-brand.
    if (isHrQuestion(q)) {
      setTimeout(() => {
        setThinking(false)
        const a = answerFromSite(q)
        setMsgs((m) => [...m, { role: "vera", text: a.text, href: a.href, cta: a.cta, followups: a.followups }])
        speakThenIdle(a.text)
      }, 340)
      return
    }

    // Try the on-device model first (if opted in); otherwise — or on any
    // failure — answer instantly from the grounded brain. Either way the answer
    // is TRUE and links to the right page.
    ;(async () => {
      const phrased = await phraseWithLLM(q)
      if (!phrased) {
        // a brief considered beat, then the grounded answer
        setTimeout(() => {
          setThinking(false)
          const a = answerFromSite(q)
          setMsgs((m) => [...m, { role: "vera", text: a.text, href: a.href, cta: a.cta, followups: a.followups }])
          speakThenIdle(a.text) // orb glows + Vera speaks the answer, then settles
        }, 360)
      }
    })()
  }

  // On pages with their own AI (the orb copilot) or full-screen experiences,
  // the global guide stays out of the way — one AI per context.
  if (hidden) return null

  return (
    <>
      {/* the orb launcher — now INTUITIVE: a label + a gentle attract pulse so it
          clearly reads as "tap to ask", not decoration. Lifts above the consent
          banner while that's up so they never collide in the corner. */}
      <div
        className="fixed right-5 z-[80] flex items-center gap-2.5 transition-[bottom] duration-300"
        style={{ bottom: consentPending && !open ? 92 : 20 }}
      >
        {/* "Ask Vera" label — always there on hover/focus via group; auto-shown
            once on first visit to teach what the orb is. */}
        <AnimatePresence>
          {showHint && !open && (
            <motion.button
              type="button"
              onClick={() => setOpen(true)}
              initial={{ opacity: 0, x: 8, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 8, scale: 0.96 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              data-cursor-hover
              aria-hidden
              tabIndex={-1}
              className="rounded-full border border-border bg-background/90 px-3 py-1.5 text-[13px] font-medium text-foreground shadow-lg backdrop-blur-md"
            >
              Ask&nbsp;Vera
            </motion.button>
          )}
        </AnimatePresence>

        <button
          onClick={() => setOpen((v) => !v)}
          data-cursor-hover
          aria-label={open ? "Close Vera" : "Ask Vera — your on-device guide"}
          className="group relative rounded-full p-0 transition-transform duration-300 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          style={{ width: 46, height: 46 }}
        >
          {/* attract pulse — a soft expanding ring that draws the eye while the
              orb is resting + unopened. Stops once she's open (she's busy then).
              Pure CSS, reduced-motion safe (the keyframe is gated below). */}
          {!open && (
            <span
              aria-hidden
              className="vera-attract pointer-events-none absolute inset-0 rounded-full"
            />
          )}
          <VeraMark size={46} active phase={phase} level={level} />
        </button>

        <style>{`
          .vera-attract {
            box-shadow: 0 0 0 0 color-mix(in oklch, var(--accent) 55%, transparent);
            animation: vera-attract-pulse 2.8s cubic-bezier(.16,1,.3,1) infinite;
          }
          @keyframes vera-attract-pulse {
            0%   { box-shadow: 0 0 0 0 color-mix(in oklch, var(--accent) 50%, transparent); }
            70%  { box-shadow: 0 0 0 12px color-mix(in oklch, var(--accent) 0%, transparent); }
            100% { box-shadow: 0 0 0 0 color-mix(in oklch, var(--accent) 0%, transparent); }
          }
          @media (prefers-reduced-motion: reduce) {
            .vera-attract { animation: none; }
          }
        `}</style>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-20 right-5 z-[60] w-[min(92vw,340px)] overflow-hidden rounded-2xl border border-border bg-background/95 shadow-2xl backdrop-blur-xl"
          >
            {/* header */}
            <div className="flex items-center gap-2.5 border-b border-border/60 px-4 py-3">
              <VeraMark size={24} active phase={phase} level={level} />
              <div className="leading-tight flex-1">
                <div className="text-[13px] font-semibold">Vera</div>
                <div className="font-mono text-[9px] tracking-[0.18em] uppercase text-muted-foreground">
                  your guide · on-device
                </div>
              </div>
              {/* voice toggle — speak answers in Vera's real on-device voice
                  (same Kokoro voice as the big orb). Opt-in; off by default. */}
              <button
                onClick={() => {
                  const next = !sound
                  setSound(next)
                  if (next) { voice.unlock(); voice.preload() } else voice.stop()
                }}
                data-cursor-hover
                aria-pressed={sound}
                title={sound
                  ? (voice.status === "loading" ? `Warming Vera's voice… ${voice.pct}%` : "Voice on — Vera speaks her answers (on-device). Click to mute.")
                  : "Turn on voice — Vera speaks her answers in her real on-device voice"}
                className={`rounded-full border px-2 py-1 font-mono text-[9px] tracking-wider transition-colors ${
                  sound ? "border-accent/60 bg-accent/15 text-foreground" : "border-border text-muted-foreground hover:border-accent/50"
                }`}
              >
                {sound ? (voice.warming || voice.status === "loading" ? "♪…" : "♪ ✓") : "♪"}
              </button>
              {/* warmer-answers toggle — opt-in on-device model */}
              {webgpu.current && (
                <button
                  onClick={() => (llmOn ? setLlmOn(false) : enableLLM())}
                  data-cursor-hover
                  aria-pressed={llmOn}
                  title={
                    llmOn
                      ? "On-device AI on — answers phrased by a tiny model in your browser"
                      : "Turn on warmer answers (a tiny AI runs on your device, ~380 MB first load)"
                  }
                  className={`rounded-full border px-2 py-1 font-mono text-[9px] tracking-wider transition-colors ${
                    llmOn
                      ? "border-accent/60 bg-accent/15 text-foreground"
                      : "border-border text-muted-foreground hover:border-accent/50"
                  }`}
                >
                  {llmReady ? "AI ✓" : llmOn ? "AI…" : "AI"}
                </button>
              )}
            </div>

            {/* messages */}
            <div ref={scrollRef} className="max-h-[46vh] space-y-2.5 overflow-y-auto px-4 py-3.5">
              {msgs.map((m, i) => (
                <div key={i} className={m.role === "you" ? "text-right" : "text-left"}>
                  <span
                    className={
                      m.role === "you"
                        ? "inline-block rounded-2xl bg-accent/15 px-3 py-1.5 text-[13px]"
                        : "inline-block rounded-2xl text-[13px] leading-relaxed text-foreground/90"
                    }
                  >
                    {m.role === "vera" ? renderBold(m.text) : m.text}
                  </span>
                  {/* leave-a-note: a solid 'Send this to Ankur ✉' that opens the
                      visitor's own email, pre-filled. Prominent (accent fill). */}
                  {m.note && (
                    <div className="mt-2">
                      <a
                        href={m.note}
                        data-cursor-hover
                        className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 text-[12px] font-semibold text-accent-foreground hover:brightness-110 transition"
                      >
                        {m.cta ?? "Send this to Ankur ✉"}
                      </a>
                    </div>
                  )}
                  {m.href && m.text && !m.note && (
                    <div className="mt-1.5">
                      <a
                        href={m.href}
                        data-cursor-hover
                        {...(m.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        className="inline-flex items-center gap-1 rounded-full border border-accent/40 bg-accent/10 px-2.5 py-1 text-[11px] font-medium text-foreground hover:border-accent transition-colors"
                      >
                        {m.cta ?? "Open"} →
                      </a>
                    </div>
                  )}
                  {/* follow-up chips — real next taps, so the guide invites more.
                      `send` chips run a canned command through Vera; `href` chips
                      navigate (anchors route to /#id from any page). Sized to tap. */}
                  {m.followups && m.text && m.followups.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {m.followups.map((f, fi) =>
                        f.send ? (
                          <button
                            key={fi}
                            type="button"
                            data-cursor-hover
                            onClick={() => sendText(f.send!)}
                            className="inline-flex items-center rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-foreground/80 hover:border-accent/60 hover:text-foreground transition-colors"
                          >
                            {f.label}
                          </button>
                        ) : (
                          <a
                            key={fi}
                            href={f.href}
                            data-cursor-hover
                            onClick={(e) => {
                              // same-site anchors: close the panel and let the browser route.
                              if (f.href && f.href.startsWith("/#")) setOpen(false)
                            }}
                            {...(f.href?.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                            className="inline-flex items-center rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-foreground/80 hover:border-accent/60 hover:text-foreground transition-colors"
                          >
                            {f.label}
                          </a>
                        ),
                      )}
                    </div>
                  )}
                </div>
              ))}
              {/* model download progress (first opt-in only) */}
              {llmProgress && (
                <div className="text-left">
                  <span className="inline-block rounded-2xl font-mono text-[10px] text-muted-foreground">
                    loading on-device AI… {Math.round((llmProgress.progress || 0) * 100)}%
                  </span>
                </div>
              )}
              {thinking && (
                <div className="text-left" aria-label="thinking">
                  <span className="inline-flex items-center gap-1 rounded-2xl px-1 py-1.5">
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className="inline-block h-1.5 w-1.5 rounded-full bg-accent/70 animate-pulse"
                        style={{ animationDelay: `${i * 160}ms` }}
                      />
                    ))}
                  </span>
                </div>
              )}
            </div>

            {/* input */}
            <form onSubmit={send} className="flex gap-2 border-t border-border/60 p-3">
              <input
                ref={inputRef}
                value={typed}
                onChange={(e) => {
                  setTyped(e.target.value)
                  // orb listens while you type, settles when the field is empty
                  if (phase === "idle" || phase === "listening")
                    setPhase(e.target.value ? "listening" : "idle")
                }}
                placeholder="Ask Vera anything…"
                className="flex-1 rounded-full border border-border bg-background px-3.5 py-2 text-[13px] focus:outline-none focus:border-accent/60"
              />
              <button
                type="submit"
                data-cursor-hover
                className="rounded-full bg-accent px-3.5 py-2 text-[13px] font-medium text-accent-foreground hover:brightness-110 transition"
              >
                Ask
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
