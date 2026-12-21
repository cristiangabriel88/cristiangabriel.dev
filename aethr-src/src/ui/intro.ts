import gsap from 'gsap';
import { splitChars } from './split';

interface HeroState {
  intro: number;
  sweepX: number;
  sweepPower: number;
  typeIn: number;
}

/**
 * Opening sequence. Darkness; a thin split beam crosses the screen; the
 * same light rakes the edges of the ring behind it; the wordmark is drawn
 * stroke by stroke with its colour fringes converging; then the mark flies
 * into the navigation and the room comes up. The intro and the hero are
 * one scene, so there is no cut. Returning visitors get a short fade.
 */
export function playIntro(hero: HeroState, opts: { returning: boolean; reduced: boolean; onDone: () => void }) {
  const intro = document.querySelector<HTMLElement>('.intro')!;
  const beam = intro.querySelector<HTMLElement>('.intro__beam')!;
  const mark = intro.querySelector<HTMLElement>('.intro__mark')!;
  const line = intro.querySelector<HTMLElement>('.intro__line')!;
  const nav = document.querySelector<HTMLElement>('[data-nav]')!;
  const navMark = document.querySelector<HTMLElement>('.nav__mark')!;
  const felt = document.querySelector<HTMLElement>('.hero__felt')!;
  const copy = document.querySelector<HTMLElement>('.hero__copy')!;
  const cue = document.querySelector<HTMLElement>('.hero__cue');
  const chars = splitChars(felt);
  felt.removeAttribute('aria-label'); // the real h1 carries the sentence

  const finish = () => {
    intro.classList.add('is-done');
    opts.onDone();
  };

  gsap.set(felt, { opacity: 1 });
  gsap.set(chars, { yPercent: 110, opacity: 0 });
  gsap.set(copy, { opacity: 0, y: 16 });
  gsap.set(nav, { opacity: 0 });
  if (cue) gsap.set(cue, { opacity: 0 });
  felt.style.overflow = 'hidden';
  felt.style.paddingBottom = '0.08em';

  const comeUp = (tl: gsap.core.Timeline, at: number | string, dur = 2.2) => {
    tl.to(hero, { intro: 1, duration: dur, ease: 'power2.inOut' }, at)
      .to(hero, { typeIn: 1, duration: dur * 0.9, ease: 'power2.out' }, `<+${dur * 0.25}`)
      .to(chars, { yPercent: 0, opacity: 1, duration: 1.3, ease: 'expo.out', stagger: 0.045 }, `<+0.25`)
      .to(copy, { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out' }, '<+0.3')
      .to(nav, { opacity: 1, duration: 1.0, ease: 'power2.out' }, '<')
      .to(cue, { opacity: 1, duration: 1.2 }, '<+0.4');
  };

  if (opts.reduced) {
    gsap.set(hero, { intro: 1, typeIn: 1 });
    gsap.set(chars, { yPercent: 0, opacity: 1 });
    gsap.set([copy, nav, cue], { opacity: 1, y: 0 });
    finish();
    return;
  }

  if (opts.returning) {
    intro.classList.add('is-done');
    const tl = gsap.timeline({ onComplete: () => opts.onDone() });
    tl.to(hero, { sweepX: 4, sweepPower: 0.6, duration: 1.2, ease: 'power2.inOut' }, 0).to(hero, { sweepPower: 0, duration: 0.6 }, 1.0);
    comeUp(tl, 0.1, 1.6);
    return;
  }

  const strokes = mark.querySelectorAll<SVGPathElement>('.wm-main path');
  const ghostR = mark.querySelector<SVGGElement>('.wm-ghost--r');
  const ghostB = mark.querySelector<SVGGElement>('.wm-ghost--b');
  gsap.set(mark.querySelectorAll('path'), { strokeDasharray: 1, strokeDashoffset: 1 });
  gsap.set(ghostR, { x: -9, opacity: 0.9 });
  gsap.set(ghostB, { x: 9, opacity: 0.9 });

  const tl = gsap.timeline({ onComplete: finish, delay: 0.35 });
  // 1. the fragment of light
  tl.set(beam, { opacity: 1 })
    .fromTo(beam, { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: 'expo.inOut' }, 0)
    .to(beam, { scaleY: 0.2, opacity: 0, duration: 1.0, ease: 'power2.in' }, 1.25)
    // 2. the same light rakes the object, revealing only its edges
    .to(hero, { sweepPower: 1, duration: 0.5, ease: 'power1.in' }, 0.7)
    .to(hero, { sweepX: 4.2, duration: 2.6, ease: 'sine.inOut' }, 0.7)
    .to(hero, { intro: 0.22, duration: 1.8, ease: 'power2.inOut' }, 1.2)
    .to(hero, { sweepPower: 0, duration: 1.2, ease: 'power2.out' }, 2.8)
    // 3. the wordmark, drawn, fringes converging
    .to(mark.querySelectorAll('.wm-main path'), { strokeDashoffset: 0, duration: 1.3, ease: 'power3.inOut', stagger: 0.11 }, 1.5)
    .to(mark.querySelectorAll('.wm-ghost path'), { strokeDashoffset: 0, duration: 1.5, ease: 'power3.inOut', stagger: 0.11 }, 1.45)
    .to([ghostR, ghostB], { x: 0, duration: 2.0, ease: 'expo.out' }, 1.9)
    .to([ghostR, ghostB], { opacity: 0, duration: 1.0 }, 3.0)
    .to(line, { opacity: 1, duration: 1.0, ease: 'power2.out' }, 2.7)
    // 4. hand-over: the mark flies into the navigation
    .add(() => {
      const from = mark.getBoundingClientRect();
      const to = navMark.getBoundingClientRect();
      const s = to.width / from.width;
      gsap.to(mark, {
        x: to.left + to.width / 2 - (from.left + from.width / 2),
        y: to.top + to.height / 2 - (from.top + from.height / 2),
        scale: s,
        duration: 1.5,
        ease: 'expo.inOut',
      });
      gsap.to(mark, { '--wm-w': 7.5, duration: 1.5, ease: 'expo.inOut' });
      gsap.to(mark, { opacity: 0, duration: 0.3, delay: 1.35 });
    }, 3.8)
    .to(line, { opacity: 0, y: -8, duration: 0.6 }, 3.8);
  comeUp(tl, 4.0, 2.4);

  // anyone can skip it
  const skip = () => {
    if (tl.progress() < 0.98) tl.progress(1);
    gsap.set(mark, { opacity: 0 });
    window.removeEventListener('keydown', skip);
    window.removeEventListener('pointerdown', skip);
    window.removeEventListener('wheel', skip);
    window.removeEventListener('touchstart', skip);
  };
  window.addEventListener('keydown', skip);
  window.addEventListener('pointerdown', skip);
  window.addEventListener('wheel', skip, { passive: true });
  window.addEventListener('touchstart', skip, { passive: true });
}
