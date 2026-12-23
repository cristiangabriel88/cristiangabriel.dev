import { createStore, useStore } from './store';
import { productBySlug } from '../data/products';

export type BagLine = { slug: string; finish: string; qty: number };
const KEY = 'offgrid:bag';
const MAX_QTY = 9;

function load(): BagLine[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    if (!Array.isArray(raw)) return [];
    return raw
      .filter((l) => l && typeof l.slug === 'string' && productBySlug(l.slug))
      .map((l) => ({ slug: l.slug, finish: String(l.finish ?? ''), qty: Math.min(MAX_QTY, Math.max(1, l.qty | 0)) }));
  } catch {
    return [];
  }
}

const store = createStore<BagLine[]>(load());
store.subscribe(() => {
  try {
    localStorage.setItem(KEY, JSON.stringify(store.get()));
  } catch {
    /* storage unavailable: the bag still works for this visit */
  }
});
// Keep several open tabs in step.
window.addEventListener('storage', (e) => {
  if (e.key === KEY) store.set(load());
});

const same = (l: BagLine, slug: string, finish: string) => l.slug === slug && l.finish === finish;

export const bag = {
  add(slug: string, finish: string, qty = 1) {
    store.set((lines) => {
      const hit = lines.find((l) => same(l, slug, finish));
      if (hit) return lines.map((l) => (l === hit ? { ...l, qty: Math.min(MAX_QTY, l.qty + qty) } : l));
      return [...lines, { slug, finish, qty }];
    });
  },
  setQty(slug: string, finish: string, qty: number) {
    store.set((lines) =>
      qty <= 0
        ? lines.filter((l) => !same(l, slug, finish))
        : lines.map((l) => (same(l, slug, finish) ? { ...l, qty: Math.min(MAX_QTY, qty) } : l)),
    );
  },
  remove(slug: string, finish: string) {
    store.set((lines) => lines.filter((l) => !same(l, slug, finish)));
  },
  clear() {
    store.set([]);
  },
};

export function useBag() {
  const lines = useStore(store);
  const count = lines.reduce((n, l) => n + l.qty, 0);
  const subtotal = lines.reduce((n, l) => n + l.qty * (productBySlug(l.slug)?.price ?? 0), 0);
  return { lines, count, subtotal };
}

export const money = (n: number) => '€' + n.toLocaleString('en-IE');
