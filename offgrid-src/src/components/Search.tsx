import { useEffect, useMemo, useRef, useState } from 'react';
import { closeOverlay, openOverlay, useOverlay } from '../lib/ui';
import { useDialog } from '../lib/dialog';
import { navigate } from '../lib/router';
import { products } from '../data/products';
import { articles } from '../data/articles';
import { money } from '../lib/bag';
import { Img } from './Img';
import { CloseIcon, SearchIcon } from './Icons';

type Hit = { kind: 'Equipment' | 'Field Notes'; title: string; sub: string; meta: string; to: string; img: string; hay: string };

const INDEX: Hit[] = [
  ...products.map((p) => ({ kind: 'Equipment' as const, title: p.name, sub: p.purpose, meta: money(p.price), to: `/equipment/${p.slug}`, img: p.cover, hay: `${p.name} ${p.category} ${p.purpose} ${p.keywords}`.toLowerCase() })),
  ...articles.map((a) => ({ kind: 'Field Notes' as const, title: a.title, sub: a.dek, meta: `${a.minutes} min read`, to: `/field-notes/${a.slug}`, img: a.cover, hay: `${a.title} ${a.dek} ${a.keywords}`.toLowerCase() })),
];
const SUGGEST = ['backpack', 'shelter', 'light', 'cooking', 'carrying less'];

function find(q: string): Hit[] {
  const terms = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return INDEX.map((h) => {
    let score = 0;
    for (const t of terms) {
      if (!h.hay.includes(t)) return { h, score: 0 };
      score += h.title.toLowerCase().startsWith(t) ? 3 : h.title.toLowerCase().includes(t) ? 2 : 1;
    }
    return { h, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.h);
}

export function Search() {
  const open = useOverlay() === 'search';
  const ref = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  useDialog(open, ref, closeOverlay, input);

  const hits = useMemo(() => find(q), [q]);
  const shown = q.trim() ? hits : INDEX.filter((h) => h.kind === 'Equipment');

  useEffect(() => setActive(0), [q]);
  useEffect(() => {
    if (!open) return;
    const el = ref.current?.querySelector<HTMLElement>(`[data-i="${active}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [active, open]);

  // "/" or Ctrl/Cmd+K opens search from anywhere.
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement)?.tagName ?? '');
      if ((e.key === '/' && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        openOverlay('search');
      }
    };
    document.addEventListener('keydown', on);
    return () => document.removeEventListener('keydown', on);
  }, []);

  const go = (h: Hit) => {
    closeOverlay();
    setQ('');
    navigate(h.to);
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => Math.min(shown.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && shown[active]) {
      e.preventDefault();
      go(shown[active]);
    }
  };

  return (
    <div className="search" data-open={open} inert={!open}>
      <div className="scrim" onClick={closeOverlay} />
      <div ref={ref} className="search-sheet" role="dialog" aria-modal="true" aria-label="Search">
        <div className="search-field wrap">
          <SearchIcon />
          <input
            ref={input}
            type="text"
            role="combobox"
            aria-expanded={shown.length > 0}
            aria-controls="search-results"
            aria-activedescendant={shown[active] ? `hit-${active}` : undefined}
            aria-label="Search equipment and Field Notes"
            placeholder="Search equipment and stories"
            autoComplete="off"
            spellCheck={false}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onKey}
          />
          <button className="search-close" onClick={closeOverlay} aria-label="Close search">
            <span className="small muted search-esc">Esc</span>
            <CloseIcon />
          </button>
        </div>
        <div className="search-body wrap" data-lenis-prevent>
          {!q.trim() && (
            <p className="small muted search-hint">
              Try{' '}
              {SUGGEST.map((s, i) => (
                <span key={s}>
                  <button className="link ruled" onClick={() => { setQ(s); input.current?.focus(); }}>{s}</button>
                  {i < SUGGEST.length - 1 ? ', ' : ''}
                </span>
              ))}
            </p>
          )}
          {q.trim() && hits.length === 0 && (
            <p className="search-empty lead">
              Nothing matches “{q.trim()}”. <span className="muted">Search by what it does: carry, sleep, cook, drink, light, wear.</span>
            </p>
          )}
          <ul id="search-results" role="listbox" aria-label="Results" className="search-results">
            {shown.map((h, i) => (
              <li key={h.to} id={`hit-${i}`} data-i={i} role="option" aria-selected={i === active} className={i === active ? 'is-active' : ''} onMouseMove={() => setActive(i)} onClick={() => go(h)}>
                <Img k={h.img} alt="" sizes="96px" ratio="1 / 1" className="search-thumb" />
                <div className="search-text">
                  <span className={h.kind === 'Equipment' ? 'pname search-title' : 'serif search-title'}>{h.title}</span>
                  <span className="small muted">{h.sub}</span>
                </div>
                <span className="small muted search-kind">{h.kind}</span>
                <span className="small num search-meta">{h.meta}</span>
              </li>
            ))}
          </ul>
          <p className="small muted search-keys" aria-hidden="true">Arrow keys to move, Enter to open</p>
        </div>
      </div>
    </div>
  );
}
