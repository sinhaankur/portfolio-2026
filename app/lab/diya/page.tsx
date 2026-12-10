import type { Metadata } from "next"
import { canonicalPath } from "@/lib/seo"
import {
  CaseStudyLayout,
  CaseSectionHeading,
  CaseProse,
} from "@/components/case-study/case-study-layout"
import { DiyaEmbed } from "@/components/diya/diya-embed"

export const metadata: Metadata = {
  ...canonicalPath("/lab/diya"),
  title: "A diya, in 3D — Blender to the browser",
  description:
    "A real clay Diwali lamp modelled in Blender, exported as a Draco-compressed glTF (105 KB) and rendered live with three.js. Drag to rotate it 360°. The first rung of a WebGL-craft learning path.",
  // Exploration sketch — keep it out of search + the live site map.
  robots: { index: false, follow: false },
}

export default function DiyaPage() {
  return (
    <CaseStudyLayout
      eyebrow="Lab · WebGL craft"
      title="A diya, in 3D — from Blender to the browser."
      subtitle="A real clay lamp, modelled, lit, and exported as a tiny compressed glTF — then rendered live in your browser. Drag to turn it."
      period="2026"
      role="Interactive · real-time 3D"
      tags={["Blender", "three.js", "glTF", "WebGL", "Diwali"]}
      backTo={{ label: "Back to the Lab", href: "/lab" }}
      intro={
        <p>
          The lamp below isn&apos;t an image — it&apos;s a 3D model running in
          real time. It was shaped in Blender (a lathe-turned clay bowl, a wick,
          an emissive flame), then exported as a Draco-compressed glTF that&apos;s
          only <strong>105&nbsp;KB</strong> — smaller than most photos on the web.
          Grab it and spin.
        </p>
      }
    >
      <section className="not-prose my-8">
        <DiyaEmbed />
      </section>

      <CaseSectionHeading>Why this matters</CaseSectionHeading>
      <CaseProse>
        <p>
          This is the first step of a longer craft: the pipeline that studios like{" "}
          <em>abeto</em> use for award-winning real-time sites — model in Blender,
          compress hard for the web, render with custom lighting in three.js. Get
          this right, and everything after (scroll-driven camera journeys, GPU
          particle fields, cinematic post-processing) stands on the same footing.
        </p>
      </CaseProse>
    </CaseStudyLayout>
  )
}
