/**
 * The AETHR wordmark, drawn as hairline strokes. The A has no crossbar: the
 * missing line is the house's idea of where an object begins. The E's middle
 * arm floats free of its stem for the same reason.
 */
export const LETTERS: Array<{ ch: string; d: string; len: number }> = [
  { ch: 'A', d: 'M2 100 L40 2 L78 100', len: 212 },
  { ch: 'E', d: 'M120 2 V100 M120 2 H168 M133 50 H162 M120 100 H168', len: 223 },
  { ch: 'T', d: 'M198 2 H264 M231 2 V100', len: 166 },
  { ch: 'H', d: 'M298 2 V100 M354 2 V100 M298 48 H354', len: 252 },
  { ch: 'R', d: 'M392 100 V2 H420 A24 24 0 0 1 420 50 H392 M416 50 L450 100', len: 290 },
];
export const VIEWBOX = '-2 -4 456 108';

export function wordmarkSVG(opts: { split?: boolean; ghosts?: boolean; title?: boolean } = {}) {
  const paths = LETTERS.map((l, i) => `<path class="wm-l wm-l${i}" d="${l.d}" pathLength="1"/>`).join('');
  const ghost = (cls: string) => `<g class="wm-ghost ${cls}">${LETTERS.map((l) => `<path d="${l.d}" pathLength="1"/>`).join('')}</g>`;
  return `<svg class="wm" viewBox="${VIEWBOX}" ${opts.title ? 'role="img" aria-label="AETHR"' : 'aria-hidden="true" focusable="false"'}>
    ${opts.ghosts ? ghost('wm-ghost--r') + ghost('wm-ghost--b') : ''}
    <g class="wm-main">${paths}</g>
  </svg>`;
}

export function mountWordmarks() {
  document.querySelectorAll<HTMLElement>('[data-wordmark]').forEach((el) => {
    const kind = el.dataset.wordmark;
    el.innerHTML = wordmarkSVG({ ghosts: kind === 'intro', title: kind === 'footer' });
  });
}
