import { useEffect, useRef } from 'react';
import { Img } from '../../components/Img';
import { gsap } from '../../lib/scroll';
import { isReduced } from '../../lib/motion';
import { frame, FULL } from '../../lib/frame';

export function Philosophy() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (isReduced() || !root.current) return;
    const ctx = gsap.context(() => {
      // The opening photograph widens from a framed print to the full window.
      const banner = frame(root.current!.querySelector('.phil-banner-clip'), root.current!.querySelector('.phil-banner-inner'), { t: 9, r: 7, b: 9, l: 7 });
      gsap.to(banner.st, { ...FULL, ease: 'none', onUpdate: banner.apply, scrollTrigger: { trigger: '.phil-banner', start: 'top bottom', end: 'top top', scrub: true } });
      gsap.fromTo('.phil-banner-clip img', { scale: 1.16 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.phil-banner', start: 'top bottom', end: 'bottom top', scrub: true } });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="philosophy" className="phil on-dark" data-tone="dark">
      <div className="phil-banner" data-snap>
        <div className="phil-banner-clip">
          <div className="phil-banner-inner">
            <Img k="phil-banner" alt="Evergreen forest on a steep slope, half hidden in low cloud" fill sizes="100vw" />
            <div className="phil-banner-shade" aria-hidden="true" />
          </div>
        </div>
        <div className="phil-banner-copy wrap">
          <h2 className="display phil-title">Designed around<br />what matters.</h2>
          <p className="lead phil-lede">
            We make few things, and we take a long time over them. Most of the work is deciding what not to make.
          </p>
        </div>
      </div>
    </section>
  );
}
