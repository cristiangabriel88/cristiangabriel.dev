import { getLenis, finePointer, setWheelGate, ScrollTrigger } from './scroll';
import { isReduced } from './motion';

/*
  Screen snapping for the home page.

  Every element with [data-snap] whose computed scroll-snap-align is not none is a
  resting place: "start" rests with its top at the top of the window, "end" with its
  bottom at the bottom. A resting place taller than the window can be read freely
  between its two ends.

  With a mouse or trackpad (Lenis running) a small engine decides where to rest as
  soon as the wheel goes quiet, and glides there as part of the same motion. On touch
  screens the browser's own CSS scroll snapping does the work, so momentum stays native.
*/

type Free = [number, number];
let active = false;
let points: number[] = [];
let free: Free[] = [];
let gestureFrom: number | null = null;
let wheelTimer = 0;
let idleTimer = 0;
let held = false;
let snapping = false;
let glideTarget = 0;
// The last glide: when it began, where its gesture started, and which way it went.
let last = { t: 0, origin: 0, dir: 0, stream: 0 };
// Wheel events closer together than this form one continuous stream (a flick and its inertia).
const STREAM_GAP = 110;
let stream = 0;
let lastWheel = 0;
let streamStart = 0;
let streamPeak = 0;

const H = () => window.innerHeight;
const maxY = () => Math.max(0, document.documentElement.scrollHeight - H());
// Where the page is heading: the end of a glide in progress, or Lenis's wheel target.
const now = () => {
  if (snapping) return glideTarget;
  const l = getLenis();
  return l ? l.targetScroll : window.scrollY;
};

function measure() {
  const h = H();
  const max = maxY();
  const pts = [0, max];
  const fr: Free[] = [];
  document.querySelectorAll<HTMLElement>('[data-snap]').forEach((el) => {
    const align = getComputedStyle(el).scrollSnapAlign.split(' ')[0];
    if (!align || align === 'none' || !el.getClientRects().length) return;
    const r = el.getBoundingClientRect();
    const top = r.top + window.scrollY;
    // Anything taller than the window (the footer on a short screen) can be read
    // freely between its two ends, whichever end it is aligned to.
    if (align === 'end') pts.push(top + r.height - h);
    else pts.push(top);
    if (r.height > h + 4) {
      if (align === 'end') pts.push(top);
      pts.push(top + r.height - h);
      fr.push([top, top + r.height - h]);
    }
  });
  points = [...new Set(pts.map((p) => Math.round(Math.min(max, Math.max(0, p)))))].sort((a, b) => a - b);
  free = fr.map(([a, b]) => [Math.round(a), Math.round(Math.min(max, b))] as Free).filter(([a, b]) => b - a > 4);
}

const nearest = (y: number, list = points) => list.reduce((best, p) => (Math.abs(p - y) < Math.abs(best - y) ? p : best), list[0] ?? 0);

function glide(target: number) {
  const l = getLenis();
  const from = window.scrollY;
  const d = Math.abs(target - from);
  if (d < 2) return;
  snapping = true;
  glideTarget = target;
  const duration = Math.min(1.5, 0.75 + (d / H()) * 0.45);
  const done = () => {
    snapping = false;
  };
  if (l) l.scrollTo(target, { duration, easing: (t) => (t === 1 ? 1 : 1 - Math.pow(2, -9 * t) * (1 - t * 0.002)), onComplete: done, force: true });
  else {
    window.scrollTo({ top: target, behavior: 'smooth' });
    window.setTimeout(done, duration * 1000);
  }
}

// Decide where to rest. `from` is where the gesture began, when known.
function settle(from: number | null) {
  if (!active || held || document.documentElement.classList.contains('locked')) return;
  const y = now();
  const h = H();
  const moved = from === null ? 0 : y - from;
  const dir = Math.sign(moved);

  // Inside a tall screen: read freely, but finish cleanly near its edges.
  for (const [a, b] of free) {
    if (y > a + 1 && y < b - 1) {
      if (dir > 0 && b - y < h * 0.16) glide(b);
      else if (dir < 0 && y - a < h * 0.16) glide(a);
      return;
    }
  }

  if (from === null || Math.abs(moved) < h * 0.07) {
    glide(nearest(y));
    return;
  }
  last = { t: performance.now(), origin: from, dir, stream };
  // A deliberate move always reaches the next resting place in its direction;
  // a long one rests at whichever is closest to where it was heading.
  const ahead = points.filter((p) => (dir > 0 ? p > from + 2 : p < from - 2));
  if (!ahead.length) return glide(nearest(y));
  glide(nearest(y + dir * h * 0.12, ahead));
}

// Every wheel event passes through here before Lenis sees it. Returning false absorbs it.
function onWheel(e: WheelEvent): boolean {
  if (!active || e.ctrlKey) return true; // pinch zoom stays native
  const t = performance.now();
  if (t - lastWheel > STREAM_GAP) {
    stream++;
    streamStart = t;
    streamPeak = 0;
  }
  lastWheel = t;
  const dir = Math.sign(e.deltaY);
  const size = Math.abs(e.deltaY);
  streamPeak = Math.max(streamPeak, size);

  // Once a move is committed, the rest of the same gesture rides along with the glide
  // instead of fighting it: the inertia tail of a trackpad flick, or a slow hand's
  // extra notches just after. Turning the wheel the other way takes control back at once.
  if (dir === last.dir && dir !== 0 && (stream === last.stream || (snapping && t - last.t < 520))) {
    if (snapping || t - last.t < 1600) return false;
  }

  if (gestureFrom === null) gestureFrom = snapping ? now() : window.scrollY;
  snapping = false;
  window.clearTimeout(wheelTimer);
  window.clearTimeout(idleTimer);
  const commit = () => {
    const from = gestureFrom;
    gestureFrom = null;
    settle(from);
  };
  // A trackpad flick fades out over a second or more. Decide as soon as it starts to
  // fade, and let the glide carry the rest, so it reads as one continuous movement.
  if (t - streamStart > 120 && streamPeak > 12 && size < streamPeak * 0.3) {
    commit();
    return false;
  }
  wheelTimer = window.setTimeout(commit, 140);
  return true;
}

// Scrolling that did not come from the wheel: scrollbar, touch on a laptop, find in page.
function onScroll() {
  if (gestureFrom !== null || snapping) return;
  const l = getLenis();
  if (l && l.isScrolling === 'smooth') return;
  window.clearTimeout(idleTimer);
  idleTimer = window.setTimeout(() => settle(null), 220);
}

const KEYS: Record<string, number> = { PageDown: 1, PageUp: -1, ArrowDown: 1, ArrowUp: -1, ' ': 1 };
function onKey(e: KeyboardEvent) {
  if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
  if (document.documentElement.classList.contains('locked')) return;
  const t = e.target as HTMLElement | null;
  if (t && (t.closest('input, textarea, select, [contenteditable], [role="radiogroup"], [role="dialog"]') || (e.key === ' ' && t.closest('button, a')))) return;
  let dir = KEYS[e.key];
  if (e.key === ' ' && e.shiftKey) dir = -1;
  if (e.key === 'Home') return void (e.preventDefault(), glide(0));
  if (e.key === 'End') return void (e.preventDefault(), glide(maxY()));
  if (!dir) return;
  e.preventDefault();
  const y = now();
  for (const [a, b] of free) {
    if (y > a - 2 && y < b + 2 && (dir > 0 ? y < b - 2 : y > a + 2)) {
      return glide(Math.min(b, Math.max(a, y + dir * H() * 0.8)));
    }
  }
  const next = dir > 0 ? points.find((p) => p > y + 2) : [...points].reverse().find((p) => p < y - 2);
  if (next !== undefined) glide(next);
}

const press = () => (held = true);
const release = () => {
  held = false;
  onScroll();
};

export function enableSnap() {
  if (active || isReduced()) return () => {};
  active = true;
  const fine = finePointer() && !!getLenis();
  document.documentElement.classList.add(fine ? 'snap-js' : 'snap-css');
  measure();
  ScrollTrigger.addEventListener('refresh', measure);
  window.addEventListener('resize', measure);
  if (fine) {
    setWheelGate(onWheel);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', press);
    window.addEventListener('pointerup', release);
    window.addEventListener('touchstart', press, { passive: true });
    window.addEventListener('touchend', release);
  }
  return () => {
    active = false;
    document.documentElement.classList.remove('snap-js', 'snap-css');
    ScrollTrigger.removeEventListener('refresh', measure);
    window.removeEventListener('resize', measure);
    setWheelGate(null);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('pointerdown', press);
    window.removeEventListener('pointerup', release);
    window.removeEventListener('touchstart', press);
    window.removeEventListener('touchend', release);
    window.clearTimeout(wheelTimer);
    window.clearTimeout(idleTimer);
    gestureFrom = null;
  };
}
