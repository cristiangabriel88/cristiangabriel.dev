import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { isReduced } from './motion';

gsap.registerPlugin(ScrollTrigger);
// Phones show and hide their address bar while scrolling, which resizes the window.
// Re-measuring every trigger on each of those makes the page jump; width changes still refresh.
ScrollTrigger.config({ ignoreMobileResize: true });

let lenis: Lenis | null = null;

// A mouse or trackpad gets eased wheel scrolling. Phones and tablets keep their own
// native momentum, which nothing should try to imitate.
export const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
export const getLenis = () => lenis;

// Lets the snap engine see (and absorb) wheel input before Lenis acts on it.
type Gate = (e: WheelEvent) => boolean;
let gate: Gate | null = null;
export const setWheelGate = (g: Gate | null) => {
  gate = g;
};

export function initScroll() {
  if (isReduced() || lenis || !finePointer()) return;
  lenis = new Lenis({
    duration: 1.25,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 0.95,
    anchors: false,
    // The site decides about motion itself (footer switch); Lenis must not silently
    // turn every glide into a jump when the system asks for reduced motion.
    respectReducedMotion: false,
    // When the gate absorbs a wheel event Lenis returns before calling preventDefault,
    // so the browser would scroll natively underneath the glide and the two would fight
    // (a visible jitter). Absorbed events are cancelled here instead.
    virtualScroll: ({ event }) => {
      if (!gate || event.type !== 'wheel') return true;
      const pass = gate(event as WheelEvent);
      if (!pass && event.cancelable) event.preventDefault();
      return pass;
    },
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

export function scrollToY(y: number, immediate = false) {
  if (lenis) lenis.scrollTo(y, { immediate, force: true, duration: 1.3, easing: (t) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2) });
  else window.scrollTo({ top: y, behavior: immediate || isReduced() ? 'auto' : 'smooth' });
}

export function scrollToEl(el: Element, immediate = false, offset = 0) {
  const y = el.getBoundingClientRect().top + window.scrollY + offset;
  scrollToY(Math.max(0, y), immediate);
}

let locks = 0;
export function lockScroll(on: boolean) {
  locks = Math.max(0, locks + (on ? 1 : -1));
  const locked = locks > 0;
  if (lenis) locked ? lenis.stop() : lenis.start();
  document.documentElement.classList.toggle('locked', locked);
}

export function refreshScroll() {
  lenis?.resize();
  ScrollTrigger.refresh();
}

export { gsap, ScrollTrigger };
