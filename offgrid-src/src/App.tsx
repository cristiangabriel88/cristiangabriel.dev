import { Component, useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import { parse, useHash, href, type Route } from './lib/router';
import { refreshScroll, scrollToEl, scrollToY } from './lib/scroll';
import { closeOverlay, overlay } from './lib/ui';
import { Nav } from './components/Nav';
import { Menu } from './components/Menu';
import { Search } from './components/Search';
import { BagDrawer } from './components/BagDrawer';
import { Footer } from './components/Footer';
import { Home } from './pages/Home';
import { Product } from './pages/Product';
import { Journal, Article } from './pages/Journal';
import { Checkout, Credits, NotFound } from './pages/Misc';
import { productBySlug } from './data/products';
import { articleBySlug } from './data/articles';

const BASE_TITLE = 'OFFGRID';

function resolve(route: Route): { key: string; title: string; node: ReactNode } {
  switch (route.name) {
    case 'home':
      return { key: 'home', title: `${BASE_TITLE}, equipment for a life beyond the familiar (concept)`, node: <Home /> };
    case 'product': {
      const p = productBySlug(route.slug);
      if (p) return { key: `product:${p.slug}`, title: `${p.name}, ${p.category.toLowerCase()} | ${BASE_TITLE}`, node: <Product slug={p.slug} /> };
      break;
    }
    case 'journal':
      return { key: 'journal', title: `Field Notes | ${BASE_TITLE}`, node: <Journal /> };
    case 'article': {
      const a = articleBySlug(route.slug);
      if (a) return { key: `article:${a.slug}`, title: `${a.title} | Field Notes | ${BASE_TITLE}`, node: <Article slug={a.slug} /> };
      break;
    }
    case 'checkout':
      return { key: 'checkout', title: `Checkout (demonstration) | ${BASE_TITLE}`, node: <Checkout /> };
    case 'credits':
      return { key: 'credits', title: `Photography credits | ${BASE_TITLE}`, node: <Credits /> };
  }
  return { key: 'notfound', title: `Off the map | ${BASE_TITLE}`, node: <NotFound /> };
}

// If a page throws, say so plainly and offer the way back.
class Boundary extends Component<{ children: ReactNode; resetKey: string }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidUpdate(prev: { resetKey: string }) {
    if (prev.resetKey !== this.props.resetKey && this.state.failed) this.setState({ failed: false });
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="lost" data-tone="light">
        <div className="wrap lost-inner">
          <h1 className="display">This page did not load.</h1>
          <p className="lead muted">Something broke while drawing it. Reloading usually fixes it.</p>
          <div className="lost-actions">
            <button className="btn" onClick={() => window.location.reload()}>Reload the page</button>
            <a className="link ruled" href={href('/')}>Back to the start</a>
          </div>
        </div>
      </div>
    );
  }
}

// Scroll positions per address, so Back returns you to where you were.
const positions = new Map<string, number>();
let viaLink = false;
document.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest?.('a[href^="#/"]');
  if (a) viaLink = true;
});
document.documentElement.dataset.first = parse(window.location.hash).name;
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

export function App() {
  const hash = useHash();
  const route = useMemo(() => parse(hash), [hash]);
  const page = useMemo(() => resolve(route), [route]);
  const main = useRef<HTMLElement>(null);
  const prev = useRef<{ key: string; hash: string } | null>(null);
  const section = route.name === 'home' ? route.section : undefined;

  useLayoutEffect(() => {
    const before = prev.current;
    const first = before === null;
    const samePage = before?.key === page.key;
    if (before) positions.set(before.hash, window.scrollY);
    prev.current = { key: page.key, hash };
    const clicked = viaLink;
    viaLink = false;
    document.title = page.title;
    if (overlay.get()) closeOverlay();

    const target = section ? document.getElementById(section) : null;
    if (target) {
      // Let the new page lay out before measuring, then go. Glide only when already on the page.
      const id = requestAnimationFrame(() => {
        refreshScroll();
        scrollToEl(target, !samePage || first);
      });
      return () => cancelAnimationFrame(id);
    }
    if (samePage) {
      if (clicked) scrollToY(0);
      return;
    }
    const y = !clicked && !first ? positions.get(hash) ?? 0 : 0;
    scrollToY(y, true);
    const id = requestAnimationFrame(() => {
      refreshScroll();
      if (y) scrollToY(y, true);
    });
    if (!first) main.current?.focus({ preventScroll: true });
    return () => cancelAnimationFrame(id);
  }, [hash, page.key, page.title, section]);

  // Fonts and late images can move things: measure again once they settle.
  useEffect(() => {
    const t = window.setTimeout(refreshScroll, 600);
    document.fonts?.ready.then(() => refreshScroll());
    return () => window.clearTimeout(t);
  }, [page.key]);

  return (
    <>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); main.current?.focus(); main.current?.scrollIntoView(); }}>
        Skip to content
      </a>
      <Nav route={route} />
      <main id="main" ref={main} tabIndex={-1} key={page.key} className={`page page-${route.name}`}>
        <Boundary resetKey={page.key}>{page.node}</Boundary>
      </main>
      <Footer />
      <Menu />
      <Search />
      <BagDrawer />
    </>
  );
}
