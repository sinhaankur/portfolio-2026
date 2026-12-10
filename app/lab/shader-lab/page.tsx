import type { Metadata } from "next"
import Link from "next/link"
import { canonicalPath } from "@/lib/seo"
import {
  CaseStudyLayout,
  CaseSectionHeading,
  CaseProse,
} from "@/components/case-study/case-study-layout"
import { ShaderLabEmbed } from "@/components/diya/shader-lab-embed"

export const metadata: Metadata = {
  ...canonicalPath("/lab/shader-lab"),
  title: "First fragment shader — a program per pixel",
  description:
    "Phase 2 of a real-time WebGL path: the first fragment shader. A tiny GPU program that runs once per pixel to paint an animated warm glow that follows your mouse. The foundation of every post-processing effect.",
  // Exploration sketch — keep it out of search + the live site map.
  robots: { index: false, follow: false },
}

export default function ShaderLabPage() {
  return (
    <CaseStudyLayout
      eyebrow="Lab · WebGL craft · Phase 2"
      title="Your first fragment shader — a program that runs once per pixel."
      subtitle="Shaders are the skill the whole roadmap hangs on. This is the smallest real one: a warm glow, painted on the GPU, that follows your mouse and breathes with time."
      period="2026"
      role="Interactive · GLSL · learning in public"
      tags={["GLSL", "Shaders", "three.js", "WebGL", "Learning"]}
      backTo={{ label: "Back to the Lab", href: "/lab" }}
      intro={
        <p>
          After the{" "}
          <Link href="/lab/diya-journey" className="text-accent hover:underline">scroll-camera journey</Link>
          , this is the next rung — and the most important one. A{" "}
          <strong>fragment shader</strong> is a tiny program the GPU runs{" "}
          <em>once for every pixel on screen, all at the same time</em>. Move your
          mouse over the frame below: the glow is computed per-pixel from the
          distance to your cursor. Every transition, frost, and glitch effect later
          is just a more elaborate version of this.
        </p>
      }
    >
      <section className="not-prose my-8">
        <ShaderLabEmbed />
      </section>

      <CaseSectionHeading>The three ideas to take away</CaseSectionHeading>
      <CaseProse>
        <ul>
          <li>
            <strong>Per-pixel, in parallel.</strong> You don&apos;t loop over pixels —
            you write the rule for <em>one</em> pixel, and the GPU runs it on millions
            at once. That&apos;s why it&apos;s fast.
          </li>
          <li>
            <strong>Uniforms are the bridge.</strong> JS passes in values (here{" "}
            <code>uTime</code> and <code>uMouse</code>) that the shader reads every
            frame. That&apos;s how you animate and interact.
          </li>
          <li>
            <strong><code>smoothstep</code> and <code>mix</code> are the workhorses.</strong>{" "}
            <code>smoothstep</code> makes soft masks; <code>mix</code> blends colors.
            Nearly every effect is built from these two.
          </li>
        </ul>
        <p>
          Next in the roadmap: noise and <code>fbm</code> (the texture behind frost
          and fog), then a full-screen post-processing pass that blends two scenes.
        </p>
      </CaseProse>
    </CaseStudyLayout>
  )
}
