import type { MetadataRoute } from "next"
import { SHORT_POSTS } from "@/lib/writing-posts"

// Required for `output: "export"` — tells Next.js to render this at build time.
export const dynamic = "force-static"

const SITE_URL = "https://www.sinhaankur.com"

/**
 * Static sitemap.
 *
 * Routes are hand-listed because the site uses Next.js's static export
 * (`output: "export"`); dynamic discovery via filesystem walking is unnecessary
 * for a portfolio of this size and would only add a moving part.
 *
 * Update this list when you add a new top-level route.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date()

  const routes: { path: string; priority: number; changeFrequency: "monthly" | "weekly" }[] = [
    { path: "/",                  priority: 1.0, changeFrequency: "monthly" },
    { path: "/about",             priority: 0.7, changeFrequency: "monthly" },
    { path: "/world",             priority: 0.7, changeFrequency: "monthly" },
    { path: "/lab",               priority: 0.9, changeFrequency: "weekly"  },
    { path: "/lab/unhosted",      priority: 0.9, changeFrequency: "weekly"  },
    { path: "/lab/cognitive-twin",priority: 0.8, changeFrequency: "weekly"  },
    { path: "/lab/cognitive-twin/brain", priority: 0.6, changeFrequency: "monthly" },
    { path: "/works/oracle",      priority: 0.8, changeFrequency: "monthly" },
    { path: "/works/deloitte",    priority: 0.8, changeFrequency: "monthly" },
    { path: "/works/snowtint",    priority: 0.8, changeFrequency: "monthly" },
    { path: "/works/rage",        priority: 0.8, changeFrequency: "monthly" },
    { path: "/lab/celestial",     priority: 0.8, changeFrequency: "monthly" },
    { path: "/lab/terrain",       priority: 0.8, changeFrequency: "monthly" },
    { path: "/reference/spacecraft", priority: 0.7, changeFrequency: "monthly" },
    { path: "/reference/satellites", priority: 0.7, changeFrequency: "weekly" },
    { path: "/lab/big-bang",      priority: 0.7, changeFrequency: "monthly" },
    { path: "/lab/brainrot",      priority: 0.6, changeFrequency: "monthly" },
    { path: "/lab/usability-engine", priority: 0.7, changeFrequency: "monthly" },
    { path: "/lab/optical-flow",  priority: 0.7, changeFrequency: "monthly" },
        { path: "/lab/math",          priority: 0.8, changeFrequency: "monthly" },
{ path: "/lab/pi",            priority: 0.7, changeFrequency: "monthly" },
    { path: "/lab/euler",         priority: 0.7, changeFrequency: "monthly" },
    { path: "/lab/fourier",       priority: 0.7, changeFrequency: "monthly" },
    { path: "/lab/golden-ratio",  priority: 0.7, changeFrequency: "monthly" },
    { path: "/lab/pythagoras",    priority: 0.7, changeFrequency: "monthly" },
    { path: "/lab/bell-curve",    priority: 0.7, changeFrequency: "monthly" },
    { path: "/lab/logarithms",    priority: 0.7, changeFrequency: "monthly" },
    { path: "/lab/wave",          priority: 0.6, changeFrequency: "monthly" },
    { path: "/lab/mars-hawc",     priority: 0.7, changeFrequency: "monthly" },
    // /lab/helion-drift route removed 2026-10-12 (hidden while its rendering is improved).
    { path: "/lab/firmament",     priority: 0.6, changeFrequency: "monthly" },
    { path: "/framework",         priority: 0.8, changeFrequency: "monthly" },
    { path: "/skills",            priority: 0.7, changeFrequency: "monthly" },
    { path: "/library",           priority: 0.7, changeFrequency: "monthly" },
    { path: "/writing",           priority: 0.7, changeFrequency: "weekly"  },
    { path: "/writing/universe-engine", priority: 0.7, changeFrequency: "monthly" },
    { path: "/writing/how-its-built", priority: 0.6, changeFrequency: "monthly" },
    { path: "/usability",         priority: 0.6, changeFrequency: "monthly" },
    { path: "/upcoming",          priority: 0.5, changeFrequency: "weekly"  },
    { path: "/photos",            priority: 0.5, changeFrequency: "monthly" },
    { path: "/ar",                priority: 0.6, changeFrequency: "monthly" },
    { path: "/ja",                priority: 0.6, changeFrequency: "monthly" },
    { path: "/ko",                priority: 0.6, changeFrequency: "monthly" },
    { path: "/zh",                priority: 0.6, changeFrequency: "monthly" },
    { path: "/es",                priority: 0.6, changeFrequency: "monthly" },
    { path: "/fr",                priority: 0.6, changeFrequency: "monthly" },
    { path: "/de",                priority: 0.6, changeFrequency: "monthly" },
    { path: "/hi",                priority: 0.6, changeFrequency: "monthly" },
    { path: "/games/ritam-3d",    priority: 0.5, changeFrequency: "monthly" },
    // Bharat "Forty-two sacred places, in 3D" — indexable + full SEO (OG/Twitter
    // + JSON-LD on the page itself). Surfaced via the /lab card AND discoverable.
    { path: "/bharat/temples-3d.html", priority: 0.6, changeFrequency: "monthly" },
    // Bharat "Kailasa, Ellora: one rock, cut into a temple" — the monolith taken
    // further; self-contained real-time 3D, indexable + full SEO on the page.
    { path: "/bharat/kailasa-3d.html", priority: 0.6, changeFrequency: "monthly" },
    // Bharat monuments, each a self-contained real-time 3D page (baked models,
    // sourced measures), indexable + full SEO on the page. Surfaced via /lab.
    { path: "/bharat/sanchi-3d.html", priority: 0.6, changeFrequency: "monthly" },
    { path: "/bharat/konark-3d.html", priority: 0.6, changeFrequency: "monthly" },
    { path: "/bharat/martand-3d.html", priority: 0.6, changeFrequency: "monthly" },
    { path: "/bharat/kandariya-3d.html", priority: 0.6, changeFrequency: "monthly" },
    { path: "/bharat/brihadisvara-3d.html", priority: 0.6, changeFrequency: "monthly" },
    { path: "/bharat/bamiyan-3d.html", priority: 0.6, changeFrequency: "monthly" },
    { path: "/bharat/bhojpur-3d.html", priority: 0.6, changeFrequency: "monthly" },
    { path: "/systems", priority: 0.4, changeFrequency: "monthly" },
    { path: "/solar/", priority: 0.5, changeFrequency: "monthly" },
    { path: "/universe-engine/math", priority: 0.6, changeFrequency: "monthly" },
    { path: "/academic/p2p-streaming", priority: 0.4, changeFrequency: "monthly" },
    { path: "/academic/rubik-cube", priority: 0.4, changeFrequency: "monthly" },
    { path: "/academic/rubik-cube-graph", priority: 0.5, changeFrequency: "monthly" },
    { path: "/references",        priority: 0.5, changeFrequency: "monthly" },
    { path: "/dna",               priority: 0.6, changeFrequency: "monthly" },
    { path: "/dna/databases",     priority: 0.4, changeFrequency: "monthly" },
    { path: "/dna/tools",         priority: 0.4, changeFrequency: "monthly" },
    { path: "/dna/how-it-works",  priority: 0.5, changeFrequency: "monthly" },
    { path: "/sky",               priority: 0.5, changeFrequency: "monthly" },
    { path: "/waves",             priority: 0.6, changeFrequency: "monthly" },
    { path: "/waves/math",        priority: 0.6, changeFrequency: "monthly" },
    { path: "/rag",               priority: 0.6, changeFrequency: "monthly" },
    { path: "/rag/vera",          priority: 0.6, changeFrequency: "monthly" },
    { path: "/llm",               priority: 0.6, changeFrequency: "monthly" },
    { path: "/math",              priority: 0.7, changeFrequency: "monthly" },
    { path: "/earth",             priority: 0.7, changeFrequency: "monthly" },
    // Family pages — indexable by design (linked from /about); /family itself is noindex.
    { path: "/dr-randhir-sinha",  priority: 0.5, changeFrequency: "monthly" },
    { path: "/vera",              priority: 0.4, changeFrequency: "monthly" },
    // Short posts are generated from lib/writing-posts.ts — kept in sync here.
    ...SHORT_POSTS.map((p) => ({
      path: `/writing/${p.slug}`,
      priority: 0.6,
      changeFrequency: "monthly" as const,
    })),
  ]

  // Emit trailing slashes to match `trailingSlash: true` (and the per-page
  // canonicals). Without this, Google requests the slash-less sitemap URL, hits
  // a 301 → trailing-slash URL, and excludes it as "Page with redirect" — which
  // is exactly what kept these pages out of the index.
  const withSlash = (p: string) => (p === "/" || p.endsWith("/") ? p : `${p}/`)

  return routes.map(({ path, priority, changeFrequency }) => ({
    url: `${SITE_URL}${withSlash(path)}`,
    lastModified,
    changeFrequency,
    priority,
  }))
}
