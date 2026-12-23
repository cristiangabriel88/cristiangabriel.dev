import { useRef } from 'react';
import { closeOverlay, useOverlay } from '../lib/ui';
import { useDialog } from '../lib/dialog';
import { bag, money, useBag } from '../lib/bag';
import { productBySlug } from '../data/products';
import { href } from '../lib/router';
import { Img } from './Img';
import { AnimatedNumber } from './AnimatedNumber';
import { CloseIcon, MinusIcon, PlusIcon } from './Icons';

export function BagDrawer() {
  const open = useOverlay() === 'bag';
  const ref = useRef<HTMLDivElement>(null);
  const { lines, count, subtotal } = useBag();
  useDialog(open, ref, closeOverlay);
  return (
    <div className="bag" data-open={open} inert={!open}>
      <div className="scrim" onClick={closeOverlay} />
      <aside ref={ref} className="bag-panel" role="dialog" aria-modal="true" aria-label="Your bag">
        <header className="bag-head">
          <h2 className="head">Bag <span className="muted num">{count}</span></h2>
          <button className="bag-close" onClick={closeOverlay} aria-label="Close bag"><CloseIcon /></button>
        </header>
        {lines.length === 0 ? (
          <div className="bag-empty">
            <p className="serif-i bag-empty-line">Nothing packed yet.</p>
            <p className="muted">Start with the piece you would reach for first.</p>
            <a className="btn" href={href('/equipment')} onClick={closeOverlay}>Explore equipment</a>
          </div>
        ) : (
          <>
            <ul className="bag-lines" data-lenis-prevent>
              {lines.map((l) => {
                const p = productBySlug(l.slug)!;
                return (
                  <li key={l.slug + l.finish} className="bag-line">
                    <a href={href(`/equipment/${p.slug}`)} onClick={closeOverlay} tabIndex={-1} aria-hidden="true">
                      <Img k={p.cover} alt="" sizes="120px" ratio="4 / 5" className="bag-thumb" />
                    </a>
                    <div className="bag-info">
                      <div className="bag-row">
                        <a className="pname bag-name" href={href(`/equipment/${p.slug}`)} onClick={closeOverlay}>{p.name}</a>
                        <span className="num">{money(p.price * l.qty)}</span>
                      </div>
                      <p className="small muted">{l.finish}</p>
                      <div className="bag-row bag-controls">
                        <div className="qty" role="group" aria-label={`Quantity of ${p.name}`}>
                          <button onClick={() => bag.setQty(l.slug, l.finish, l.qty - 1)} aria-label="One fewer"><MinusIcon /></button>
                          <span className="num" aria-live="polite">{l.qty}</span>
                          <button onClick={() => bag.setQty(l.slug, l.finish, l.qty + 1)} aria-label="One more" disabled={l.qty >= 9}><PlusIcon /></button>
                        </div>
                        <button className="link ruled small" onClick={() => bag.remove(l.slug, l.finish)} aria-label={`Remove ${p.name}`}>Remove</button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <footer className="bag-foot">
              <div className="bag-row bag-total">
                <span>Subtotal</span>
                <AnimatedNumber value={subtotal} format={(n) => money(Math.round(n))} />
              </div>
              <p className="small muted">OFFGRID is a concept. Checkout is a demonstration and nothing is charged.</p>
              <a className="btn wide" href={href('/checkout')} onClick={closeOverlay}>Go to checkout</a>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
