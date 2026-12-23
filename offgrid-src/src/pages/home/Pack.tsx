import { useState } from 'react';
import { kits } from '../../data/kits';
import { products, productBySlug, formatWeight } from '../../data/products';
import { Drawing } from '../../components/Drawing';
import { AnimatedNumber } from '../../components/AnimatedNumber';
import { bag, money } from '../../lib/bag';
import { href } from '../../lib/router';
import { openOverlay } from '../../lib/ui';

// Pack for the Unknown: pick the kind of time you have, see what comes with you.
export function Pack() {
  const [id, setId] = useState('weekend');
  const [done, setDone] = useState(false);
  const kit = kits.find((k) => k.id === id)!;
  const inKit = new Map(kit.items.map((i) => [i.slug, i.why]));
  const weight = kit.items.reduce((n, i) => n + productBySlug(i.slug)!.weight, 0);
  const price = kit.items.reduce((n, i) => n + productBySlug(i.slug)!.price, 0);

  const keys = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (i + d + kits.length) % kits.length;
    setId(kits[n].id);
    ((e.currentTarget as HTMLElement).parentElement?.children[n] as HTMLElement | undefined)?.focus();
  };
  const addAll = () => {
    kit.items.forEach((i) => {
      const p = productBySlug(i.slug)!;
      bag.add(p.slug, p.finishes[0].name + (p.sizes ? `, size ${p.sizes[1]}` : ''));
    });
    setDone(true);
    window.setTimeout(() => setDone(false), 1800);
    window.setTimeout(() => openOverlay('bag'), 380);
  };

  return (
    <section id="pack" className="pack" data-tone="light" data-snap>
      <div className="wrap">
        <header className="pack-head">
          <h2 className="display">Pack for the unknown</h2>
          <p className="lead muted">Tell us how long you have. We will tell you what to take, and what to leave.</p>
        </header>

        <div className="pack-choices" role="radiogroup" aria-label="How long are you going for?">
          {kits.map((k, i) => (
            <button key={k.id} role="radio" aria-checked={k.id === id} tabIndex={k.id === id ? 0 : -1} className="pack-choice" onClick={() => setId(k.id)} onKeyDown={(e) => keys(e, i)}>
              <span className="head">{k.label}</span>
              <span className="small muted">{k.span}</span>
            </button>
          ))}
        </div>

        <div className="pack-board">
          <ul className="pack-shelf" aria-label={`Equipment for ${kit.label.toLowerCase()}`}>
            {products.map((p) => {
              const why = inKit.get(p.slug);
              return (
                <li key={p.slug} className={`pack-item ${why ? 'is-in' : 'is-out'}`}>
                  <a href={href(`/equipment/${p.slug}`)} aria-label={`${p.name}. ${why ?? 'Not needed for this trip.'}`}>
                    <Drawing slug={p.slug} />
                    <span className="pname pack-name">{p.name}</span>
                    <span className="small muted pack-why">{why ?? 'Stays home this time.'}</span>
                  </a>
                </li>
              );
            })}
          </ul>

          <aside className="pack-summary" aria-live="polite">
            <p key={kit.id} className="lead pack-line">{kit.line}</p>
            <dl className="pack-totals">
              <div><dt className="small muted">Pieces</dt><dd className="head"><AnimatedNumber value={kit.items.length} /> of {products.length}</dd></div>
              <div><dt className="small muted">Carried weight</dt><dd className="head"><AnimatedNumber value={weight} format={(n) => formatWeight(n)} /></dd></div>
              <div><dt className="small muted">Together</dt><dd className="head"><AnimatedNumber value={price} format={(n) => money(Math.round(n))} /></dd></div>
            </dl>
            <p key={kit.id + 'l'} className="serif-i pack-leave">{kit.leave}</p>
            <button className={`btn ${done ? 'is-done' : ''}`} onClick={addAll}>
              <span className="swap"><span>Add these {kit.items.length} to bag</span><span aria-hidden={!done}>Added to bag</span></span>
            </button>
          </aside>
        </div>
      </div>
    </section>
  );
}
