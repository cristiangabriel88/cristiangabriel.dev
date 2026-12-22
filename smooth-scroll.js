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

  // Higher = snappier. ~5 gives a long, soft glide that still feels responsive.
  const STIFFNESS = 5;
  // Scales each wheel notch a touch so the glide covers a natural distance.
  const WHEEL_MULT = 1.05;

  let target = 0;
  let current = 0;
  let lastSet = -1;
  let raf = 0;
  let lastTime = 0;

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
    const dt = Math.min(0.05, Math.max(0.004, (now - lastTime) / 1000));
    lastTime = now;
    target = clamp(target);
    current += (target - current) * (1 - Math.exp(-STIFFNESS * dt));
    if (Math.abs(target - current) < 0.4) current = target;
    lastSet = Math.round(current);
    window.scrollTo(0, current);
    if (current === target) {
      raf = 0;
      return;
    }
    raf = requestAnimationFrame(frame);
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
      lastTime = performance.now();
      raf = requestAnimationFrame(frame);
    }
    target = clamp(target + dy * WHEEL_MULT);
  }

  // Any scroll we did not cause (keys, scrollbar, scrollTo on page change,
  // scrollIntoView) wins: drop the glide so we never fight it.
  function onScroll() {
    if (raf && Math.abs(window.scrollY - lastSet) > 2) stop();
  }

  window.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('keydown', stop, { passive: true });
  window.addEventListener('mousedown', stop, { passive: true });
})();
