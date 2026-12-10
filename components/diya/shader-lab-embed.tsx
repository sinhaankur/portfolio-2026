"use client"

import dynamic from "next/dynamic"

const ShaderLabViz = dynamic(
  () => import("./shader-lab-viz").then((m) => ({ default: m.ShaderLabViz })),
  {
    ssr: false,
    loading: () => (
      <div className="aspect-square sm:aspect-[16/9] w-full rounded-2xl border border-border bg-black grid place-items-center">
        <span className="font-mono text-[11px] tracking-widest uppercase text-foreground/40">
          compiling the shader…
        </span>
      </div>
    ),
  },
)

export function ShaderLabEmbed() {
  return <ShaderLabViz />
}
