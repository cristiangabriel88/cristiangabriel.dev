import { createStore, useStore } from './store';

// Full motion by default, whatever the system setting. Reduced motion is an explicit
// choice: the footer switch, or ?motion=reduced once.
const KEY = 'offgrid:motion';
type Pref = 'full' | 'reduced';

function initial(): boolean {
  let pref: string | null = null;
  try {
    const q = new URLSearchParams(window.location.search).get('motion');
    if (q === 'full' || q === 'reduced') localStorage.setItem(KEY, q);
    pref = localStorage.getItem(KEY);
  } catch {
    /* ignore */
  }
  return pref === 'reduced';
}

export const reducedStore = createStore<boolean>(initial());
export const isReduced = () => reducedStore.get();
export const useReduced = () => useStore(reducedStore);

export function setMotion(pref: Pref) {
  try {
    localStorage.setItem(KEY, pref);
  } catch {
    /* ignore */
  }
  // Scroll and timelines are wired at startup, so apply the change with a reload.
  window.location.reload();
}

const sync = () => document.documentElement.classList.toggle('reduced', reducedStore.get());
sync();
reducedStore.subscribe(sync);

export const EASE = 'cubic-bezier(.22,.7,.2,1)';
