"use client"

/**
 * Reveal — the house scroll-reveal: fade + a short rise as an element enters the
 * viewport, on the house ease, once. GPU-cheap (opacity + transform only) and
 * fully disabled under prefers-reduced-motion. A tiny `delay` staggers siblings.
 *
 * Wrap any block: <Reveal><section>…</section></Reveal>. Keeps pages that are
 * otherwise static (like /about) in step with the rest of the site's motion.
 */

import { motion, useReducedMotion } from "framer-motion"

export function Reveal({
  children,
  delay = 0,
  y = 18,
  className,
}: {
  children: React.ReactNode
  delay?: number
  y?: number
  className?: string
}) {
  const reduce = useReducedMotion()
  if (reduce) return <div className={className}>{children}</div>
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  )
}
