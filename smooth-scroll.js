// ─────────────────────────────────────────────────────────────
// Smooth wheel scrolling for desktop. Plain JS, no dependencies.
//
// Mouse-wheel notches jump the page in hard steps. This intercepts the wheel
// on the window and eases the scroll position toward a target instead, so the
// page glides and settles. Everything else stays native:
//   - touch scrolling (phones, tablets) never fires wheel events: untouched
//   - OS/browser motion settings are deliberately ignored on desktop
//   - ctrl+wheel (zoom), horizontal wheel: untouched
//   - wheel over an inner scrollable box (terminal, panels): untouched
//   - keyboard, scrollbar drag, scrollTo/scrollIntoView: take over at once
// ─────────────────────────────────────────────────────────────
(function () {
  'use strict';
  if (!window.requestAnimationFrame) return;

  // How fast the page catches up with the wheel, per second. Higher is
  // snappier; ~8 starts instantly and settles in about 0.4s.
  const RESPONSE = 8;
  // One notch moves the page the same distance as the native wheel.
  const WHEEL_MULT = 1;

  let target = 0;
  let current = 0;
  let lastSet = -1;
  let lastTime = 0;
  let frameDt = 1 / 60; // measured screen frame interval, updated as we run
  let raf = 0;

  // Land every frame on a whole device pixel, so motion never shimmers
  // between pixels, and never let the tail crawl slower than one device
  // pixel per frame: the glide ends in even single steps, then stops.
  const px = () => 1 / (window.devicePixelRatio || 1);
  const snap = (v) => Math.round(v / px()) * px();

  const maxScroll = () =>
    Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const clamp = (v) => Math.min(maxScroll(), Math.max(0, v));

  function pageLocked() {
    const h = getComputedStyle(document.documentElement).overflowY;
    const b = getComputedStyle(document.body).overflowY;
    return h === 'hidden' || b === 'hidden' || h === 'clip' || b === 'clip';
  }

  // True when the wheel happened over a box that scrolls on its own.
  function insideScroller(el) {
    while (el && el !== document.body && el !== document.documentElement) {
      if (el.nodeType === 1 && el.scrollHeight > el.clientHeight + 1) {
        const oy = getComputedStyle(el).overflowY;
        if (oy === 'auto' || oy === 'scroll' || oy === 'overlay') return true;
      }
      el = el.parentNode;
    }
    return false;
  }

  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  function frame(now) {
    // Use the frame's own vsync timestamp, never performance.now(): sampling
    // at irregular moments is what makes a glide wobble.
    if (lastTime) {
      const d = (now - lastTime) / 1000;
      if (d > 0.002 && d < 0.05) frameDt = d;
    }
    const dt = frameDt;
    lastTime = now;
    target = clamp(target);

    const diff = target - current;
    const dir = Math.sign(diff);
    let step = diff * (1 - Math.exp(-RESPONSE * dt));
    if (Math.abs(step) < px()) step = dir * px();
    if (Math.abs(step) >= Math.abs(diff)) step = diff;
    current += step;

    const y = current === target ? target : snap(current);
    lastSet = Math.round(y);
    window.scrollTo(0, y);
    raf = current === target ? 0 : requestAnimationFrame(frame);
  }

  function onWheel(e) {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey) return;
    let dy = e.deltaY;
    if (!dy || Math.abs(e.deltaX) > Math.abs(dy)) return;
    if (pageLocked() || insideScroller(e.target)) return;

    if (e.deltaMode === 1) dy *= 16;
    else if (e.deltaMode === 2) dy *= window.innerHeight;

    e.preventDefault();
    if (!raf) {
      current = target = window.scrollY;
      lastTime = 0;
      raf = requestAnimationFrame(frame);
    }
    target = clamp(target + dy * WHEEL_MULT);
  }

  // Any scroll we did not cause (keys, scrollbar, scrollTo on page change,
  // scrollIntoView) wins: drop the glide so we never fight it.
  function onScroll() {
    if (raf && Math.abs(window.scrollY - lastSet) > 2) stop();
  }

  // Learn the screen's refresh interval up front so even the first glide
  // starts with the right step size on 120/144Hz displays.
  (function probe(n, prev) {
    requestAnimationFrame((t) => {
      const d = (t - prev) / 1000;
      if (prev && d > 0.002 && d < 0.05) frameDt = d;
      if (n > 0) probe(n - 1, t);
    });
  })(10, 0);

  window.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('keydown', stop, { passive: true });
  window.addEventListener('mousedown', stop, { passive: true });
})();
