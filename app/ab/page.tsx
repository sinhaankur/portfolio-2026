"use client"

/**
 * /ab — the local A/B results view (home vs. the /world portfolio).
 *
 * Reads the A/B engagement events out of localStorage on THIS device and shows,
 * per variant: visits, avg dwell, avg max-scroll, and click-through to work /
 * contact — so you can see which has more possible engagement. Nothing leaves
 * the browser. noindex. Also lets you flip the live split on/off and reset data.
 */

import { useEffect, useMemo, useState } from "react"
import {
  readAbEvents, clearAbEvents, abLive, AB_LIVE,
  type AbEvent, type AbVariant,
} from "@/lib/ab-home"

type Summary = {
  variant: AbVariant
  views: number
  avgDwell: number
  avgScroll: number
  clickWork: number
  clickContact: number
  engagement: number
}

function summarize(events: AbEvent[], v: AbVariant): Summary {
  const e = events.filter((x) => x.v === v)
  const views = e.filter((x) => x.k === "view").length
  const dwell = e.filter((x) => x.k === "dwell").map((x) => x.n || 0)
  const scroll = e.filter((x) => x.k === "scroll").map((x) => x.n || 0)
  const clickWork = e.filter((x) => x.k === "click-work").length
  const clickContact = e.filter((x) => x.k === "click-contact").length
  const avg = (a: number[]) => (a.length ? Math.round(a.reduce((s, n) => s + n, 0) / a.length) : 0)
  const avgDwell = avg(dwell)
  const avgScroll = avg(scroll)
  // a simple composite: dwell(s) + scroll% + weighted intent clicks, per view
  const intent = (clickWork * 3 + clickContact * 5)
  const engagement = views ? Math.round(((avgDwell + avgScroll + intent) / Math.max(views, 1)) * 10) / 10 : 0
  return { variant: v, views, avgDwell, avgScroll, clickWork, clickContact, engagement }
}

export default function AbResultsPage() {
  const [events, setEvents] = useState<AbEvent[]>([])
  const [live, setLive] = useState(false)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    setEvents(readAbEvents())
    setLive(abLive())
    const id = setInterval(() => setTick((t) => t + 1), 2000)
    return () => clearInterval(id)
  }, [])
  useEffect(() => { setEvents(readAbEvents()) }, [tick])

  const home = useMemo(() => summarize(events, "home"), [events])
  const world = useMemo(() => summarize(events, "world"), [events])
  const leader =
    home.engagement === world.engagement ? "tie"
      : home.engagement > world.engagement ? "home" : "world"

  const toggleLive = () => {
    try {
      const next = !(localStorage.getItem("ab-home:live") === "1")
      if (next) localStorage.setItem("ab-home:live", "1")
      else localStorage.removeItem("ab-home:live")
      setLive(next)
    } catch {}
  }

  const card = (s: Summary, label: string, href: string) => {
    const isLeader = leader === s.variant
    return (
      <div style={{
        flex: 1, minWidth: 240, border: "1px solid var(--border, #2a2e36)", borderRadius: 16,
        padding: 22, background: "var(--card, #17191d)",
        boxShadow: isLeader ? "0 0 0 2px #5B7CFA inset" : "none",
      }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 14 }}>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>{label}</h2>
          <a href={href} style={{ fontSize: 12, color: "#5B7CFA", textDecoration: "none" }}>preview →</a>
          {isLeader && <span style={{ marginLeft: "auto", fontSize: 11, fontFamily: "monospace", color: "#5B7CFA" }}>LEADING</span>}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px 18px" }}>
          <Stat n={s.views} label="visits" />
          <Stat n={s.engagement} label="engagement score" />
          <Stat n={s.avgDwell} label="avg dwell (s)" />
          <Stat n={s.avgScroll + "%"} label="avg scroll" />
          <Stat n={s.clickWork} label="→ work" />
          <Stat n={s.clickContact} label="→ contact" />
        </div>
      </div>
    )
  }

  return (
    <main style={{
      minHeight: "100vh", background: "var(--bg, #0e0f12)", color: "var(--fg, #e9e7e2)",
      fontFamily: "var(--font-inter), system-ui, sans-serif", padding: "48px 24px",
    }}>
      <div style={{ maxWidth: 760, margin: "0 auto" }}>
        <p style={{ fontFamily: "monospace", fontSize: 11, letterSpacing: ".14em", textTransform: "uppercase", color: "#8a93a0", margin: "0 0 8px" }}>
          A/B · local results
        </p>
        <h1 style={{ margin: "0 0 6px", fontSize: 30, letterSpacing: "-.02em" }}>Home vs. the world portfolio</h1>
        <p style={{ color: "#8a93a0", margin: "0 0 28px", fontSize: 15, lineHeight: 1.5 }}>
          Which drives more engagement. All measured on this device, in your browser — nothing is sent anywhere.
          {leader !== "tie" && <> Right now <b style={{ color: "#5B7CFA" }}>{leader === "home" ? "the current home" : "the world portfolio"}</b> is ahead.</>}
        </p>

        <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 24 }}>
          {card(home, "Current home", "/?ab=home")}
          {card(world, "World portfolio", "/world")}
        </div>

        <div style={{
          display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap",
          borderTop: "1px solid #2a2e36", paddingTop: 20, fontSize: 13, color: "#8a93a0",
        }}>
          <span>
            Live split: <b style={{ color: live ? "#49c07d" : "#8a93a0" }}>{live ? "ON" : "OFF"}</b>
            {AB_LIVE ? " (forced on in code)" : ""}
          </span>
          {!AB_LIVE && (
            <button onClick={toggleLive} style={btn}>
              {live ? "Turn split off" : "Turn split on (this device)"}
            </button>
          )}
          <button onClick={() => { clearAbEvents(); setEvents([]) }} style={btn}>Reset data</button>
          <span style={{ marginLeft: "auto", fontFamily: "monospace", fontSize: 12 }}>{events.length} events</span>
        </div>

        <p style={{ color: "#5a626d", fontSize: 12, marginTop: 20, lineHeight: 1.6 }}>
          Preview either side any time: <code>/?ab=home</code> or <code>/world</code>. With the split ON, new
          visitors are bucketed 50/50 and a “world” visitor is routed to the portfolio. Off by default so the
          current home stays the default.
        </p>
      </div>
    </main>
  )
}

function Stat({ n, label }: { n: number | string; label: string }) {
  return (
    <div>
      <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-.02em", lineHeight: 1 }}>{n}</div>
      <div style={{ fontSize: 12, color: "#8a93a0", marginTop: 4 }}>{label}</div>
    </div>
  )
}

const btn: React.CSSProperties = {
  border: "1px solid #2a2e36", background: "#17191d", color: "#e9e7e2",
  borderRadius: 9, padding: "7px 12px", fontSize: 12.5, cursor: "pointer",
}
