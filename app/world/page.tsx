'use client';

import { useEffect, useState } from 'react';
import { recordAbEvent } from '@/lib/ab-home';

// "Ankur Sinha · Design & AI" — an interactive world-map portfolio (a clay diorama
// per city I've lived in, a passport mechanic of work pins + memory postcards).
// Ships as a self-contained Claude-Docs .dc.html bundle in public/world/; three.js
// is vendored locally (/vendor/three-0.160.0.module.js) so the only external calls
// are fonts + a keyless live-weather feed. Hosted full-screen in an iframe; this
// route is in the NO_WRAP set in app/template.tsx so the site chrome is stripped.
// It is an A/B candidate for the home page (see lib/ab-home.ts).
// The bundle lives at /world-app/ (distinct from this /world route) so the Next
// export doesn't overwrite the bundle's index.html — same split Mars HAWC uses.
const WORLD_SRC = '/world-app/index.html';

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export default function WorldPage() {
  const [ok, setOk] = useState<boolean | null>(null);
  useEffect(() => {
    setOk(hasWebGL());
    recordAbEvent('world', 'view'); // mark that the world variant was seen
  }, []);

  if (ok === false) {
    return (
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 60,
          display: 'grid',
          placeItems: 'center',
          background: '#0b0d12',
          color: 'rgba(233,231,226,.82)',
          fontFamily: 'var(--font-jetbrains), monospace',
          padding: 24,
          textAlign: 'center',
        }}
      >
        <div>
          <div style={{ fontSize: 22, marginBottom: 10 }}>This world needs WebGL</div>
          <div style={{ opacity: 0.7 }}>
            This browser or device has it switched off. Try a recent Chrome, Edge, Firefox or Safari.
          </div>
          <a href="/" style={{ color: '#5B7CFA', display: 'inline-block', marginTop: 18 }}>
            Back to the home page
          </a>
        </div>
      </div>
    );
  }
  if (ok === null) return <div style={{ position: 'fixed', inset: 0, zIndex: 60, background: '#0b0d12' }} />;

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 60, background: '#0b0d12' }}>
      {/* On wide screens the back-link sits top-centre (between the world's name
          chip and nav). On narrow screens the world's nav takes the whole top
          row, so drop the link to the top, just under the nav, out of its way. */}
      <style>{`
        @media (max-width: 639px){
          .world-back{ top: 146px !important; left: 16px !important; transform: none !important; }
        }
      `}</style>
      <iframe
        src={WORLD_SRC}
        title="Ankur Sinha · an interactive world"
        allow="fullscreen; autoplay; xr-spatial-tracking"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: '0', display: 'block' }}
      />
      <a
        href="/"
        className="world-back"
        onClick={() => recordAbEvent('world', 'exit-home')}
        style={{
          // top-centre: the bundle's own HUD owns all four corners (name chip
          // top-left, nav top-right, passport bottom-left, zoom bottom-right),
          // so sit between them to avoid overlapping the world's chrome.
          position: 'fixed',
          top: 12,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 70,
          fontFamily: 'var(--font-jetbrains), monospace',
          fontSize: 11,
          letterSpacing: '.1em',
          textTransform: 'uppercase',
          color: 'rgba(233,231,226,.82)',
          background: 'rgba(11,13,18,.62)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(233,231,226,.18)',
          borderRadius: 999,
          padding: '6px 13px',
          textDecoration: 'none',
          whiteSpace: 'nowrap',
        }}
      >
        ← Home
      </a>
    </div>
  );
}
