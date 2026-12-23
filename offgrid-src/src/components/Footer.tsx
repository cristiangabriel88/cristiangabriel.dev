import { Wordmark } from './Wordmark';
import { href } from '../lib/router';
import { products } from '../data/products';
import { articles } from '../data/articles';
import { setMotion, useReduced } from '../lib/motion';

export function Footer() {
  const reduced = useReduced();
  return (
    <footer className="footer on-dark" data-tone="dark" data-snap="end">
      <div className="footer-top wrap">
        <p className="footer-line serif-i">Less to carry.<br />More to discover.</p>
        <nav className="footer-nav" aria-label="Footer">
          <div>
            <h3 className="small muted">Equipment</h3>
            <ul>
              {products.map((p) => (
                <li key={p.slug}><a className="link" href={href(`/equipment/${p.slug}`)}>{p.name}</a></li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="small muted">Field Notes</h3>
            <ul>
              {articles.map((a) => (
                <li key={a.slug}><a className="link" href={href(`/field-notes/${a.slug}`)}>{a.title}</a></li>
              ))}
              <li><a className="link" href={href('/field-notes')}>All notes</a></li>
            </ul>
          </div>
          <div>
            <h3 className="small muted">OFFGRID</h3>
            <ul>
              <li><a className="link" href={href('/philosophy')}>Philosophy</a></li>
              <li><a className="link" href={href('/pack')}>Pack for the Unknown</a></li>
              <li><a className="link" href={href('/credits')}>Photography credits</a></li>
              <li>
                <button className="link" onClick={() => setMotion(reduced ? 'full' : 'reduced')} aria-pressed={!reduced}>
                  Motion: {reduced ? 'reduced' : 'full'}
                </button>
              </li>
            </ul>
          </div>
        </nav>
      </div>
      <div className="footer-mark wrap" aria-hidden="true">
        <Wordmark />
      </div>
      <div className="footer-base wrap small muted">
        <p>OFFGRID is an independent concept. The brand, its products and prices are fictional and nothing here is for sale.</p>
        <p>Designed and built by <a className="link ruled" href="https://cristiangabriel.dev/">Cristian Gabriel</a>, 2026</p>
      </div>
    </footer>
  );
}
