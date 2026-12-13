import type { Metadata } from "next"

// /ab is a local, you-only A/B results view (reads localStorage on your device).
// Keep it out of the index — it's not public content.
export const metadata: Metadata = {
  title: "A/B results",
  robots: { index: false, follow: false },
}

export default function AbLayout({ children }: { children: React.ReactNode }) {
  return children
}
