"use client"

import { useState, useEffect } from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { Download } from "lucide-react"
import { LiveStatus } from "./live-status"
import { ReportBug } from "./report-bug"
import { mailto, email } from "@/lib/obfuscated-email"

// SignalTuner (the contact widget) pulls in framer-motion — but it only renders
// in the contact section, which pages can hide (hideContact). Lazy-load it so
// tribute/hub pages that use <Footer hideContact> don't ship its bundle.
const SignalTuner = dynamic(
  () => import("./signal-tuner").then((m) => m.SignalTuner),
  { ssr: false, loading: () => <div className="h-40" aria-hidden /> },
)

// Baked at build time via next.config (NEXT_PUBLIC_BUILD_TIME). Falls back to
// now in dev. Reflects each deploy, not the visitor's clock.
const BUILD_TIME = process.env.NEXT_PUBLIC_BUILD_TIME || new Date().toISOString()

/* ── FooterSky — the quiet night sky behind the contact section ──────────
   House rule holds even for decoration: REAL data. The asterism is the Big
   Dipper plotted from the seven stars' actual J2000 RA/Dec (gnomonic-ish
   flat projection), dot radius following real apparent magnitude — Alioth
   and Dubhe largest, Megrez (3.3ᵐ) smallest. The same asterism the Universe
   Engine draws overhead in the hero.

   Star specks are positioned by a pure function of their index (no
   Math.random in render — build HTML and client hydration must agree, see
   the #418 note by the deploy date below). Twinkle is CSS-only and wrapped
   in prefers-reduced-motion. */
const DIPPER_STARS: Array<{ x: number; y: number; r: number; name: string }> = [
  { x: 12.1, y: 9.7, r: 1.25, name: "Dubhe" },   // α UMa · 1.79ᵐ
  { x: 11.1, y: 28.0, r: 1.05, name: "Merak" },  // β UMa · 2.34ᵐ
  { x: 35.9, y: 37.1, r: 1.0, name: "Phecda" },  // γ UMa · 2.41ᵐ
  { x: 46.1, y: 25.8, r: 0.8, name: "Megrez" },  // δ UMa · 3.32ᵐ
  { x: 64.5, y: 29.4, r: 1.3, name: "Alioth" },  // ε UMa · 1.76ᵐ
  { x: 78.8, y: 32.9, r: 1.1, name: "Mizar" },   // ζ UMa · 2.23ᵐ
  { x: 90.0, y: 52.0, r: 1.2, name: "Alkaid" },  // η UMa · 1.86ᵐ
]
const DIPPER_LINES: Array<[number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 0], // the bowl
  [3, 4], [4, 5], [5, 6],         // the handle
]
const SPECK_COUNT = 22

function FooterSky() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 text-foreground">
      {/* drifting specks — deterministic positions from the index */}
      <div className="absolute inset-0 opacity-50">
        {Array.from({ length: SPECK_COUNT }, (_, i) => {
          const x = ((i * 47 + 11) % 100)
          const y = ((i * 29 + 13) % 97)
          const s = 1 + ((i * 7) % 3) * 0.5
          const dur = 2.6 + ((i * 13) % 5) * 0.8
          const delay = ((i * 17) % 40) / 10
          return (
            <span
              key={i}
              className="absolute rounded-full bg-current"
              style={{
                left: `${x}%`,
                top: `${y}%`,
                width: s,
                height: s,
                opacity: 0.18,
                animation: `footer-twinkle ${dur}s ease-in-out ${delay}s infinite`,
              }}
            />
          )
        })}
      </div>

      {/* the Big Dipper — top-right, faint, hairline-linked */}
      <svg
        viewBox="0 0 100 60"
        className="absolute right-4 top-8 w-36 opacity-25 md:right-16 md:top-12 md:w-56"
        fill="currentColor"
        stroke="currentColor"
      >
        {DIPPER_LINES.map(([a, b]) => (
          <line
            key={`${a}-${b}`}
            x1={DIPPER_STARS[a].x}
            y1={DIPPER_STARS[a].y}
            x2={DIPPER_STARS[b].x}
            y2={DIPPER_STARS[b].y}
            strokeWidth="0.3"
            opacity="0.5"
          />
        ))}
        {DIPPER_STARS.map((st) => (
          <circle key={st.name} cx={st.x} cy={st.y} r={st.r} stroke="none" />
        ))}
      </svg>

      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          @keyframes footer-twinkle {
            0%, 100% { opacity: 0.08; }
            50% { opacity: 0.38; }
          }
        }
      `}</style>
    </div>
  )
}

/** A footer button that clears the cache: wipes caches + storage, unregisters
 *  the service worker, then hard-reloads. The manual escape hatch for a stale
 *  deploy (the UpdateToast is the automatic prompt; this is the always-there one).
 *  Styled as a pill so it reads as an action, not a nav link. */
function ClearCacheButton() {
  const [clearing, setClearing] = useState(false)

  async function clearCache() {
    setClearing(true)
    try { localStorage.clear() } catch { /* private mode */ }
    try { sessionStorage.clear() } catch { /* */ }
    try { if (typeof caches !== "undefined") { const k = await caches.keys(); await Promise.all(k.map((n) => caches.delete(n))) } } catch { /* */ }
    try { if (navigator.serviceWorker) { const r = await navigator.serviceWorker.getRegistrations(); await Promise.all(r.map((x) => x.unregister())) } } catch { /* */ }
    const url = new URL(window.location.href)
    url.searchParams.set("fresh", Date.now().toString(36))
    window.location.replace(url.toString())
  }

  return (
    <button
      type="button"
      onClick={clearCache}
      disabled={clearing}
      data-cursor-hover
      aria-label="Clear cache and reload the latest version"
      className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/30 px-3 py-1.5 font-mono text-[10px] tracking-[0.15em] uppercase text-muted-foreground backdrop-blur-sm transition-colors hover:text-foreground hover:border-foreground/30 disabled:opacity-60"
    >
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className={`h-3 w-3 ${clearing ? "animate-spin" : ""}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21 12a9 9 0 1 1-2.64-6.36" />
        <path d="M21 3v6h-6" />
      </svg>
      {clearing ? "Clearing…" : "Clear Cache"}
    </button>
  )
}

// Simple original inline glyphs for the social links (not copyrighted logo
// assets — plain geometric marks the render treats as decorative icons).
const LINKEDIN_ICON = (
  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
    <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm6 0h3.8v1.64h.05c.53-1 1.83-2.05 3.76-2.05C20.6 8.59 22 10.3 22 13.6V21h-4v-6.4c0-1.53-.03-3.5-2.13-3.5-2.13 0-2.46 1.66-2.46 3.38V21H9V9Z" />
  </svg>
)
const DISCORD_ICON = (
  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
    <path d="M20.317 4.369A19.79 19.79 0 0 0 16.558 3c-.2.36-.43.845-.588 1.23a18.27 18.27 0 0 0-3.94 0A12.6 12.6 0 0 0 11.44 3a19.74 19.74 0 0 0-3.76 1.37C3.6 8.058 2.65 11.66 2.98 15.211a19.9 19.9 0 0 0 6.06 3.078c.49-.667.926-1.376 1.3-2.122a12.9 12.9 0 0 1-2.05-.984c.172-.126.34-.257.502-.392a14.2 14.2 0 0 0 12.02 0c.164.14.332.27.5.392-.654.386-1.34.716-2.05.985.374.745.81 1.454 1.3 2.12a19.86 19.86 0 0 0 6.06-3.077c.386-4.116-.66-7.685-2.905-10.842ZM9.68 13.037c-.955 0-1.74-.878-1.74-1.958 0-1.08.77-1.958 1.74-1.958.98 0 1.756.886 1.74 1.958 0 1.08-.77 1.958-1.74 1.958Zm4.64 0c-.955 0-1.74-.878-1.74-1.958 0-1.08.77-1.958 1.74-1.958.98 0 1.756.886 1.74 1.958 0 1.08-.76 1.958-1.74 1.958Z" />
  </svg>
)
const GITHUB_ICON = (
  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
    <path d="M12 2C6.48 2 2 6.58 2 12.25c0 4.53 2.87 8.37 6.84 9.73.5.1.68-.22.68-.49 0-.24-.01-.88-.01-1.73-2.78.62-3.37-1.37-3.37-1.37-.46-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.62.07-.62 1 .07 1.53 1.05 1.53 1.05.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.3 9.3 0 0 1 12 6.84c.85 0 1.71.12 2.51.34 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.35 4.8-4.58 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.59.69.49A10.02 10.02 0 0 0 22 12.25C22 6.58 17.52 2 12 2Z" />
  </svg>
)
const INSTAGRAM_ICON = (
  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
    <path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16Zm0 1.62c-3.15 0-3.52.01-4.76.07-1.15.05-1.77.24-2.19.41-.55.21-.94.47-1.35.88-.41.41-.67.8-.88 1.35-.17.42-.36 1.04-.41 2.19-.06 1.24-.07 1.61-.07 4.76s.01 3.52.07 4.76c.05 1.15.24 1.77.41 2.19.21.55.47.94.88 1.35.41.41.8.67 1.35.88.42.17 1.04.36 2.19.41 1.24.06 1.61.07 4.76.07s3.52-.01 4.76-.07c1.15-.05 1.77-.24 2.19-.41.55-.21.94-.47 1.35-.88.41-.41.67-.8.88-1.35.17-.42.36-1.04.41-2.19.06-1.24.07-1.61.07-4.76s-.01-3.52-.07-4.76c-.05-1.15-.24-1.77-.41-2.19a3.6 3.6 0 0 0-.88-1.35 3.6 3.6 0 0 0-1.35-.88c-.42-.17-1.04-.36-2.19-.41-1.24-.06-1.61-.07-4.76-.07Zm0 2.76a5.3 5.3 0 1 1 0 10.6 5.3 5.3 0 0 1 0-10.6Zm0 1.62a3.68 3.68 0 1 0 0 7.36 3.68 3.68 0 0 0 0-7.36Zm5.5-2.9a1.24 1.24 0 1 1 0 2.48 1.24 1.24 0 0 1 0-2.48Z" />
  </svg>
)
// Original geometric mark (a rounded screen + play triangle) — not a copyrighted
// logo asset; the render treats it as a decorative icon, matching the others.
const YOUTUBE_ICON = (
  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
    <path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h13A2.5 2.5 0 0 1 21 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 16.5v-9Zm7 1.1v6.8l5.4-3.4L10 8.6Z" />
  </svg>
)

const socials: Array<{ label: string; href: string; download?: boolean; icon?: React.ReactNode }> = [
  { label: "About", href: "/about" },
  { label: "Framework", href: "/framework" },
  { label: "Email", href: "#email" }, // real mailto assembled at runtime (anti-harvest)
  { label: "LinkedIn", href: "https://www.linkedin.com/in/sinhaankur27", icon: LINKEDIN_ICON },
  { label: "GitHub", href: "https://github.com/sinhaankur", icon: GITHUB_ICON },
  { label: "YouTube", href: "https://www.youtube.com/@sinhaankur", icon: YOUTUBE_ICON },
  { label: "Instagram", href: "https://www.instagram.com/sinhaankur", icon: INSTAGRAM_ICON },
  { label: "Discord", href: "https://discord.gg/ptbBeMKj7", icon: DISCORD_ICON },
  { label: "Writing", href: "/writing" },
  { label: "Photos", href: "/photos" },
  { label: "The Math", href: "/universe-engine/math" },
  { label: "Systems", href: "/systems" },
  { label: "Read your DNA", href: "/dna" },
  { label: "Academic", href: "/academic/p2p-streaming" },
  { label: "Resume", href: "/ankur-sinha-resume.pdf", download: true },
]

export function Footer({ hideContact = false }: { hideContact?: boolean } = {}) {
  const [time, setTime] = useState("")
  // Email assembled AFTER mount so the statically-exported HTML ships no literal
  // address for scrapers/AI crawlers to harvest (set in the effect below).
  const [mailHref, setMailHref] = useState<string | null>(null)
  const [mailAddr, setMailAddr] = useState<string | null>(null)
  useEffect(() => { setMailHref(mailto()); setMailAddr(email()) }, [])

  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      const hours = now.getHours().toString().padStart(2, "0")
      const minutes = now.getMinutes().toString().padStart(2, "0")
      setTime(`${hours}:${minutes}`)
    }

    updateTime()
    // Minute resolution — seconds add visual jitter for no benefit. Updates
    // every 30s so the displayed time is at most 30s stale.
    const interval = setInterval(updateTime, 30_000)
    return () => clearInterval(interval)
  }, [])

  return (
    <footer className="relative">
      {/* Contact section — hidden on pages that opt out (e.g. the DNA tool,
          where a 'let's collaborate' CTA is off-tone). */}
      {!hideContact && (
      <section
        id="contact"
        aria-labelledby="contact-heading"
        className="relative scroll-mt-24 overflow-hidden px-6 md:px-12 py-20 md:py-28 border-t border-border"
      >
        <FooterSky />
        <div className="relative mx-auto max-w-6xl">
          <div className="grid gap-10 md:gap-12 lg:gap-16 md:grid-cols-2 md:items-start">
            <div className="max-w-2xl">
              <p className="font-mono text-xs tracking-[0.3em] text-muted-foreground mb-4">
                08 — CONTACT
              </p>
              {/* Small celestial-atlas line-art mark — a paper plane
                  arcing across a horizon line. Encodes "outgoing
                  message" + ties back to the universe engine. */}
              <svg
                aria-hidden="true"
                viewBox="0 0 80 40"
                className="mb-6 w-16 h-8 text-accent/70"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              >
                <line x1="2" y1="34" x2="78" y2="34" strokeDasharray="1.5 2.5" />
                <polygon points="32,8 60,22 38,26" />
                <line x1="32" y1="8" x2="38" y2="26" />
                <path d="M 8 30 Q 18 24 30 22" strokeDasharray="2 2.5" />
              </svg>
              <h2
                id="contact-heading"
                className="font-display text-3xl md:text-5xl lg:text-6xl font-light tracking-[-0.01em] text-foreground"
              >
                Let's <span className="italic">collaborate</span>.
              </h2>
              <p className="mt-4 font-sans text-base md:text-lg text-foreground/75 leading-relaxed">
                Working on a hard human–AI surface, a console for operators, or
                an open-source tool that needs a designer who writes their own
                code? Open a channel.
              </p>
              <p className="mt-2 font-sans text-base md:text-lg text-foreground/60 leading-relaxed">
                Or just <span className="italic">say hi if you wanna chat</span>. 👋
              </p>

              {/* Quieter siblings below the intro — résumé + LinkedIn — so
                  they don't compete with the tuner but stay discoverable. */}
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                <a
                  href="/ankur-sinha-resume.pdf"
                  download
                  data-cursor-hover
                  aria-label="Download résumé (PDF)"
                  className="
                    inline-flex items-center gap-2.5
                    font-mono text-[11px] tracking-[0.25em] uppercase
                    text-muted-foreground hover:text-foreground
                    transition-colors duration-300
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent
                    focus-visible:ring-offset-2 focus-visible:ring-offset-background
                    rounded
                  "
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  Résumé · PDF
                </a>
                <a
                  href="https://www.linkedin.com/in/sinhaankur27"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor-hover
                  aria-label="Connect on LinkedIn"
                  className="
                    inline-flex items-center gap-2.5
                    font-mono text-[11px] tracking-[0.25em] uppercase
                    text-muted-foreground hover:text-foreground
                    transition-colors duration-300
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent
                    focus-visible:ring-offset-2 focus-visible:ring-offset-background
                    rounded
                  "
                >
                  Connect on LinkedIn ↗
                </a>
              </div>
            </div>

            <div className="md:pt-2">
              {mailAddr && <SignalTuner to={mailAddr} defaultSubject="Transmission" />}
            </div>
          </div>
        </div>
      </section>
      )}

      {/* ── Bottom bar — two quiet rows on a shared grid ──────────────────
          Row 1: identity (left) + the link set (right).
          Row 2: hairline divider, then legal (left) + place/time/deploy (right).
          Left-anchored on mobile — centred mono fragments read as scatter. */}
      {/* pb-28 on mobile clears the floating UPCOMING badge (fixed, bottom-right)
          so the meta line never sits underneath it. */}
      <div className="px-6 md:px-12 pt-10 pb-28 md:py-10 border-t border-border">
        <div className="mx-auto w-full max-w-6xl">
          <div className="flex flex-col gap-6 md:flex-row md:items-baseline md:justify-between">
            <p className="font-mono text-xs tracking-[0.3em] text-foreground">
              ANKUR SINHA
            </p>

            <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 md:justify-end md:max-w-3xl">
              {socials.map((rawLink) => {
                // The email entry gets its real mailto only AFTER mount (mailHref);
                // before that it's a harmless placeholder, so no literal address
                // ever ships in the static HTML for harvesters to grab.
                const link = rawLink.href === "#email" ? { ...rawLink, href: mailHref ?? "#" } : rawLink
                const isExternal = link.href.startsWith("http")
                const isDownload = "download" in link && link.download
                const isMailto = link.href.startsWith("mailto:")
                // Internal Next route → <Link> (prefetch + instant client nav).
                // External / mailto / download / anchor → plain <a>.
                const useLink = !isExternal && !isDownload && !isMailto && link.href.startsWith("/") && !link.href.includes(".html")
                const cls = `
                        relative inline-flex min-h-11 items-center font-mono text-xs tracking-widest
                        text-muted-foreground hover:text-foreground
                        transition-colors duration-300
                        after:absolute after:bottom-2 after:left-0 after:h-px after:w-full
                        after:origin-left after:scale-x-0 after:bg-accent
                        after:transition-transform after:duration-300 after:ease-out
                        hover:after:scale-x-100
                        focus-visible:outline-none
                        focus-visible:ring-2 focus-visible:ring-accent
                        focus-visible:ring-offset-2 focus-visible:ring-offset-background
                        rounded
                      `
                const label = isExternal ? `${link.label} — opens in a new tab` : isDownload ? `Download ${link.label}` : link.label
                return (
                  <li key={link.label}>
                    {useLink ? (
                      <Link href={link.href} data-cursor-hover aria-label={label} className={cls}>
                        {link.icon && <span className="mr-1.5 inline-flex">{link.icon}</span>}
                        {link.label.toUpperCase()}
                      </Link>
                    ) : (
                      <a
                        href={link.href}
                        {...(isExternal ? { target: "_blank", rel: "noreferrer noopener" } : {})}
                        {...(isDownload ? { download: true } : {})}
                        data-cursor-hover
                        aria-label={label}
                        className={cls}
                      >
                        {link.icon && <span className="mr-1.5 inline-flex">{link.icon}</span>}
                        {link.label.toUpperCase()}
                      </a>
                    )}
                  </li>
                )
              })}
              <li>
                <ReportBug area="Website" />
              </li>
              <li>
                <ClearCacheButton />
              </li>
            </ul>
          </div>

          <div
            className="
              mt-8 pt-6 border-t border-border/60
              flex flex-col gap-2.5 md:flex-row md:items-baseline md:justify-between
              font-mono text-[11px] tracking-[0.16em] text-muted-foreground
            "
          >
            {/* Legal — the license file is one click away from the claim. */}
            <p>
              {/* Build-time UTC year, not the visitor's clock — same hydration
                  rule as the deploy date below (see #418 note). */}
              © {new Date(BUILD_TIME).getUTCFullYear()} Ankur Sinha ·{" "}
              <a
                href="https://github.com/sinhaankur/portfolio-2026/blob/main/LICENSE"
                target="_blank"
                rel="noreferrer noopener"
                data-cursor-hover
                className="
                  hover:text-foreground transition-colors duration-200
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent
                  focus-visible:ring-offset-2 focus-visible:ring-offset-background
                  rounded
                "
                aria-label="License — all rights reserved (opens on GitHub)"
              >
                All rights reserved
              </a>
            </p>

            {/* Place + live local time + deploy date + live status, one quiet line. */}
            <p className="tabular-nums flex flex-wrap items-center gap-x-2">
              <LiveStatus />
              <span aria-hidden className="text-border">·</span>
              Toronto ·{" "}
              <time aria-live="off">{time}</time> local · Updated{" "}
              <time dateTime={BUILD_TIME}>
                {/* Pinned to UTC: the CI server bakes this string into the HTML
                    in UTC, so letting the browser re-render it in the visitor's
                    timezone flips the date across midnight → React hydration
                    error #418 on every page. One timezone, one truth. */}
                {new Date(BUILD_TIME).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                  timeZone: "UTC",
                })}
              </time>
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
