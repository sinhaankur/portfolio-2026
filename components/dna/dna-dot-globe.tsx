"use client"

/**
 * DnaDotGlobe — the designed dot-matrix globe (from the "Read your DNA" design
 * board), ported to React.
 *
 * A single orthographic hemisphere centred on Africa/Eurasia: ~2,900 land dots,
 * a graticule, the shared out-of-Africa origin, and the early migration routes
 * drawn as marching dotted great-circles — all as inline SVG so it recolours for
 * light/dark from the theme (no two 240 KB image files) and stays static-export
 * safe. The geometry (dots + route paths + marker %-positions) is the design's
 * own, loaded once from /dna/migration-globe.json only when this mounts.
 *
 * Honest framing, same as the section: markers the user CARRIES are filled +
 * labelled "you carry …"; the rest are hollow + "not in your file · shown for
 * contrast". This is the STORY the variants trace — heritage — not a percentage.
 */

import { useEffect, useState } from "react"

type GlobeData = {
  size: number
  sphere: { cx: number; cy: number; r: number }
  graticule: string
  dots: [number, number, number, number][] // cx, cy, r, opacity
  routes: string[] // SVG path d
  markers: Record<string, [number, number, number, number]> // x, y, x%, y%
}

/** Which design marker each in-tool gene lights up, + its place label + source. */
export type GlobeMarker = {
  /** key into GlobeData.markers */
  at: "origin" | "lct" | "herc2" | "edar" | "sahul"
  label: string
  /** true when the user carries the variant (filled); false = contrast (hollow). */
  carried: boolean
  /** chip offset side so labels don't collide with the sphere edge. */
  side?: "right" | "left" | "below"
}

export function DnaDotGlobe({ markers }: { markers: GlobeMarker[] }) {
  const [g, setG] = useState<GlobeData | null>(null)
  useEffect(() => {
    let alive = true
    fetch(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/dna/migration-globe.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (alive && d) setG(d) })
      .catch(() => {})
    return () => { alive = false }
  }, [])

  if (!g) {
    return (
      <div className="grid aspect-square w-full place-items-center rounded-2xl border border-border bg-card/40 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
        Drawing the globe…
      </div>
    )
  }

  const S = g.size
  return (
    <div className="relative mx-auto w-full max-w-[520px]">
      <svg
        viewBox={`0 0 ${S} ${S}`}
        className="w-full select-none"
        role="img"
        aria-label="Dot-matrix globe centred on Africa and Eurasia, with early human-migration routes"
      >
        <defs>
          <radialGradient id="dna-globe-sphere" cx="0.38" cy="0.32" r="0.75">
            <stop offset="0" stopColor="var(--dna-globe-hi, #f7f7f2)" />
            <stop offset="0.6" stopColor="var(--dna-globe-mid, #efefe8)" />
            <stop offset="1" stopColor="var(--dna-globe-lo, #e4e4dc)" />
          </radialGradient>
        </defs>

        {/* sphere */}
        <circle
          cx={g.sphere.cx} cy={g.sphere.cy} r={g.sphere.r}
          fill="url(#dna-globe-sphere)"
          stroke="var(--dna-globe-ring, #c9c9c1)" strokeWidth={1}
        />
        {/* graticule */}
        {g.graticule && (
          <path d={g.graticule} fill="none" stroke="var(--dna-globe-grat, #dcdcd5)" strokeWidth={0.6} />
        )}
        {/* land dots */}
        <g fill="var(--dna-globe-dot, #2a2925)">
          {g.dots.map(([x, y, r, o], i) => (
            <circle key={i} cx={x} cy={y} r={r} fillOpacity={o * 0.62} />
          ))}
        </g>
        {/* migration routes — marching dotted great-circles */}
        <g fill="none" stroke="var(--dna-globe-route, #4a4a45)" strokeWidth={1.4} strokeLinecap="round">
          {g.routes.map((d, i) => (
            <path
              key={i} d={d} strokeOpacity={0.65} strokeDasharray="1.5 5"
              className="motion-safe:animate-[dna-globe-march_2.4s_linear_infinite]"
              style={{ animationDelay: `${i * 300}ms` }}
            />
          ))}
        </g>
        {/* markers */}
        {markers.map((m, i) => {
          const pos = g.markers[m.at]
          if (!pos) return null
          const [x, y] = pos
          return (
            <g key={m.at + i}>
              {m.carried && (
                <circle cx={x} cy={y} r={9} fill="none" stroke="var(--dna-accent, #cf9a2c)" strokeOpacity={0.4}
                  className="motion-safe:animate-[dna-globe-pulse_2.6s_ease-out_infinite]" style={{ animationDelay: `${i * 200}ms` }} />
              )}
              <circle
                cx={x} cy={y} r={m.carried ? 4.5 : 4}
                fill={m.carried ? "var(--dna-accent, #cf9a2c)" : "none"}
                stroke={m.carried ? "none" : "var(--dna-globe-route, #4a4a45)"}
                strokeWidth={m.carried ? 0 : 1.6}
              />
            </g>
          )
        })}
      </svg>

      {/* marker chips, positioned by the design's %-coords */}
      {markers.map((m, i) => {
        const pos = g.markers[m.at]
        if (!pos) return null
        const [, , xp, yp] = pos
        const side = m.side ?? "right"
        const style: React.CSSProperties =
          side === "below"
            ? { left: `${xp}%`, top: `calc(${yp}% + 14px)`, transform: "translateX(-50%)" }
            : side === "left"
            ? { left: `calc(${xp}% - 12px)`, top: `${yp}%`, transform: "translate(-100%, -50%)" }
            : { left: `calc(${xp}% + 12px)`, top: `${yp}%`, transform: "translateY(-50%)" }
        return (
          <span
            key={m.at + "chip" + i}
            className={`pointer-events-none absolute inline-flex items-center rounded-full border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.1em] whitespace-nowrap ${
              m.carried
                ? "border-accent/40 bg-accent/10 text-foreground"
                : "border-border bg-background/70 text-muted-foreground"
            }`}
            style={style}
          >
            {m.label}
          </span>
        )
      })}
    </div>
  )
}
