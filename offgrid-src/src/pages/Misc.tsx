import { useState } from 'react';
import { bag, money, useBag } from '../lib/bag';
import { productBySlug, formatWeight } from '../data/products';
import { href } from '../lib/router';
import { Img } from '../components/Img';
import { Contours } from '../components/Contours';
import credits from '../data/credits.json';

type Credit = { key: string; title: string; author: string; license: string; source: string; url: string };

export function Checkout() {
  const { lines, count, subtotal } = useBag();
  const [placed, setPlaced] = useState<null | { count: number; total: number; weight: number }>(null);
  const weight = lines.reduce((n, l) => n + l.qty * (productBySlug(l.slug)?.weight ?? 0), 0);

  if (placed) {
    return (
      <div className="checkout wrap" data-tone="light">
        <div className="checkout-done">
          <h1 className="display">Nothing is on its way.</h1>
          <p className="lead">
            That was the end of the demonstration. Your {placed.count} {placed.count === 1 ? 'piece' : 'pieces'}, {formatWeight(placed.weight)} and {money(placed.total)} of imaginary equipment, have been unpacked again and the bag is empty.
          </p>
          <p className="lead muted">OFFGRID is a concept. No order was created, no details were collected and nothing was charged.</p>
          <a className="btn" href={href('/')}>Back to the start</a>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout wrap" data-tone="light">
      <header className="checkout-head">
        <h1 className="display">Checkout</h1>
        <p className="checkout-flag">
          <strong>This is a demonstration.</strong> OFFGRID is a fictional brand made as a design project. There is no payment step, no form to fill in, and nothing here can be bought.
        </p>
      </header>
      {lines.length === 0 ? (
        <div className="checkout-empty">
          <p className="lead">Your bag is empty, so there is nothing to pretend to buy.</p>
          <a className="btn" href={href('/equipment')}>Explore equipment</a>
        </div>
      ) : (
        <div className="checkout-grid">
          <ul className="checkout-lines">
            {lines.map((l) => {
              const p = productBySlug(l.slug)!;
              return (
                <li key={l.slug + l.finish}>
                  <Img k={p.cover} alt="" sizes="120px" ratio="1 / 1" className="checkout-thumb" />
                  <div>
                    <a className="pname link" href={href(`/equipment/${p.slug}`)}>{p.name}</a>
                    <p className="small muted">{l.finish}. Quantity {l.qty}.</p>
                  </div>
                  <span className="num">{money(p.price * l.qty)}</span>
                </li>
              );
            })}
          </ul>
          <aside className="checkout-summary">
            <dl>
              <div><dt className="muted">Pieces</dt><dd className="num">{count}</dd></div>
              <div><dt className="muted">Weight to carry</dt><dd className="num">{formatWeight(weight)}</dd></div>
              <div><dt className="muted">Delivery</dt><dd>Not applicable</dd></div>
              <div className="checkout-total"><dt>Total</dt><dd className="num">{money(subtotal)}</dd></div>
            </dl>
            <button
              className="btn wide"
              onClick={() => {
                setPlaced({ count, total: subtotal, weight });
                bag.clear();
                window.scrollTo(0, 0);
              }}
            >
              Finish the demonstration
            </button>
            <p className="small muted">Pressing this empties the bag. It does not place an order.</p>
          </aside>
        </div>
      )}
    </div>
  );
}

export function Credits() {
  const list = credits as Credit[];
  return (
    <div className="credits wrap" data-tone="light">
      <header className="credits-head">
        <h1 className="display">Photography</h1>
        <p className="lead muted">
          Every photograph on this site is in the public domain or released under CC0, and is used with thanks. The product drawings, the wordmark and the contour map were made for OFFGRID. Photographs show places and moods, not OFFGRID products, which do not exist.
        </p>
      </header>
      <ul className="credits-list">
        {list.map((c) => (
          <li key={c.key}>
            <Img k={c.key} alt="" sizes="120px" ratio="3 / 2" className="credits-thumb" />
            <div>
              <a className="link ruled" href={c.url} target="_blank" rel="noopener noreferrer">{c.title}</a>
              <p className="small muted">{c.author}. {c.license}, via {c.source}.</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function NotFound() {
  return (
    <div className="lost" data-tone="light">
      <Contours />
      <div className="wrap lost-inner">
        <h1 className="display">Off the map.</h1>
        <p className="lead muted">There is nothing at this address. Usually that is the goal, but probably not today.</p>
        <div className="lost-actions">
          <a className="btn" href={href('/')}>Back to the start</a>
          <a className="link ruled" href={href('/equipment')}>Explore equipment</a>
        </div>
      </div>
    </div>
  );
}
