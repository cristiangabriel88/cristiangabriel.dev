import { useEffect, useRef } from 'react';
import { Contours } from '../../components/Contours';
import { gsap } from '../../lib/scroll';
import { isReduced } from '../../lib/motion';
import { products, formatWeight } from '../../data/products';

const WORDS = ['Less', 'to', 'carry.', 'More', 'to', 'discover.'];
const total = products.reduce((n, p) => n + p.weight, 0);

export function Statement() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (isReduced() || !root.current) return;
    const ctx = gsap.context(() => {
      // The sentence inks in word by word, at the pace of the scroll.
      gsap.fromTo(
        '.statement-word',
        { opacity: 0.13 },
        { opacity: 1, ease: 'none', stagger: 0.5, scrollTrigger: { trigger: root.current, start: 'top 80%', end: 'top 12%', scrub: true } },
      );
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <section ref={root} className="statement" data-tone="light" data-snap>
      <Contours />
      <div className="wrap statement-inner">
        <h2 className="statement-line display" aria-label="Less to carry. More to discover.">
          {WORDS.map((w, i) => (
            <span key={i} className={`statement-word ${i === 3 ? 'brk' : ''}`} aria-hidden="true">{w} </span>
          ))}
        </h2>
        <div className="statement-note">
          <p className="lead">
            OFFGRID makes six pieces of equipment for being outside: something to carry, somewhere to sleep, a flame, water, light and warmth.
          </p>
          <p className="lead muted">
            Together they weigh <span className="num">{formatWeight(total)}</span> and five of them fit inside the first.
          </p>
        </div>
      </div>
    </section>
  );
}
