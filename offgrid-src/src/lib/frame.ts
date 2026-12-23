/*
  A rectangular window onto a picture, opened and closed with transforms only.

  The outer box (overflow hidden) is translated and scaled to the window's rectangle;
  the inner box gets the exact inverse, so the picture itself stays put on screen.
  Unlike an animated clip-path, nothing is repainted: the GPU only moves layers.
*/
export type Inset = { t: number; r: number; b: number; l: number };

export function frame(outer: HTMLElement | null, inner: HTMLElement | null, start: Inset) {
  const st = { ...start, k: 1 };
  const apply = () => {
    if (!outer || !inner) return;
    const w = Math.max(0.004, 1 - (st.l + st.r) / 100);
    const h = Math.max(0.004, 1 - (st.t + st.b) / 100);
    const cx = (st.l / 100 + w / 2 - 0.5) * 100;
    const cy = (st.t / 100 + h / 2 - 0.5) * 100;
    outer.style.transform = `translate3d(${cx}%, ${cy}%, 0) scale(${w}, ${h})`;
    inner.style.transform = `scale(${1 / w}, ${1 / h}) translate3d(${-cx}%, ${-cy}%, 0) scale(${st.k})`;
  };
  apply();
  return { st, apply };
}

export const FULL: Inset = { t: 0, r: 0, b: 0, l: 0 };
