import { useEffect, useRef, useState } from 'react';
import type { Product } from '../data/products';
import { bag, money } from '../lib/bag';
import { openOverlay } from '../lib/ui';

// Finish (and size) selection with the add-to-bag action. Shared by the
// RIDGE 28 feature and every product page.
export function Buy({ product, compact = false, onFinish }: { product: Product; compact?: boolean; onFinish?: (i: number) => void }) {
  const [finish, setFinish] = useState(0);
  const [size, setSize] = useState(product.sizes ? 1 : -1);
  const [done, setDone] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    setFinish(0);
    setSize(product.sizes ? 1 : -1);
    setDone(false);
  }, [product.slug, product.sizes]);

  const pick = (i: number) => {
    setFinish(i);
    onFinish?.(i);
  };
  const radioKeys = (e: React.KeyboardEvent, count: number, current: number, set: (i: number) => void) => {
    const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = (current + d + count) % count;
    set(next);
    const group = (e.currentTarget as HTMLElement).parentElement;
    (group?.children[next] as HTMLElement | undefined)?.focus();
  };
  const add = () => {
    const f = product.finishes[finish].name + (product.sizes ? `, size ${product.sizes[size]}` : '');
    bag.add(product.slug, f);
    setDone(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setDone(false), 1800);
    window.setTimeout(() => openOverlay('bag'), 380);
  };

  return (
    <div className={`buy ${compact ? 'is-compact' : ''}`}>
      <div className="buy-row">
        <span className="small muted">Finish</span>
        <span className="small">{product.finishes[finish].name}</span>
      </div>
      {product.finishes.length > 1 && (
        <div className="swatches" role="radiogroup" aria-label="Finish">
          {product.finishes.map((f, i) => (
            <button
              key={f.name}
              role="radio"
              aria-checked={i === finish}
              aria-label={f.name}
              tabIndex={i === finish ? 0 : -1}
              className="swatch"
              style={{ ['--c' as string]: f.hex }}
              onClick={() => pick(i)}
              onKeyDown={(e) => radioKeys(e, product.finishes.length, finish, pick)}
            >
              <i />
            </button>
          ))}
        </div>
      )}
      {product.sizes && (
        <>
          <div className="buy-row buy-row-size">
            <span className="small muted">Size</span>
            <span className="small">{product.sizes[size]}</span>
          </div>
          <div className="sizes" role="radiogroup" aria-label="Size">
            {product.sizes.map((s, i) => (
              <button key={s} role="radio" aria-checked={i === size} tabIndex={i === size ? 0 : -1} className="size" onClick={() => setSize(i)} onKeyDown={(e) => radioKeys(e, product.sizes!.length, size, setSize)}>
                {s}
              </button>
            ))}
          </div>
        </>
      )}
      <button className={`btn wide buy-add ${done ? 'is-done' : ''}`} onClick={add}>
        <span className="swap">
          <span>Add to bag, {money(product.price)}</span>
          <span aria-hidden={!done}>Added to bag</span>
        </span>
      </button>
      <span className="sr" role="status">{done ? `${product.name} added to bag` : ''}</span>
    </div>
  );
}
