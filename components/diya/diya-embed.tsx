"use client"

// Client boundary for the 3D diya (WebGL canvas is client-only; required for the
// site's static export).

import dynamic from "next/dynamic"

const DiyaViz = dynamic(
  () => import("./diya-viz").then((m) => ({ default: m.DiyaViz })),
  {
    ssr: false,
    loading: () => (
      <div className="w-full aspect-square sm:aspect-[4/3] rounded-2xl border border-border bg-gradient-to-b from-[#120a05] to-[#05040a] grid place-items-center">
        <span className="font-mono text-[11px] tracking-widest uppercase text-foreground/40">
          lighting the diya…
        </span>
      </div>
    ),
  },
)

export function DiyaEmbed() {
  return <DiyaViz />
}
