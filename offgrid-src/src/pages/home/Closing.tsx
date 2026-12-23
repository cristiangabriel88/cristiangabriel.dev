import { useEffect, useRef } from 'react';
import { Img } from '../../components/Img';
import { href } from '../../lib/router';
import { gsap } from '../../lib/scroll';
import { isReduced } from '../../lib/motion';
import { quiet } from '../../lib/ui';
import { useStore } from '../../lib/store';

export function Closing() {
  const root = useRef<HTMLElement>(null);
  const isQuiet = useStore(quiet);

  useEffect(() => {
    if (isReduced() || !root.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.closing-media img', { scale: 1.18, yPercent: -6 }, { scale: 1, yPercent: 0, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom bottom', scrub: true } });
    }, root);
    return () => ctx.revert();
  }, []);

  // Quiet mode: the interface steps back and leaves the landscape.
  // Any key, click or scroll ends it.
  useEffect(() => {
    if (!isQuiet) return;
    document.documentElement.classList.add('quiet');
    const end = () => quiet.set(false);
    const t = window.setTimeout(() => {
      window.addEventListener('keydown', end);
      window.addEventListener('pointerdown', end);
      window.addEventListener('wheel', end, { passive: true });
      window.addEventListener('touchmove', end, { passive: true });
    }, 300);
    return () => {
      window.clearTimeout(t);
      document.documentElement.classList.remove('quiet');
      window.removeEventListener('keydown', end);
      window.removeEventListener('pointerdown', end);
      window.removeEventListener('wheel', end);
      window.removeEventListener('touchmove', end);
    };
  }, [isQuiet]);
  useEffect(() => () => quiet.set(false), []);

  return (
    <section ref={root} className={`closing on-dark ${isQuiet ? 'is-quiet' : ''}`} data-tone="dark" data-snap>
      <div className="closing-media">
        <Img k="closing" alt="A lit tent on dark ground under a sky full of stars" fill sizes="100vw" />
        <div className="closing-shade" aria-hidden="true" />
      </div>
      <div className="closing-copy wrap">
        <h2 className="display">The rest is<br />out there.</h2>
        <div className="closing-actions">
          <a className="link ruled" href={href('/equipment')}>Explore the collection</a>
          <button className="link ruled" onClick={() => quiet.set(true)}>Stay a while</button>
        </div>
      </div>
      <p className="closing-hint small" aria-hidden={!isQuiet}>Click or press any key to return</p>
    </section>
  );
}
