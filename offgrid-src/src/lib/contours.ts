// Contour lines for an invented piece of terrain: smooth value noise sampled
// on a grid, traced with marching squares. Deterministic, built once.
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function field(cols: number, rows: number, seed: number): number[][] {
  const rand = rng(seed);
  const G = 7;
  const lattice: number[][] = [];
  for (let y = 0; y <= G; y++) lattice.push(Array.from({ length: G + 2 }, () => rand()));
  const smooth = (t: number) => t * t * (3 - 2 * t);
  const at = (x: number, y: number) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const tx = smooth(x - xi), ty = smooth(y - yi);
    const a = lattice[yi][xi], b = lattice[yi][xi + 1], c = lattice[yi + 1][xi], d = lattice[yi + 1][xi + 1];
    return a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
  };
  const out: number[][] = [];
  for (let j = 0; j <= rows; j++) {
    const row: number[] = [];
    for (let i = 0; i <= cols; i++) {
      const u = (i / cols) * (G - 1), v = (j / rows) * (G - 2);
      row.push(at(u, v) * 0.72 + at((u * 2.1) % (G - 1), (v * 2.1) % (G - 2)) * 0.28);
    }
    out.push(row);
  }
  return out;
}

let cache: { d: string; index: boolean }[] | null = null;

export const CONTOUR_W = 1600;
export const CONTOUR_H = 900;

export function contours(): { d: string; index: boolean }[] {
  if (cache) return cache;
  const cols = 80, rows = 45;
  const f = field(cols, rows, 28);
  const sx = CONTOUR_W / cols, sy = CONTOUR_H / rows;
  const levels = 13;
  const result: { d: string; index: boolean }[] = [];
  for (let l = 1; l < levels; l++) {
    const iso = 0.16 + (l / levels) * 0.68;
    let d = '';
    const lerp = (a: number, b: number) => (iso - a) / (b - a);
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const tl = f[j][i], tr = f[j][i + 1], br = f[j + 1][i + 1], bl = f[j + 1][i];
        const code = (tl > iso ? 8 : 0) | (tr > iso ? 4 : 0) | (br > iso ? 2 : 0) | (bl > iso ? 1 : 0);
        if (code === 0 || code === 15) continue;
        const T = [(i + lerp(tl, tr)) * sx, j * sy];
        const R = [(i + 1) * sx, (j + lerp(tr, br)) * sy];
        const B = [(i + lerp(bl, br)) * sx, (j + 1) * sy];
        const L = [i * sx, (j + lerp(tl, bl)) * sy];
        const seg = (a: number[], b: number[]) => {
          d += `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
        };
        switch (code) {
          case 1: case 14: seg(L, B); break;
          case 2: case 13: seg(B, R); break;
          case 3: case 12: seg(L, R); break;
          case 4: case 11: seg(T, R); break;
          case 6: case 9: seg(T, B); break;
          case 7: case 8: seg(L, T); break;
          case 5: seg(L, T); seg(B, R); break;
          case 10: seg(L, B); seg(T, R); break;
        }
      }
    }
    result.push({ d, index: l % 4 === 0 });
  }
  cache = result;
  return result;
}
