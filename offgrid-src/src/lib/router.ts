import { useSyncExternalStore } from 'react';

// Hash routing: every route is index.html#/path, so deep links work on any
// static host and inside a subfolder without rewrite rules.
export type Route =
  | { name: 'home'; section?: string }
  | { name: 'product'; slug: string }
  | { name: 'journal' }
  | { name: 'article'; slug: string }
  | { name: 'checkout' }
  | { name: 'credits' }
  | { name: 'notfound' };

const HOME_SECTIONS = ['equipment', 'ridge-28', 'pack', 'philosophy'];

export function parse(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('?')[0].split('/').filter(Boolean).map(decodeURIComponent);
  if (parts.length === 0) return { name: 'home' };
  const [a, b] = parts;
  if (parts.length === 1 && HOME_SECTIONS.includes(a)) return { name: 'home', section: a };
  if (a === 'equipment' && parts.length === 2) return { name: 'product', slug: b };
  if (a === 'field-notes' && parts.length === 1) return { name: 'journal' };
  if (a === 'field-notes' && parts.length === 2) return { name: 'article', slug: b };
  if (a === 'checkout' && parts.length === 1) return { name: 'checkout' };
  if (a === 'credits' && parts.length === 1) return { name: 'credits' };
  return { name: 'notfound' };
}

const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
};
const getHash = () => window.location.hash;

export function useHash(): string {
  return useSyncExternalStore(subscribe, getHash);
}

export const href = (path: string) => '#' + (path.startsWith('/') ? path : '/' + path);

export function navigate(path: string) {
  const h = href(path);
  if (window.location.hash === h) window.dispatchEvent(new HashChangeEvent('hashchange'));
  else window.location.hash = h;
}
