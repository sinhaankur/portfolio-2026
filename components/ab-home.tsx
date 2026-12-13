"use client"

/**
 * AbHome — the home side of the A/B test (current home vs. the interactive
 * world portfolio at /world). Invisible; mounted once on the home page.
 *
 * - Assigns the visitor a sticky variant and, IF the live split is on, routes a
 *   'world'-bucketed visitor to /world (once per session, with an escape hatch:
 *   ?ab=home forces the current home and remembers nothing).
 * - Otherwise it just instruments THIS page as the 'home' variant — recording
 *   view, scroll depth, dwell, and clicks to work/contact — so engagement can be
 *   compared. The split stays OFF (AB_LIVE=false) until you turn it on, so the
 *   home you like is unchanged by default.
 *
 * All local, no external calls. See lib/ab-home.ts.
 */

import { useEffect } from "react"
import { getVariant, abLive, instrumentPage, recordAbEvent } from "@/lib/ab-home"

const SENT_KEY = "ab-home:sent-to-world"

export function AbHome() {
  useEffect(() => {
    let cleanup = () => {}
    try {
      const variant = getVariant()
      const forcedHome = new URLSearchParams(location.search).get("ab") === "home"

      // live split: a 'world' visitor is sent to the world portfolio, once per session
      if (!forcedHome && abLive() && variant === "world") {
        let already = false
        try { already = sessionStorage.getItem(SENT_KEY) === "1" } catch {}
        if (!already) {
          try { sessionStorage.setItem(SENT_KEY, "1") } catch {}
          recordAbEvent("world", "view", undefined, "redirect")
          window.location.replace("/world")
          return
        }
      }

      // otherwise, this visitor experiences the current home — instrument it
      cleanup = instrumentPage("home")
    } catch {}
    return () => cleanup()
  }, [])

  return null
}
