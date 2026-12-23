import { useCallback, useEffect, useRef, useState } from 'react';
import { productBySlug, formatWeight, type Product as P } from '../data/products';
import { Img, src, meta } from '../components/Img';
import { Drawing } from '../components/Drawing';
import { Buy } from '../components/Buy';
import { ArrowIcon } from '../components/Icons';
import { href } from '../lib/router';
import { money } from '../lib/bag';
import { gsap } from '../lib/scroll';
import { isReduced } from '../lib/motion';

type Slide = { kind: 'drawing' } | { kind: 'photo'; k: string; caption: string };

// Gallery: the elevation drawing first, then photographs from the field.
// Arrow keys and thumbnails change slide; hovering a photograph opens a loupe.
function Gallery({ product, tint }: { product: P; tint: string }) {
  const slides: Slide[] = [{ kind: 'drawing' }, ...product.gallery.map((g) => ({ kind: 'photo' as const, ...g }))];
  const [i, setI] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => setI(0), [product.slug]);

  const go = useCallback((n: number) => setI((n + slides.length) % slides.length), [slides.length]);
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(i + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(i - 1); }
  };
  const loupe = (e: React.PointerEvent) => {
    const el = stage.current;
    if (!el || e.pointerType === 'touch') return;
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    el.style.setProperty('--lx', x + 'px');
    el.style.setProperty('--ly', y + 'px');
    const s = slides[i];
    const m = s.kind === 'photo' ? meta(s.k) : undefined;
    const lens = el.querySelector<HTMLElement>('.is-on .gallery-loupe');
    if (!m || !lens) return;
    // The photograph covers the stage; show the same point at 2.2x under the lens.
    const ZOOM = 2.2, R = lens.offsetWidth / 2;
    const cover = Math.max(r.width / m.w, r.height / m.h);
    const iw = m.w * cover, ih = m.h * cover;
    lens.style.backgroundSize = `${iw * ZOOM}px ${ih * ZOOM}px`;
    lens.style.backgroundPosition = `${R - (x + (iw - r.width) / 2) * ZOOM}px ${R - (y + (ih - r.height) / 2) * ZOOM}px`;
  };
  const cur = slides[i];

  return (
    <div className="gallery" role="group" aria-roledescription="carousel" aria-label={`${product.name} images`}>
      <div ref={stage} className={`gallery-stage ${cur.kind === 'photo' ? 'has-loupe' : ''}`} tabIndex={0} onKeyDown={onKey} onPointerMove={loupe} aria-label={`Image ${i + 1} of ${slides.length}. Use the left and right arrow keys to change image.`}>
        {slides.map((s, n) => (
          <div key={n} className={`gallery-slide ${n === i ? 'is-on' : ''}`} aria-hidden={n !== i}>
            {s.kind === 'drawing' ? (
              <div className="gallery-sheet" style={{ ['--tint' as string]: tint }}>
                <Drawing slug={product.slug} dims />
              </div>
            ) : (
              <>
                <Img k={s.k} alt={s.caption} fill sizes="(min-width: 900px) 58vw, 100vw" eager={n === 1} />
                <div className="gallery-loupe" style={{ backgroundImage: n === i ? `url(${src(s.k)})` : undefined }} aria-hidden="true" />
              </>
            )}
          </div>
        ))}
        <div className="gallery-arrows">
          <button onClick={() => go(i - 1)} aria-label="Previous image"><ArrowIcon dir="left" /></button>
          <button onClick={() => go(i + 1)} aria-label="Next image"><ArrowIcon /></button>
        </div>
      </div>
      <div className="gallery-foot">
        <p className="small muted gallery-caption" aria-live="polite">
          {cur.kind === 'drawing' ? `Elevation, with ${product.finishes.length > 1 ? 'the selected finish' : 'finish'} shown as a tint.` : cur.caption}
        </p>
        <div className="gallery-thumbs">
          {slides.map((s, n) => (
            <button key={n} className={`gallery-thumb ${n === i ? 'is-on' : ''}`} onClick={() => setI(n)} aria-label={`Show image ${n + 1}`} aria-current={n === i}>
              {s.kind === 'drawing' ? <Drawing slug={product.slug} /> : <Img k={s.k} alt="" sizes="80px" ratio="1 / 1" />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Product({ slug }: { slug: string }) {
  const p = productBySlug(slug)!;
  const root = useRef<HTMLDivElement>(null);
  const [finish, setFinish] = useState(0);
  useEffect(() => setFinish(0), [slug]);

  useEffect(() => {
    if (isReduced() || !root.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.pd-context img', { scale: 1.16 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.pd-context', start: 'top bottom', end: 'bottom top', scrub: true } });
    }, root);
    return () => ctx.revert();
  }, [slug]);

  return (
    <div ref={root} className="pd">
      <section className="pd-top wrap" data-tone="light">
        <Gallery product={p} tint={p.finishes[finish]?.hex ?? p.finishes[0].hex} />
        <div className="pd-info">
          <nav aria-label="Breadcrumb" className="small muted pd-crumb">
            <a className="link" href={href('/equipment')}>Equipment</a> / {p.category}
          </nav>
          <h1 className="pname pd-name">{p.name}</h1>
          <p className="lead pd-purpose">{p.purpose}</p>
          <p className="pd-price head num">{money(p.price)}</p>
          <Buy product={p} onFinish={setFinish} />
          <ul className="pd-facts small">
            <li><span className="muted">Weight</span><span className="num">{formatWeight(p.weight)}</span></li>
            <li><span className="muted">In the box</span><span>{p.included.length} items</span></li>
            <li><span className="muted">Repairs</span><span>Parts and patches included</span></li>
          </ul>
          <p className="small muted pd-concept">OFFGRID is a concept brand. This product does not exist and cannot be bought.</p>
        </div>
      </section>

      <section className="pd-story wrap" data-tone="light">
        <p className="serif pd-intro">{p.intro}</p>
        <div className="pd-text">
          {p.description.map((d, i) => (
            <p key={i}>{d}</p>
          ))}
        </div>
      </section>

      <section className="pd-context on-dark" data-tone="dark">
        <Img k={p.context.k} alt="" fill sizes="100vw" />
        <div className="pd-context-shade" aria-hidden="true" />
        <p className="display wrap">{p.context.line}</p>
      </section>

      <section className="pd-details wrap" data-tone="light">
        <h2 className="title">Details</h2>
        <ul className="pd-detail-list">
          {p.details.map((d) => (
            <li key={d.title}>
              <h3 className="head">{d.title}</h3>
              <p className="muted">{d.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="pd-specs wrap" data-tone="light">
        <div className="pd-specs-col">
          <h2 className="title">Specifications</h2>
          <dl className="specs">
            {p.specs.map(([k, v]) => (
              <div key={k}><dt className="muted">{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
        </div>
        <div className="pd-specs-col pd-included">
          <h2 className="title">In the box</h2>
          <ul>
            {p.included.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <div className="pd-sheet-small"><Drawing slug={p.slug} dims /></div>
        </div>
      </section>

      <section className="pd-related wrap" data-tone="light">
        <h2 className="title">Works with</h2>
        <div className="pd-related-grid">
          {p.related.map((s) => {
            const r = productBySlug(s)!;
            return (
              <a key={s} className="related" href={href(`/equipment/${r.slug}`)}>
                <Img k={r.cover} alt="" sizes="(min-width: 900px) 30vw, 80vw" ratio="4 / 5" className="related-photo" />
                <div className="related-meta">
                  <h3 className="pname">{r.name}</h3>
                  <span className="num">{money(r.price)}</span>
                  <p className="small muted">{r.category}</p>
                </div>
              </a>
            );
          })}
        </div>
      </section>
    </div>
  );
}
