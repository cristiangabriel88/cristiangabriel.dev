/**
 * Film grain tile, made once. Light and dark specks in equal measure with
 * random strength, so the layer adds texture with plain alpha blending and
 * leaves the average tone of the page where it was.
 */
export function mountGrain() {
  const el = document.querySelector<HTMLElement>('.grain');
  if (!el) return;
  const N = 192;
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const ctx = c.getContext('2d');
  if (!ctx) return;
  const img = ctx.createImageData(N, N);
  let seed = 1337;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = 0; i < N * N; i++) {
    const v = (rnd() + rnd() + rnd()) / 3 - 0.5; // soft, centred distribution
    const o = i * 4;
    const lum = v > 0 ? 255 : 0;
    img.data[o] = img.data[o + 1] = img.data[o + 2] = lum;
    img.data[o + 3] = Math.min(255, Math.abs(v) * 2 * 255 * 1.6);
  }
  ctx.putImageData(img, 0, 0);
  c.toBlob((b) => {
    if (!b) return;
    el.style.backgroundImage = `url(${URL.createObjectURL(b)})`;
    // one speck per device pixel: finer grain on dense screens
    const size = N / Math.min(2, Math.max(1, window.devicePixelRatio || 1));
    el.style.backgroundSize = `${size}px ${size}px`;
  });
}
