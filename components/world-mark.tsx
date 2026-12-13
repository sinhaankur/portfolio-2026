/**
 * WorldMark — a tiny clay-style isometric DIORAMA (not a globe), so the icon
 * "says it all": a little rounded island with a clay building and a tree on top,
 * in the warm clay palette of the interactive world (/world). It reads instantly
 * as "a small 3D world you can step into" — matching what the button opens.
 *
 * Used on the "Explore this as an interactive world" button and the navbar "World"
 * item. `size` in px. Self-lit clay tones so it looks right in light and dark.
 */
export function WorldMark({ size = 20, className = "" }: { size?: number; className?: string }) {
  const id = "clayworld"
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      role="img"
      aria-label="Interactive world"
    >
      <defs>
        {/* island top — warm clay ground, lit from the top-left */}
        <linearGradient id={`${id}-top`} x1="4" y1="7" x2="20" y2="17" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8fc472" />
          <stop offset="100%" stopColor="#6aa557" />
        </linearGradient>
        {/* island sides — the earthy clay underbelly */}
        <linearGradient id={`${id}-side`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c58b4e" />
          <stop offset="100%" stopColor="#9a6636" />
        </linearGradient>
        {/* building — a cream/clay tower face */}
        <linearGradient id={`${id}-bldg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fbe9c9" />
          <stop offset="100%" stopColor="#e9c99a" />
        </linearGradient>
      </defs>

      {/* grounded contact shadow */}
      <ellipse cx="12" cy="20.4" rx="7.4" ry="1.7" fill="#000" opacity="0.13" />

      {/* island — an isometric rhombus block with depth (two side faces) */}
      {/* left side face */}
      <path d="M4 12.2 12 16.4v3.1L4 15.3Z" fill={`url(#${id}-side)`} />
      {/* right side face (darker, in shade) */}
      <path d="M20 12.2 12 16.4v3.1l8-4.2Z" fill={`url(#${id}-side)`} opacity="0.82" />
      {/* top face */}
      <path d="M12 8 20 12.2 12 16.4 4 12.2Z" fill={`url(#${id}-top)`} />

      {/* a clay building sitting on the island */}
      {/* building left face */}
      <path d="M10 6.2 12 7.25v4.1L10 10.3Z" fill={`url(#${id}-bldg)`} opacity="0.85" />
      {/* building right face */}
      <path d="M14 6.6 12 7.25v4.1L14 10.6Z" fill="#d8b074" />
      {/* building roof */}
      <path d="M12 5.4 14 6.5 12 7.6 10 6.5Z" fill="#f3ddb4" />
      {/* a lit window */}
      <path d="M10.7 8.1 11.4 8.47v0.9L10.7 9Z" fill="#b8402f" opacity="0.7" />

      {/* a little clay tree */}
      <ellipse cx="7.4" cy="11.0" rx="1.5" ry="1.25" fill="#5e9a4c" />
      <ellipse cx="7.1" cy="10.5" rx="0.9" ry="0.8" fill="#79b863" />

      {/* soft top highlight on the island */}
      <path d="M12 8 16.5 10.35 12 12.6 7.5 10.35Z" fill="#fff" opacity="0.14" />
    </svg>
  )
}
