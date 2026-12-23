import { useEffect, useRef } from 'react';
import { products } from '../../data/products';
import { Img } from '../../components/Img';
import { Drawing } from '../../components/Drawing';
import { href } from '../../lib/router';
import { money } from '../../lib/bag';
import { gsap } from '../../lib/scroll';
import { isReduced } from '../../lib/motion';
import { useMedia } from '../../lib/media';

const ORDER = ['ridge-28', 'shelter-02', 'ember-01', 'halo', 'drift', 'element'];
const SIZES = ['(min-width: 900px) 56vw, 100vw', '(min-width: 900px) 30vw, 50vw', '(min-width: 900px) 30vw, 50vw', '(min-width: 900px) 46vw, 100vw', '(min-width: 900px) 46vw, 100vw', '(min-width: 900px) 30vw, 50vw'];

export function Collection() {
  const root = useRef<HTMLElement>(null);
  const list = ORDER.map((s) => products.find((p) => p.slug === s)!);
  // One screen per two pieces on wide windows, one piece per screen on phones.
  const wide = useMedia('(min-width: 900px)');
  const screens = wide ? [[0, 1], [2, 3], [4, 5]] : [[0], [1], [2], [3], [4], [5]];

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    // Each drawing is inked once, when its card first comes into view.
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-drawn');
          io.unobserve(e.target);
        }
      }),
      { rootMargin: '0px 0px -18% 0px' },
    );
    el.querySelectorAll('.piece-card').forEach((c) => io.observe(c));
    let ctx: gsap.Context | undefined;
    if (!isReduced()) {
      ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>('.piece-photo').forEach((photo) => {
          gsap.fromTo(photo.querySelector('img'), { yPercent: -5, scale: 1.12 }, { yPercent: 5, scale: 1.12, ease: 'none', scrollTrigger: { trigger: photo, start: 'top bottom', end: 'bottom top', scrub: true } });
        });
      }, el);
    }
    return () => {
      io.disconnect();
      ctx?.revert();
    };
  }, [wide]);

  return (
    <section ref={root} id="equipment" className="collection" data-tone="light">
      {screens.map((group, s) => (
        <div key={s} className={`collection-screen wrap screen-${s}`} data-snap>
          {s === 0 && (
            <header className="collection-head">
              <h2 className="display">Equipment</h2>
              <p className="lead muted">Six pieces, designed to work together and to be bought once.</p>
            </header>
          )}
          {group.map((i) => {
            const p = list[i];
            return (
              <article key={p.slug} className={`piece piece-${i}`}>
                <a className="piece-link" href={href(`/equipment/${p.slug}`)} aria-label={`${p.name}, ${p.category}, ${money(p.price)}`}>
                  <Img k={p.cover} alt="" sizes={SIZES[i]} className="piece-photo" ratio={false} />
                  <div className="piece-card">
                    <Drawing slug={p.slug} className="inkable" />
                  </div>
                </a>
                <div className="piece-meta">
                  <h3 className="pname">{p.name}</h3>
                  <span className="num piece-price">{money(p.price)}</span>
                  <p className="muted">{p.purpose}</p>
                </div>
              </article>
            );
          })}
        </div>
      ))}
    </section>
  );
}
