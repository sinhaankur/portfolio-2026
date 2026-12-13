/**
 * ab-home — a privacy-light A/B test: the current home page vs. the interactive
 * world portfolio (/world), to see which drives more engagement.
 *
 * Everything is CLIENT-SIDE and local. No external calls, no PII:
 *  - a visitor is assigned a sticky variant ('home' | 'world') on first visit,
 *    persisted in localStorage so returning visitors stay in their bucket.
 *  - engagement events (view · scroll depth · dwell · clicks to work/contact ·
 *    exit) are logged to a capped localStorage ring, tagged by variant.
 *  - you read the results on your own device(s) at /ab. The site never phones home.
 *
 * SAFETY: the split does NOT redirect real traffic until it's explicitly turned
 * on (AB_LIVE below, or localStorage 'ab-home:live' = '1', or ?ab=live). Until
 * then the home page is unchanged — this only records which bucket a visitor
 * *would* get, so you can preview both and gather a baseline first.
 */

export type AbVariant = 'home' | 'world';
export type AbEventKind =
  | 'assign' | 'view' | 'scroll' | 'dwell' | 'click-work' | 'click-contact' | 'exit-home' | 'cta';

export interface AbEvent {
  v: AbVariant;
  k: AbEventKind;
  t: number;        // epoch ms
  n?: number;       // optional number (scroll %, dwell seconds)
  meta?: string;    // optional label
}

const KEY_VARIANT = 'ab-home:variant';
const KEY_EVENTS = 'ab-home:events';
const KEY_LIVE = 'ab-home:live';
const MAX_EVENTS = 500;

// Flip to true to turn the live 50/50 redirect on for everyone. Left OFF so the
// current home stays the default until you decide (you can also flip it per-device
// with localStorage 'ab-home:live'='1', or preview with ?ab=home / ?ab=world).
export const AB_LIVE = false;

function hasLS(): boolean {
  try { return typeof window !== 'undefined' && !!window.localStorage; } catch { return false; }
}

/** Is the live split turned on (globally, per-device, or via ?ab=live)? */
export function abLive(): boolean {
  if (AB_LIVE) return true;
  if (!hasLS()) return false;
  try {
    if (localStorage.getItem(KEY_LIVE) === '1') return true;
    const q = new URLSearchParams(location.search).get('ab');
    if (q === 'live') { localStorage.setItem(KEY_LIVE, '1'); return true; }
  } catch {}
  return false;
}

/** The visitor's sticky variant, assigned once and remembered. */
export function getVariant(): AbVariant {
  if (!hasLS()) return 'home';
  try {
    // explicit preview override, e.g. ?ab=world (does not persist as the bucket)
    const q = new URLSearchParams(location.search).get('ab');
    if (q === 'home' || q === 'world') return q;

    const saved = localStorage.getItem(KEY_VARIANT);
    if (saved === 'home' || saved === 'world') return saved;

    const v: AbVariant = Math.random() < 0.5 ? 'home' : 'world';
    localStorage.setItem(KEY_VARIANT, v);
    recordAbEvent(v, 'assign');
    return v;
  } catch {
    return 'home';
  }
}

/** Append an event to the capped local ring. */
export function recordAbEvent(v: AbVariant, k: AbEventKind, n?: number, meta?: string): void {
  if (!hasLS()) return;
  try {
    const raw = localStorage.getItem(KEY_EVENTS);
    const arr: AbEvent[] = raw ? JSON.parse(raw) : [];
    arr.push({ v, k, t: Date.now(), ...(n != null ? { n } : {}), ...(meta ? { meta } : {}) });
    if (arr.length > MAX_EVENTS) arr.splice(0, arr.length - MAX_EVENTS);
    localStorage.setItem(KEY_EVENTS, JSON.stringify(arr));
  } catch {}
}

export function readAbEvents(): AbEvent[] {
  if (!hasLS()) return [];
  try { const raw = localStorage.getItem(KEY_EVENTS); return raw ? JSON.parse(raw) : []; } catch { return []; }
}

export function clearAbEvents(): void {
  if (!hasLS()) return;
  try { localStorage.removeItem(KEY_EVENTS); } catch {}
}

/**
 * Instrument the CURRENT page for the A/B test as a given variant: record the
 * view, track max scroll depth, dwell time, and clicks to work/contact. Returns
 * a cleanup function. Safe to call from a client component's effect.
 */
export function instrumentPage(v: AbVariant): () => void {
  if (typeof window === 'undefined') return () => {};
  const start = Date.now();
  recordAbEvent(v, 'view');

  let maxScroll = 0;
  const onScroll = () => {
    const h = document.documentElement;
    const denom = (h.scrollHeight - h.clientHeight) || 1;
    const pct = Math.min(100, Math.round((h.scrollTop / denom) * 100));
    if (pct > maxScroll) maxScroll = pct;
  };

  const onClick = (e: MouseEvent) => {
    const a = (e.target as HTMLElement)?.closest?.('a');
    if (!a) return;
    const href = a.getAttribute('href') || '';
    if (/mailto:|contact/i.test(href)) recordAbEvent(v, 'click-contact', undefined, href);
    else if (/\/works\/|#works|\/lab|resume/i.test(href)) recordAbEvent(v, 'click-work', undefined, href);
  };

  const flush = () => {
    recordAbEvent(v, 'scroll', maxScroll);
    recordAbEvent(v, 'dwell', Math.round((Date.now() - start) / 1000));
  };
  const onHide = () => { if (document.visibilityState === 'hidden') flush(); };

  window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('click', onClick, true);
  document.addEventListener('visibilitychange', onHide);
  window.addEventListener('pagehide', flush);

  return () => {
    flush();
    window.removeEventListener('scroll', onScroll);
    document.removeEventListener('click', onClick, true);
    document.removeEventListener('visibilitychange', onHide);
    window.removeEventListener('pagehide', flush);
  };
}
