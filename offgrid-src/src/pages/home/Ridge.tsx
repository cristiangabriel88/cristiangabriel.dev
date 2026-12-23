import { useEffect, useRef } from 'react';
import { Img } from '../../components/Img';
import { Drawing } from '../../components/Drawing';
import { Buy } from '../../components/Buy';
import { productBySlug } from '../../data/products';
import { href } from '../../lib/router';
import { money } from '../../lib/bag';
import { gsap } from '../../lib/scroll';
import { useReduced } from '../../lib/motion';
import { frame, FULL, type Inset } from '../../lib/frame';

const ridge = productBySlug('ridge-28')!;

// Callouts for the storage chapter: a point on the drawing sheet, a side, a title and a note.
const CALLOUTS: { x: number; y: number; side: 'l' | 'r'; title: string; note: string }[] = [
  { x: 296, y: 107, side: 'r', title: 'Roll-top', note: 'Three rolls and one hook. No zip to fail.' },
  { x: 213, y: 256, side: 'r', title: 'Centre hook', note: 'Opens with one gloved hand.' },
  { x: 270, y: 340, side: 'r', title: 'Front pocket', note: 'Map, keys, the things you reach for.' },
  { x: 110, y: 190, side: 'l', title: 'Frame sheet', note: 'Slides out. The pack folds flat.' },
  { x: 90, y: 372, side: 'l', title: 'Side pockets', note: 'Hold ELEMENT upright, within reach.' },
  { x: 150, y: 441, side: 'l', title: 'Doubled base', note: '420D, where packs fail first.' },
];

const CHAPTERS = [
  { title: 'A closer weave.', text: 'The face is a 210 denier ripstop. Every fifth thread is heavier, so a tear stops at the next square instead of running.' },
  { title: 'Weather stays outside.', text: 'The waterproof layer is laminated to the inside of the fabric, where nothing can rub it off. Seams that face the sky are taped.' },
  { title: 'Sized for the things you use.', text: 'A shelter, a stove, a jacket and two days of food. At 28 litres there is no room for the things you would not.' },
];

function Callouts() {
  return (
    <svg className="ridge-callouts" viewBox="-250 0 900 500" aria-hidden="true">
      {CALLOUTS.map((c, i) => {
        const end = c.side === 'r' ? 430 : -30;
        const tx = c.side === 'r' ? end + 12 : end - 12;
        return (
          <g key={i} className="callout">
            <circle cx={c.x} cy={c.y} r="3.2" />
            <path d={`M${c.x} ${c.y}H${end}`} pathLength={1} />
            <text x={tx} y={c.y - 2} textAnchor={c.side === 'r' ? 'start' : 'end'} className="callout-title">{c.title}</text>
            <text x={tx} y={c.y + 16} textAnchor={c.side === 'r' ? 'start' : 'end'} className="callout-note">{c.note}</text>
          </g>
        );
      })}
    </svg>
  );
}

// Where each chapter is fully on screen, as a share of the timeline (6.6 long).
const RESTS = [0, 1.85, 2.85, 4.1, 5.3, 6.6].map((t) => t / 6.6);

const STATIC_FIGS = ['ridge-fabric', 'ridge-rain', 'ridge-context'];

function RidgeStatic() {
  return (
    <section id="ridge-28" className="ridge-static" data-tone="light">
      <div className="wrap ridge-static-head">
        <h2 className="pname ridge-static-name">RIDGE 28</h2>
        <p className="lead">{ridge.purpose}</p>
      </div>
      <div className="wrap ridge-static-sheet">
        <Drawing slug="ridge-28" dims />
        <ul>
          {CALLOUTS.map((c) => (
            <li key={c.title}><strong>{c.title}</strong><span className="muted">{c.note}</span></li>
          ))}
        </ul>
      </div>
      {STATIC_FIGS.map((k, i) => (
        <figure key={k} className="ridge-static-fig on-dark" data-tone="dark">
          <Img k={k} alt="" fill sizes="100vw" />
          <figcaption className="wrap">
            <h3 className="title">{CHAPTERS[i].title}</h3>
            <p className="lead">{CHAPTERS[i].text}</p>
          </figcaption>
        </figure>
      ))}
      <div className="wrap ridge-static-buy">
        <Img k="ridge-cover" alt="A walker with a pack on his back looks out over ridges fading into haze" sizes="(min-width: 900px) 40vw, 100vw" />
        <div>
          <h3 className="title">Ready when you are.</h3>
          <Buy product={ridge} />
          <a className="link ruled" href={href('/equipment/ridge-28')}>Full specifications</a>
        </div>
      </div>
    </section>
  );
}

export function Ridge() {
  const reduced = useReduced();
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (reduced || !root.current) return;
    const el = root.current;
    const stage = el.querySelector<HTMLElement>('.ridge-stage')!;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add({ wide: '(min-width: 900px)', narrow: '(max-width: 899.98px)' }, (m) => {
        const wide = !!m.conditions?.wide;
        const ink = gsap.utils.toArray<SVGGeometryElement>('.ridge-sheet .drawing-body > :not(.dash)');
        ink.forEach((p) => p.setAttribute('pathLength', '1'));
        gsap.set(ink, { strokeDasharray: 1, strokeDashoffset: 1 });

        // The drawing inks itself in while the section arrives, before anything is pinned.
        gsap.to(ink, {
          strokeDashoffset: 0, ease: 'none', stagger: { each: 0.03 },
          scrollTrigger: { trigger: el, start: 'top 75%', end: 'top top', scrub: true },
        });
        gsap.fromTo('.ridge-word', { xPercent: 6 }, { xPercent: -6, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top+=180% top', scrub: true } });

        const seed: Inset = wide ? { t: 36, r: 43, b: 36, l: 43 } : { t: 38, r: 30, b: 38, l: 30 };
        const side: Inset = wide ? { t: 11, r: 54, b: 11, l: 4.4 } : { t: 9, r: 5, b: 52, l: 5 };
        const wipe: Inset = { t: 0, r: 0, b: 0, l: 98 };
        const win = frame(el.querySelector('.ridge-frame'), el.querySelector('.ridge-frame-inner'), seed);
        const to = (inset: Inset, duration: number) => ({ ...inset, duration, onUpdate: win.apply });
        const setTone = (t: number) => {
          const dark = (t > 1.25 && t < 3.3) || (t > 4.75 && t < 5.75);
          const tone = dark ? 'dark' : 'light';
          if (stage.dataset.tone !== tone) {
            stage.dataset.tone = tone;
            window.dispatchEvent(new Event('offgrid:tone'));
          }
        };

        gsap.set('.ridge-frame', { autoAlpha: 0 });
        gsap.set('.ridge-layer', { autoAlpha: 0, scale: 1.12 });
        gsap.set('.ridge-layer-fabric', { autoAlpha: 1 });
        gsap.set('.ridge-chapter, .ridge-buy', { autoAlpha: 0, y: 24 });
        gsap.set('.ridge-list', { autoAlpha: 0, y: 20 });
        gsap.set('.callout', { autoAlpha: 0 });
        gsap.set('.callout path', { strokeDasharray: 1, strokeDashoffset: 1 });

        const tl = gsap.timeline({
          defaults: { ease: 'power2.inOut' },
          scrollTrigger: { trigger: '.ridge-track', start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: () => setTone(tl.time()) },
        });

        // 0 to 1: the product on its own.
        tl.to('.ridge-intro', { autoAlpha: 0, y: -20, duration: 0.4 }, 0.55)
          .to('.ridge-word', { autoAlpha: 0, duration: 0.4 }, 0.7)
          // 1 to 2: a window opens on the fabric and takes the whole screen.
          .to('.ridge-frame', { autoAlpha: 1, duration: 0.15, ease: 'none' }, 0.8)
          .to(win.st, to(FULL, 0.8), 0.85)
          .to('.ridge-layer-fabric', { scale: 1, duration: 1.6, ease: 'none' }, 0.85)
          .to('.ridge-chapter-0', { autoAlpha: 1, y: 0, duration: 0.3 }, 1.5)
          .to('.ridge-chapter-0', { autoAlpha: 0, y: -24, duration: 0.3 }, 2.15)
          // 2 to 3: rain.
          .to('.ridge-layer-rain', { autoAlpha: 1, duration: 0.5, ease: 'none' }, 2.2)
          .to('.ridge-layer-rain', { scale: 1, duration: 1.4, ease: 'none' }, 2.2)
          .to('.ridge-chapter-1', { autoAlpha: 1, y: 0, duration: 0.3 }, 2.55)
          .to('.ridge-chapter-1', { autoAlpha: 0, y: -24, duration: 0.3 }, 3.1)
          // 3 to 4.4: back to the drawing, now annotated.
          .to(win.st, to(seed, 0.6), 3.15)
          .to('.ridge-frame', { autoAlpha: 0, duration: 0.15, ease: 'none' }, 3.6)
          .to('.ridge-sheet .drawing-dims', { autoAlpha: 0, duration: 0.2 }, 3.2);
        if (wide) {
          tl.to('.callout', { autoAlpha: 1, duration: 0.2, stagger: 0.09 }, 3.5).to('.callout path', { strokeDashoffset: 0, duration: 0.4, stagger: 0.09 }, 3.5);
        } else {
          tl.to('.ridge-drawing', { yPercent: -19, scale: 0.78, duration: 0.5 }, 3.3).to('.ridge-list', { autoAlpha: 1, y: 0, duration: 0.4 }, 3.55);
        }
        tl.to(wide ? '.callout' : '.ridge-list', { autoAlpha: 0, duration: 0.3 }, 4.45)
          .to('.ridge-drawing', { autoAlpha: 0, duration: 0.3 }, 4.5)
          // 4.5 to 5.5: outside.
          .set('.ridge-layer-rain, .ridge-layer-fabric', { autoAlpha: 0 }, 4.5)
          .set('.ridge-layer-context', { autoAlpha: 1 }, 4.5)
          .set('.ridge-frame', { autoAlpha: 1 }, 4.5)
          .to(win.st, { ...to(wipe, 0.001), ease: 'none' }, 4.5)
          .to(win.st, to(FULL, 0.6), 4.502)
          .to('.ridge-layer-context', { scale: 1, duration: 1.5, ease: 'none' }, 4.5)
          .to('.ridge-chapter-2', { autoAlpha: 1, y: 0, duration: 0.3 }, 4.95)
          .to('.ridge-chapter-2', { autoAlpha: 0, y: -24, duration: 0.3 }, 5.5)
          // 5.6 to 6.4: the photograph steps aside for the last decision.
          .to(win.st, to(side, 0.6), 5.55)
          .to('.ridge-frame-shade', { autoAlpha: 0, duration: 0.4 }, 5.55)
          .to('.ridge-layer-cover', { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'none' }, 5.55)
          .to('.ridge-buy', { autoAlpha: 1, y: 0, duration: 0.35 }, 5.9)
          .to({}, { duration: 0.35 }, 6.25);
        setTone(0);
      });
    }, el);
    return () => ctx.revert();
  }, [reduced]);

  if (reduced) return <RidgeStatic />;

  return (
    <section ref={root} id="ridge-28" className="ridge" aria-label="RIDGE 28">
      <div className="ridge-track">
        {RESTS.map((p, i) => (
          <i key={i} className="snap-mark" data-snap aria-hidden="true" style={{ top: `calc(${p.toFixed(4)} * (100% - 100svh))` }} />
        ))}
        <div className="ridge-stage" data-tone="light">
          <div className="ridge-floor" aria-hidden="true" />
          <p className="ridge-word pname" aria-hidden="true">RIDGE 28</p>
          <div className="ridge-drawing">
            <Drawing slug="ridge-28" dims className="ridge-sheet" />
            <Callouts />
          </div>
          <ul className="ridge-list">
            {CALLOUTS.map((c) => (
              <li key={c.title}><strong>{c.title}</strong><span className="muted">{c.note}</span></li>
            ))}
          </ul>
          <div className="ridge-intro wrap">
            <h2 className="pname">RIDGE 28</h2>
            <p className="lead">{ridge.purpose}</p>
            <p className="small muted num">{money(ridge.price)}</p>
          </div>
          <div className="ridge-frame on-dark">
            <div className="ridge-frame-inner">
            <Img k="ridge-fabric" alt="" fill sizes="100vw" className="ridge-layer ridge-layer-fabric" />
            <Img k="ridge-rain" alt="" fill sizes="100vw" className="ridge-layer ridge-layer-rain" />
            <Img k="ridge-context" alt="" fill sizes="100vw" className="ridge-layer ridge-layer-context" />
            <Img k="ridge-cover" alt="A walker with a pack on his back looks out over ridges fading into haze" fill sizes="(min-width: 900px) 50vw, 100vw" className="ridge-layer ridge-layer-cover" />
            <div className="ridge-frame-shade" aria-hidden="true" />
            </div>
          </div>
          {CHAPTERS.map((c, i) => (
            <div key={i} className={`ridge-chapter ridge-chapter-${i} on-dark wrap`}>
              <h3 className="title">{c.title}</h3>
              <p className="lead">{c.text}</p>
            </div>
          ))}
          <div className="ridge-buy">
            <h3 className="title">Ready when you are.</h3>
            <p className="muted">28 litres, 980 grams, three finishes.</p>
            <Buy product={ridge} compact />
            <a className="link ruled" href={href('/equipment/ridge-28')}>Full specifications</a>
          </div>
        </div>
      </div>
    </section>
  );
}
