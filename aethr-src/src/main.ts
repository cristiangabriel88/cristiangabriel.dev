import './styles.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { paper } from './ui/paper';
import { Stage } from './gl/stage';
import { makeEnvironment } from './gl/env';
import { createHero } from './gl/scenes/hero';
import { createLumen, createResonance, createVessel, createEclipse, ObjectRoom } from './gl/scenes/collection';
import { createLab } from './gl/scenes/lab';
import { createArchitecture } from './gl/scenes/architecture';
import { createHall } from './gl/scenes/hall';
import { mountWordmarks } from './ui/wordmark';
import { initGlass, initMagnetic } from './ui/glass';
import { playIntro } from './ui/intro';
import { initNav, initMenu, initCursor, initDirectional, initForm } from './ui/chrome';
import { initProduct } from './ui/product';
import { initLabUI } from './ui/lab';
import { splitWords } from './ui/split';
import { pointer } from './ui/pointer';
import { mountGrain } from './ui/grain';

gsap.registerPlugin(ScrollTrigger);
const html = document.documentElement;
const reduced = html.classList.contains('reduced-motion');
const returning = html.classList.contains('is-returning');
const mobile = matchMedia('(max-width: 760px)').matches;

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
const deepLink = location.hash;
if (!deepLink || deepLink.startsWith('#/')) window.scrollTo(0, 0);

mountWordmarks();
mountGrain();

/* ---------------- smooth scroll ---------------- */
let lenis: Lenis | null = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, touchMultiplier: 1.4, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis!.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}
const scrollTo = (target: string | HTMLElement | number, opts: { immediate?: boolean } = {}) => {
  if (lenis) lenis.scrollTo(target as any, { duration: 2.0, immediate: opts.immediate, easing: (t: number) => 1 - Math.pow(1 - t, 4) });
  else if (typeof target === 'number') window.scrollTo(0, target);
  else (typeof target === 'string' ? document.querySelector(target) : target)?.scrollIntoView();
};

/* ---------------- WebGL ---------------- */
let stage: Stage | null = null;
try {
  stage = new Stage(document.getElementById('gl') as HTMLCanvasElement);
} catch (e) {
  html.classList.add('no-webgl');
}

const heroFallback = { intro: 0, sweepX: 0, sweepPower: 0, typeIn: 0, progress: 0, p: 0 };
let hero: ReturnType<typeof createHero> | null = null;
let hall: ReturnType<typeof createHall> | null = null;
const rooms: Record<string, ObjectRoom> = {};
let lab: ReturnType<typeof createLab> | null = null;
let startCompiles = () => {};

if (stage) {
  const r = stage.renderer;
  const studio = makeEnvironment(r, 'studio');
  const warm = makeEnvironment(r, 'warm');
  const cool = makeEnvironment(r, 'cool');
  const bright = makeEnvironment(r, 'bright');
  hero = createHero(stage, studio);
  rooms.lumen = createLumen(stage, warm);
  rooms.resonance = createResonance(stage, cool);
  rooms.vessel = createVessel(stage, bright);
  rooms.eclipse = createEclipse(stage, warm);
  lab = createLab(stage, studio);
  createArchitecture(stage, bright);
  hall = createHall(stage, studio);

  // The hero compiles now. Every other room compiles straight after, in the
  // background (parallel shader compile), not in idle time: on a busy page
  // idle time may never come, and the first frame of a room would then stall
  // while its shaders build. Each room is then drawn once into a single
  // pixel, which builds the variants the glass refraction pass needs.
  const heroView = stage.get('hero')!;
  r.compile(heroView.scene, heroView.camera);
  const pending = stage.views.filter((v) => v !== heroView);
  const compileNext = () => {
    const v = pending.shift();
    if (!v) return;
    r.compileAsync(v.scene, v.camera)
      .then(() => stage!.warm(v))
      .finally(() => setTimeout(compileNext, 30));
  };
  // start once the opening has handed over (or soon, if it is skipped), so
  // shader building never competes with the opening sequence
  startCompiles = () => setTimeout(compileNext, 300);

  let last = performance.now();
  gsap.ticker.add(() => {
    const now = performance.now();
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    paper.update();
    stage!.render(now / 1000, dt);
  });
  if (lenis) lenis.on('scroll', (l: Lenis) => hall && (hall.state.vel = l.velocity * 60));
}
// full-bleed rooms dissolve into the page where their section starts and ends
if (stage) {
  for (const v of stage.views) {
    if (!v.el.classList.contains('view--full')) continue;
    const sec = v.el.closest<HTMLElement>('[data-bg]');
    if (sec) v.fade = { el: sec, top: sec.id !== 'top', bottom: true };
  }
}
const heroState = hero ? hero.state : heroFallback;
if (import.meta.env.DEV) (window as any).__aethr = { stage, rooms, lab, hall };

/* ---------------- interface ---------------- */
const glass = initGlass();
initMagnetic();
initCursor();
initDirectional();
initForm();
initNav(scrollTo);
initMenu({
  lenis,
  scrollTo,
  previews: async () => {
    if (!stage) return {};
    const out: Record<string, HTMLCanvasElement> = {};
    const map: Record<string, string> = { collection: 'lumen', 'material-studies': 'lab', philosophy: 'arch-wide', studio: 'hall' };
    for (const [key, name] of Object.entries(map)) {
      const v = stage.get(name);
      if (!v) continue;
      out[key] = await stage.snapshot(v.scene, v.camera, 440, 550, () => v.update?.(performance.now() / 1000, 0.016, new DOMRect(0, 0, 440, 550)));
    }
    return out;
  },
});
if (lab) initLabUI(lab);
const product = stage ? initProduct(stage, rooms, lenis) : null;

/* ---------------- choreography ---------------- */
function choreograph() {
  // HERO: the ring turns to face us and the camera passes through it
  ScrollTrigger.create({
    trigger: '.hero',
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (s) => (heroState.progress = s.progress),
  });
  gsap
    .timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom bottom', scrub: 1 } })
    .to('.hero__felt', { yPercent: -60, opacity: 0, ease: 'none', duration: 0.45 }, 0)
    .to('.hero__copy', { opacity: 0, y: -30, ease: 'none', duration: 0.3 }, 0)
    .to('.hero__cue', { opacity: 0, duration: 0.1 }, 0);

  // COLLECTION intro
  const title = document.querySelector<HTMLElement>('.collection__title')!;
  const words = splitWords(title);
  gsap.from(words, {
    yPercent: 115,
    duration: 1.4,
    ease: 'expo.out',
    stagger: 0.05,
    scrollTrigger: { trigger: title, start: 'top 78%' },
  });
  gsap.from('.collection__note', { opacity: 0, duration: 1.2, scrollTrigger: { trigger: title, start: 'top 60%' } });

  // ROOMS: progress through each pinned stage feeds its scene
  const feed = (sel: string, key: string) =>
    ScrollTrigger.create({
      trigger: sel,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (s) => rooms[key] && (rooms[key].state.progress = s.progress),
    });
  feed('.obj--lumen', 'lumen');
  feed('.obj--eclipse', 'eclipse');

  // object names arrive thin and wide, then settle to their weight
  document.querySelectorAll<HTMLElement>('.obj__name').forEach((n) => {
    gsap.fromTo(
      n,
      { fontWeight: 100, letterSpacing: '0.03em', opacity: 0 },
      {
        fontWeight: 200,
        letterSpacing: '-0.028em',
        opacity: 1,
        ease: 'power2.out',
        scrollTrigger: { trigger: n.closest('.obj'), start: 'top 85%', end: 'top 15%', scrub: 1 },
      },
    );
  });

  gsap
    .timeline({ scrollTrigger: { trigger: '.obj--lumen', start: 'top top', end: 'bottom bottom', scrub: 1 } })
    .to('.obj--lumen .obj__head, .obj--lumen .obj__body', { opacity: 0, y: -24, duration: 0.1, ease: 'none' }, 0.5)
    .to('.obj--lumen .obj__macro', { opacity: 1, duration: 0.1, ease: 'none' }, 0.66)
    .to({}, { duration: 0.24 });

  const track = document.querySelector<HTMLElement>('.obj--resonance .obj__track')!;
  const mm = gsap.matchMedia();
  mm.add('(min-width: 761px)', () => {
    gsap.to(track, {
      x: () => -(track.scrollWidth - window.innerWidth),
      ease: 'none',
      scrollTrigger: {
        trigger: '.obj--resonance',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1,
        invalidateOnRefresh: true,
        onUpdate: (s) => rooms.resonance && (rooms.resonance.state.progress = s.progress),
      },
    });
  });
  mm.add('(max-width: 760px)', () => {
    feed('.obj--resonance', 'resonance');
  });

  gsap.from('.obj--vessel .obj__numeral', {
    yPercent: 30,
    opacity: 0,
    duration: 1.8,
    ease: 'expo.out',
    scrollTrigger: { trigger: '.obj--vessel', start: 'top 60%' },
  });
  gsap.from('.obj__macro-strip', {
    clipPath: 'inset(0 0 0 100%)',
    duration: 1.6,
    ease: 'expo.inOut',
    scrollTrigger: { trigger: '.obj__macro-strip', start: 'top 80%' },
  });

  // LAB: the title lands, the instrument lifts into place
  gsap.from('.lab__instrument > *', {
    y: 40,
    opacity: 0,
    duration: 1.3,
    ease: 'expo.out',
    stagger: 0.1,
    scrollTrigger: { trigger: '.lab', start: 'top 45%' },
  });

  // PHILOSOPHY: the statement surfaces line by line, heavier as it settles
  document.querySelectorAll<HTMLElement>('.philo__line').forEach((l) => {
    l.innerHTML = `<span>${l.innerHTML}</span>`;
  });
  gsap.fromTo(
    '.philo__line > span',
    { yPercent: 108, fontWeight: 100, letterSpacing: '0.04em' },
    {
      yPercent: 0,
      fontWeight: 190,
      letterSpacing: '-0.03em',
      ease: 'power2.out',
      stagger: 0.16,
      scrollTrigger: { trigger: '.philo__opening', start: 'top 78%', end: 'top 0%', scrub: 1.2 },
    },
  );
  document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((p) => {
    const w = splitWords(p);
    gsap.from(w, { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.012, scrollTrigger: { trigger: p, start: 'top 82%' } });
  });
  document.querySelectorAll<HTMLElement>('.philo__fig').forEach((f) => {
    gsap.from(f.querySelector('.view'), {
      clipPath: 'inset(12% 8% 12% 8%)',
      duration: 1.8,
      ease: 'expo.out',
      scrollTrigger: { trigger: f, start: 'top 85%' },
    });
  });

  // HALL
  const caps = Array.from(document.querySelectorAll<HTMLElement>('.hall__captions li'));
  const bar = document.querySelector<HTMLElement>('.hall__progress span')!;
  ScrollTrigger.create({
    trigger: '.hall',
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (s) => {
      if (hall) hall.state.progress = s.progress;
      bar.style.transform = `scaleY(${s.progress})`;
      let on = -1;
      caps.forEach((c, i) => {
        if (s.progress >= parseFloat(c.dataset.at!) - 0.04) on = i;
      });
      caps.forEach((c, i) => c.classList.toggle('is-on', i === on && s.progress > 0.03));
    },
  });
  gsap.to('.hall__title', { opacity: 0, y: -20, scrollTrigger: { trigger: '.hall', start: 'top top', end: '8% top', scrub: true } });

  // STUDIO: the monumental mark is drawn as you arrive
  const marks = document.querySelectorAll<SVGPathElement>('.studio__mark path');
  gsap.set(marks, { strokeDasharray: 1, strokeDashoffset: 1 });
  gsap.to(marks, {
    strokeDashoffset: 0,
    duration: 2.6,
    ease: 'power3.inOut',
    stagger: 0.06,
    scrollTrigger: { trigger: '.studio__mark', start: 'top 92%' },
  });
  gsap.from('.studio__title', { yPercent: 30, opacity: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.studio', start: 'top 60%' } });
}

if (reduced) {
  // no scrubbed movement: show the settled states, keep the 3D still useful
  choreograph();
  ScrollTrigger.getAll().forEach((t) => t.animation && t.animation.progress(1));
} else {
  choreograph();
}

/* ---------------- opening ---------------- */
lenis?.stop();
html.classList.add('is-intro');
const begin = () => {
  // once someone has seen the opening start, they never sit through it again
  setTimeout(() => {
    try {
      localStorage.setItem('aethr:visited', '1');
    } catch (e) {}
  }, 1500);
  playIntro(heroState, {
    returning,
    reduced,
    onDone: () => {
      startCompiles();
      html.classList.remove('is-intro');
      lenis?.start();
      glass.rebuild();
      if (deepLink && !deepLink.startsWith('#/')) {
        const t = document.querySelector<HTMLElement>(deepLink);
        if (t) scrollTo(t, { immediate: true });
      }
      product?.route();
    },
  });
};

// start once the typefaces are in, but never wait long for them
Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]).then(() => {
  ScrollTrigger.refresh();
  begin();
});

// keep the scroll engine honest when the layout settles
window.addEventListener('load', () => ScrollTrigger.refresh());

/* ---------------- the light-sensitive type ---------------- */
// "is felt." thickens where the pointer (the visitor's light) is near
if (!reduced && pointer.fine) {
  const felt = document.querySelector<HTMLElement>('.hero__felt')!;
  const weights = new Map<HTMLElement, number>();
  let chars: HTMLElement[] = [];
  let lastX = -1;
  let lastY = -1;
  let lastScroll = -1;
  let settled = false;
  const tick = () => {
    if (heroState.progress >= 0.5) return;
    if (!chars.length) chars = Array.from(felt.querySelectorAll<HTMLElement>('.ch'));
    if (!chars.length) return;
    // idle while the pointer and the page are still and the weights have arrived
    const moved = pointer.px !== lastX || pointer.py !== lastY || window.scrollY !== lastScroll;
    if (!moved && settled) return;
    lastX = pointer.px;
    lastY = pointer.py;
    lastScroll = window.scrollY;
    // read every position first (one layout), then write (no thrashing)
    const centers = chars.map((c) => {
      const r = c.getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2];
    });
    settled = true;
    chars.forEach((c, i) => {
      const d = Math.hypot(pointer.px - centers[i][0], pointer.py - centers[i][1]);
      const target = 170 + 230 * Math.exp(-(d * d) / (2 * 190 * 190));
      const w = weights.get(c) ?? 200;
      const nw = w + (target - w) * 0.1;
      if (Math.abs(target - nw) > 0.6) settled = false;
      if (Math.abs(nw - w) < 0.05) return;
      weights.set(c, nw);
      c.style.fontWeight = nw.toFixed(1);
    });
  };
  gsap.ticker.add(tick);
}
