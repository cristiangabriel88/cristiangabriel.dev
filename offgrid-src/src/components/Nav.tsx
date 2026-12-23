import { useEffect, useState } from 'react';
import { Wordmark } from './Wordmark';
import { SearchIcon } from './Icons';
import { href, type Route } from '../lib/router';
import { navTone, openOverlay, closeOverlay, useOverlay, quiet } from '../lib/ui';
import { useStore } from '../lib/store';
import { useBag } from '../lib/bag';

const LINKS = [
  { to: '/equipment', label: 'Equipment', match: (r: Route) => r.name === 'product' || (r.name === 'home' && r.section === 'equipment') },
  { to: '/philosophy', label: 'Philosophy', match: (r: Route) => r.name === 'home' && r.section === 'philosophy' },
  { to: '/field-notes', label: 'Field Notes', match: (r: Route) => r.name === 'journal' || r.name === 'article' },
];

export function Nav({ route }: { route: Route }) {
  const tone = useStore(navTone);
  const isQuiet = useStore(quiet);
  const open = useOverlay();
  const { count } = useBag();
  const [compact, setCompact] = useState(false);
  const [bump, setBump] = useState(false);

  // The bar reads the section under it and takes that section's contrast.
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      setCompact(window.scrollY > 24);
      const els = document.elementsFromPoint(window.innerWidth / 2, 34);
      for (const el of els) {
        const t = (el as HTMLElement).closest?.('[data-tone]') as HTMLElement | null;
        if (t) {
          navTone.set(t.dataset.tone === 'dark' ? 'dark' : 'light');
          break;
        }
      }
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    const t = window.setTimeout(read, 120);
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    window.addEventListener('offgrid:tone', on);
    return () => {
      window.clearTimeout(t);
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', on);
      window.removeEventListener('resize', on);
      window.removeEventListener('offgrid:tone', on);
    };
  }, [route]);

  useEffect(() => {
    if (count === 0) return;
    setBump(true);
    const t = window.setTimeout(() => setBump(false), 500);
    return () => window.clearTimeout(t);
  }, [count]);

  const menuOpen = open === 'menu';
  const cls = ['nav', `tone-${menuOpen ? 'dark' : tone}`, compact && !menuOpen ? 'is-compact' : '', menuOpen ? 'menu-open' : '', isQuiet ? 'is-quiet' : ''].join(' ');

  return (
    <header className={cls}>
      <div className="nav-bar">
        <a className="nav-brand" href={href('/')} aria-label="OFFGRID, home" onClick={() => menuOpen && closeOverlay()}>
          <Wordmark />
        </a>
        <nav className="nav-links" aria-label="Primary">
          {LINKS.map((l) => (
            <a key={l.to} href={href(l.to)} className={`link ${l.match(route) ? 'is-on' : ''}`} aria-current={l.match(route) ? 'page' : undefined}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="nav-tools">
          <button className="nav-tool nav-search" onClick={() => openOverlay('search')} aria-label="Search" aria-haspopup="dialog">
            <SearchIcon />
            <span className="link nav-tool-label">Search</span>
          </button>
          <button className="nav-tool nav-bag" onClick={() => openOverlay('bag')} aria-label={`Bag, ${count} ${count === 1 ? 'item' : 'items'}`} aria-haspopup="dialog">
            <span className="link">Bag</span>
            <span className={`nav-count num ${bump ? 'is-bump' : ''} ${count ? 'has' : ''}`} aria-hidden="true">{count}</span>
          </button>
          <button className="nav-burger" onClick={() => (menuOpen ? closeOverlay() : openOverlay('menu'))} aria-expanded={menuOpen} aria-controls="menu" aria-label={menuOpen ? 'Close menu' : 'Open menu'}>
            <i /><i />
          </button>
        </div>
      </div>
    </header>
  );
}
