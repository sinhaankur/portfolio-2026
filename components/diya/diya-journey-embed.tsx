"use client"

// Client boundary for the scroll-camera journey (WebGL is client-only; required
// for static export).

import dynamic from "next/dynamic"

const DiyaJourneyViz = dynamic(
  () => import("./diya-journey-viz").then((m) => ({ default: m.DiyaJourneyViz })),
  {
    ssr: false,
    loading: () => (
      <div className="h-[80vh] w-full rounded-2xl border border-border bg-gradient-to-b from-[#0a0710] to-[#05040a] grid place-items-center">
        <span className="font-mono text-[11px] tracking-widest uppercase text-foreground/40">
          lighting the journey…
        </span>
      </div>
    ),
  },
)

export function DiyaJourneyEmbed() {
  return <DiyaJourneyViz />
}
