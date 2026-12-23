import { createStore, useStore } from './store';

export type Overlay = null | 'menu' | 'search' | 'bag';
export const overlay = createStore<Overlay>(null);
export const useOverlay = () => useStore(overlay);

// The element that opened an overlay, so focus can return to it on close.
let opener: HTMLElement | null = null;
export function openOverlay(which: Exclude<Overlay, null>) {
  if (overlay.get() === null) opener = document.activeElement as HTMLElement | null;
  overlay.set(which);
}
export function closeOverlay() {
  if (overlay.get() === null) return;
  overlay.set(null);
  const el = opener;
  opener = null;
  requestAnimationFrame(() => el?.focus?.({ preventScroll: true }));
}

export const navTone = createStore<'dark' | 'light'>('dark');
export const quiet = createStore(false);
