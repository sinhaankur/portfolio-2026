import type { Metadata } from "next"
import Link from "next/link"
import { canonicalPath } from "@/lib/seo"
import {
  CaseStudyLayout,
  CaseSectionHeading,
  CaseProse,
} from "@/components/case-study/case-study-layout"
import { DiyaJourneyEmbed } from "@/components/diya/diya-journey-embed"

export const metadata: Metadata = {
  ...canonicalPath("/lab/diya-journey"),
  title: "Scroll-camera journey — the igloo.inc backbone",
  description:
    "Phase 1 of a real-time WebGL learning path: a scroll-driven camera that flies through a 3D scene past three diyas. Smooth-scrolled and damped, built with three.js + drei ScrollControls — the mechanic every scroll experience is built on.",
  // Exploration sketch — keep it out of search + the live site map.
  robots: { index: false, follow: false },
}

export default function DiyaJourneyPage() {
  return (
    <CaseStudyLayout
      eyebrow="Lab · WebGL craft · Phase 1"
      title="A scroll-camera journey — the backbone of a scroll experience."
      subtitle="Scroll, and the camera travels through the scene. This one small mechanic is what igloo.inc and every award-winning scroll site are built on."
      period="2026"
      role="Interactive · real-time 3D · learning in public"
      tags={["three.js", "drei", "ScrollControls", "WebGL", "Learning"]}
      backTo={{ label: "Back to the Lab", href: "/lab" }}
      intro={
        <p>
          This reuses the{" "}
          <Link href="/lab/diya" className="text-accent hover:underline">3D diya</Link>{" "}
          from the last step — but now there are three of them, and{" "}
          <strong>scrolling flies the camera past them</strong>. It&apos;s the first
          rung of a 16-week path toward igloo.inc-caliber real-time WebGL: get the
          camera-on-scroll working first, then everything else (shaders, particles,
          ice) assembles onto it. Scroll inside the frame below.
        </p>
      }
    >
      <section className="not-prose my-8">
        <DiyaJourneyEmbed />
      </section>

      <CaseSectionHeading>How it works</CaseSectionHeading>
      <CaseProse>
        <p>
          A <code>&lt;ScrollControls&gt;</code> wrapper turns the page scroll into a
          value from 0 to 1. Every frame, the camera reads that value and moves
          between waypoints — eased with a smoothstep so it never feels mechanical —
          while looking at a target that travels down the line of diyas. The damping
          is the smooth, weighty feel; the next step is to swap the straight
          waypoints for a real <code>CatmullRomCurve3</code> spline so the camera
          banks through curves.
        </p>
        <p>
          That&apos;s the whole trick behind a scroll experience: the content lives
          in 3D space, and scrolling is just a dial that drives the camera through
          it.
        </p>
      </CaseProse>
    </CaseStudyLayout>
  )
}
