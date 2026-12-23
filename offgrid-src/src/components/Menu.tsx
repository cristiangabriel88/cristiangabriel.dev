import { useRef } from 'react';
import { href } from '../lib/router';
import { closeOverlay, openOverlay, useOverlay } from '../lib/ui';
import { useDialog } from '../lib/dialog';
import { Img } from './Img';
import { useBag } from '../lib/bag';

const LINKS = [
  ['/equipment', 'Equipment'],
  ['/ridge-28', 'RIDGE 28'],
  ['/pack', 'Pack for the Unknown'],
  ['/philosophy', 'Philosophy'],
  ['/field-notes', 'Field Notes'],
] as const;

// Fullscreen navigation for small screens. Opens like a tent flap: one edge, slowly.
export function Menu() {
  const open = useOverlay() === 'menu';
  const ref = useRef<HTMLDivElement>(null);
  const { count } = useBag();
  useDialog(open, ref, closeOverlay);
  return (
    <div id="menu" ref={ref} className="menu on-dark" data-open={open} inert={!open} role="dialog" aria-modal="true" aria-label="Menu">
      <div className="menu-photo" aria-hidden="true">
        <Img k="menu" alt="" fill sizes="100vw" />
      </div>
      <nav className="menu-links" aria-label="Menu">
        {LINKS.map(([to, label], i) => (
          <a key={to} href={href(to)} onClick={closeOverlay} style={{ ['--i' as string]: i }}>
            <span>{label}</span>
          </a>
        ))}
      </nav>
      <div className="menu-foot" style={{ ['--i' as string]: LINKS.length }}>
        <button className="link ruled" onClick={() => openOverlay('search')}>Search</button>
        <button className="link ruled" onClick={() => openOverlay('bag')}>Bag ({count})</button>
        <p className="small muted">Less to carry. More to discover.</p>
      </div>
    </div>
  );
}
