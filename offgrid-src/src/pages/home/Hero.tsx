import { useEffect, useRef, useState } from 'react';
import { Img } from '../../components/Img';
import { href } from '../../lib/router';
import { gsap } from '../../lib/scroll';
import { isReduced } from '../../lib/motion';

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const [ready, setReady] = useState(false);

  // Start the opening as soon as the photograph has arrived, or shortly after if it is slow.
  useEffect(() => {
    const img = root.current?.querySelector<HTMLImageElement>('.hero-media img');
    const go = () => setReady(true);
    const t = window.setTimeout(go, 900);
    if (img?.complete) go();
    else img?.addEventListener('load', go, { once: true });
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (isReduced() || !root.current) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
      });
      tl.to('.hero-zoom', { scale: 1.1, yPercent: 4 }, 0)
        .to('.hero-shade', { opacity: 0.7 }, 0)
        .to('.hero-copy', { yPercent: -14, opacity: 0, duration: 0.55 }, 0);
    }, root);
    // The drifting fog rests while the hero is out of sight.
    const io = new IntersectionObserver(([e]) => root.current?.classList.toggle('is-away', !e.isIntersecting));
    io.observe(root.current);
    return () => {
      ctx.revert();
      io.disconnect();
    };
  }, []);

  return (
    <section ref={root} className={`hero on-dark ${ready ? 'is-ready' : ''}`} data-tone="dark" aria-label="OFFGRID">
      <div className="hero-media">
        <div className="hero-zoom">
          <Img k="hero" alt="A single tent pitched on a high meadow above a valley filled with cloud" eager fill sizes="100vw" />
        </div>
        <div className="hero-fog" aria-hidden="true" />
        <div className="hero-shade" aria-hidden="true" />
      </div>
      <div className="hero-copy wrap">
        <h1 className="hero-title">
          <span className="line"><span>Go further.</span></span>
          <span className="line"><span>Take less.</span></span>
        </h1>
        <div className="hero-side">
          <p className="lead">Equipment for a life beyond the familiar.</p>
          <a className="btn light" href={href('/equipment')}>Explore equipment</a>
        </div>
      </div>
    </section>
  );
}
