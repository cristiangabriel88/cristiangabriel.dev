import { useEffect, useRef } from 'react';
import { Img } from '../../components/Img';
import { gsap } from '../../lib/scroll';
import { isReduced } from '../../lib/motion';
import { frame, FULL } from '../../lib/frame';

const PRINCIPLES = [
  { k: 'phil-purpose', alt: 'A narrow trail climbing through old forest in mist', title: 'Purpose over excess', text: 'Every feature should have a reason to exist. If we cannot say what a strap, a pocket or a setting is for in one sentence, it does not go on.' },
  { k: 'phil-long', alt: 'Dark conifers and bare rock above a still mountain lake', title: 'Built for the long run', text: 'Equipment should be designed with longevity, repair and continued use in mind. Standard parts, seams you can reach, and nothing glued that could be sewn.' },
  { k: 'phil-simple', alt: 'A walker standing small on a ridge under a wide sky', title: 'Freedom through simplicity', text: 'The less attention you give your equipment, the more attention you can give your surroundings. The best piece is the one you stop noticing.' },
];

export function Philosophy() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (isReduced() || !root.current) return;
    const ctx = gsap.context(() => {
      // The opening photograph widens from a framed print to the full window.
      const banner = frame(root.current!.querySelector('.phil-banner-clip'), root.current!.querySelector('.phil-banner-inner'), { t: 9, r: 7, b: 9, l: 7 });
      gsap.to(banner.st, { ...FULL, ease: 'none', onUpdate: banner.apply, scrollTrigger: { trigger: '.phil-banner', start: 'top bottom', end: 'top top', scrub: true } });
      gsap.fromTo('.phil-banner-clip img', { scale: 1.16 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.phil-banner', start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.utils.toArray<HTMLElement>('.principle').forEach((p, i) => {
        const photo = p.querySelector<HTMLElement>('.principle-photo');
        const win = frame(photo, photo?.querySelector('img') ?? null, i % 2 ? { t: 0, r: 0, b: 0, l: 98 } : { t: 0, r: 98, b: 0, l: 0 });
        win.st.k = 1.14;
        win.apply();
        gsap.to(win.st, { ...FULL, ease: 'power1.out', onUpdate: win.apply, scrollTrigger: { trigger: p, start: 'top 95%', end: 'top 10%', scrub: true } });
        gsap.to(win.st, { k: 1, ease: 'none', onUpdate: win.apply, scrollTrigger: { trigger: p, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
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
            We make few things, and we take a long time over them. Three ideas decide what gets made and, more often, what does not.
          </p>
        </div>
      </div>
      <div className="phil-body wrap">
        {PRINCIPLES.map((p, i) => (
          <article key={p.k} className={`principle principle-${i}`} data-snap>
            <Img k={p.k} alt={p.alt} sizes="(min-width: 900px) 50vw, 100vw" className="principle-photo" ratio={false} />
            <div className="principle-text">
              <h3 className="serif-i principle-title">{p.title}</h3>
              <p className="lead">{p.text}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
