/**
 * Liquid glass for DOM elements.
 *
 * 1. Refraction: for each element a displacement map is generated that
 *    matches its exact size and corner radius. The map is flat in the middle
 *    and bends strongly toward the rim, like a lens with a rounded bezel.
 *    Three displacement passes with slightly different strengths are split
 *    by colour channel and recombined, which gives chromatic dispersion
 *    along the edge. Used as backdrop-filter: url(#...) where the browser
 *    supports SVG backdrop filters (Chromium); elsewhere the CSS blur layer
 *    stands in.
 * 2. Specular: highlight position and rim angle follow the pointer.
 * 3. Press: a spring squashes the glass toward the point of contact and lets
 *    it overshoot on release.
 */
const SVGNS = 'http://www.w3.org/2000/svg';
let uid = 0;

const supportsSvgBackdrop = (() => {
  const ua = navigator.userAgent;
  const chromium = /Chrome\/\d+/.test(ua);
  const isSafari = /Safari/.test(ua) && !/Chrome/.test(ua);
  const isFirefox = /Firefox/.test(ua);
  return chromium && !isSafari && !isFirefox && CSS.supports('backdrop-filter', 'url(#a)');
})();

function displacementMap(w: number, h: number, radius: number, bezel: number): string {
  const s = 1; // map resolution in css px
  const W = Math.max(2, Math.round(w * s));
  const H = Math.max(2, Math.round(h * s));
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(W, H);
  const r = Math.min(radius, w / 2, h / 2);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const px = x / s + 0.5;
      const py = y / s + 0.5;
      // signed distance to the rounded rect edge (positive inside)
      const qx = Math.max(Math.abs(px - w / 2) - (w / 2 - r), 0);
      const qy = Math.max(Math.abs(py - h / 2) - (h / 2 - r), 0);
      const outside = Math.hypot(qx, qy) - r;
      const inner = Math.min(Math.max(Math.abs(px - w / 2) - (w / 2 - r), Math.abs(py - h / 2) - (h / 2 - r)), 0);
      const d = -(outside + inner);
      let dx = 0;
      let dy = 0;
      if (d < bezel && d >= 0) {
        // gradient of the distance field: normal pointing outward
        let nx: number;
        let ny: number;
        if (qx > 0 || qy > 0) {
          const l = Math.hypot(qx, qy) || 1;
          nx = (qx / l) * Math.sign(px - w / 2);
          ny = (qy / l) * Math.sign(py - h / 2);
        } else {
          const ex = w / 2 - Math.abs(px - w / 2);
          const ey = h / 2 - Math.abs(py - h / 2);
          if (ex < ey) {
            nx = Math.sign(px - w / 2);
            ny = 0;
          } else {
            nx = 0;
            ny = Math.sign(py - h / 2);
          }
        }
        // convex squircle bezel profile: steepest right at the rim
        const t = 1 - d / bezel;
        const k = Math.pow(t, 2.2);
        dx = -nx * k;
        dy = -ny * k;
      }
      const i = (y * W + x) * 4;
      img.data[i] = 128 + dx * 127;
      img.data[i + 1] = 128 + dy * 127;
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL();
}

function makeFilter(id: string, w: number, h: number, href: string, strength: number, frost: number) {
  const defs = document.getElementById('lg-defs')!;
  document.getElementById(id)?.remove();
  const f = document.createElementNS(SVGNS, 'filter');
  f.setAttribute('id', id);
  f.setAttribute('x', '0');
  f.setAttribute('y', '0');
  f.setAttribute('width', String(w));
  f.setAttribute('height', String(h));
  f.setAttribute('filterUnits', 'userSpaceOnUse');
  f.setAttribute('color-interpolation-filters', 'sRGB');
  const ch = (name: string, scale: number, matrix: string) => `
    <feDisplacementMap in="src" in2="map" scale="${scale}" xChannelSelector="R" yChannelSelector="G" result="d${name}"/>
    <feColorMatrix in="d${name}" type="matrix" values="${matrix}" result="${name}"/>`;
  f.innerHTML = `
    <feGaussianBlur in="SourceGraphic" stdDeviation="${frost}" result="src"/>
    <feImage href="${href}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="map"/>
    ${ch('r', strength, '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0')}
    ${ch('g', strength * 0.94, '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0')}
    ${ch('b', strength * 0.88, '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0')}
    <feBlend in="r" in2="g" mode="screen" result="rg"/>
    <feBlend in="rg" in2="b" mode="screen" result="rgb"/>
    <feColorMatrix in="rgb" type="saturate" values="1.35"/>`;
  defs.appendChild(f);
}

interface Spring {
  x: number;
  v: number;
  target: number;
}
const step = (s: Spring, k: number, c: number, dt: number) => {
  const a = -k * (s.x - s.target) - c * s.v;
  s.v += a * dt;
  s.x += s.v * dt;
};

export function initGlass() {
  const els = Array.from(document.querySelectorAll<HTMLElement>('.lg'));
  const live = new Set<HTMLElement>();

  const build = (el: HTMLElement) => {
    if (!supportsSvgBackdrop) return;
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) return;
    const key = `${Math.round(r.width)}x${Math.round(r.height)}`;
    if (el.dataset.lgKey === key) return;
    el.dataset.lgKey = key;
    const id = el.dataset.lgId || `lg-${uid++}`;
    el.dataset.lgId = id;
    const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
    const frosted = el.classList.contains('lg--frosted');
    const bezel = Math.min(r.height * 0.42, 22);
    const map = displacementMap(r.width, r.height, radius, bezel);
    makeFilter(id, r.width, r.height, map, frosted ? 34 : 46, frosted ? 7 : 0.6);
    const bf = `url(#${id}) blur(${frosted ? 6 : 0.4}px) saturate(1.5) brightness(1.06)`;
    el.style.setProperty('backdrop-filter', bf);
    el.style.setProperty('-webkit-backdrop-filter', bf);
  };

  const ro = new ResizeObserver((entries) => entries.forEach((e) => build(e.target as HTMLElement)));

  els.forEach((el) => {
    ro.observe(el);
    // specular + rim follow the pointer, even before it reaches the element
    live.add(el);
    // press physics
    const sx: Spring = { x: 1, v: 0, target: 1 };
    const sy: Spring = { x: 1, v: 0, target: 1 };
    let raf = 0;
    let last = 0;
    const run = (now: number) => {
      const dt = Math.min(0.032, (now - (last || now)) / 1000) || 0.016;
      last = now;
      step(sx, 520, 15, dt);
      step(sy, 520, 15, dt);
      el.style.setProperty('--sx', sx.x.toFixed(4));
      el.style.setProperty('--sy', sy.x.toFixed(4));
      if (Math.abs(sx.x - sx.target) + Math.abs(sx.v) + Math.abs(sy.x - sy.target) + Math.abs(sy.v) > 0.0005) raf = requestAnimationFrame(run);
      else {
        raf = 0;
        last = 0;
      }
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(run);
    };
    el.addEventListener('pointerdown', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--press-ox', `${e.clientX - r.left}px`);
      el.style.setProperty('--press-oy', `${e.clientY - r.top}px`);
      // squash: wider and shorter, like pressing a drop of water
      const wide = r.width > r.height * 2;
      sx.target = wide ? 1.025 : 0.96;
      sy.target = wide ? 0.9 : 0.96;
      kick();
    });
    const release = () => {
      sx.target = 1;
      sy.target = 1;
      sx.v += 0.6;
      sy.v -= 0.9;
      kick();
    };
    el.addEventListener('pointerup', release);
    el.addEventListener('pointerleave', () => {
      if (sx.target !== 1) release();
    });
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        sx.target = 1.02;
        sy.target = 0.92;
        kick();
        setTimeout(release, 110);
      }
    });
  });

  let mx = window.innerWidth / 2;
  let my = 0;
  let queued = false;
  const paint = () => {
    queued = false;
    live.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      const x = mx - r.left;
      const y = my - r.top;
      el.style.setProperty('--lg-x', `${x}px`);
      el.style.setProperty('--lg-y', `${Math.max(-40, Math.min(r.height + 40, y))}px`);
      const ang = (Math.atan2(y - r.height / 2, x - r.width / 2) * 180) / Math.PI + 90;
      el.style.setProperty('--lg-angle', `${ang.toFixed(1)}deg`);
      const d = Math.hypot(Math.max(r.left - mx, 0, mx - r.right), Math.max(r.top - my, 0, my - r.bottom));
      el.style.setProperty('--lg-hl', String(Math.max(0.35, 1 - d / 400).toFixed(3)));
    });
  };
  window.addEventListener(
    'pointermove',
    (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (!queued) {
        queued = true;
        requestAnimationFrame(paint);
      }
    },
    { passive: true },
  );
  return { rebuild: () => els.forEach((el) => build(el)) };
}

/** Magnetic pull for small controls: they lean toward the pointer. */
export function initMagnetic() {
  if (!matchMedia('(pointer: fine)').matches) return;
  document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let raf = 0;
    const loop = () => {
      x += (tx - x) * 0.18;
      y += (ty - y) * 0.18;
      el.style.setProperty('--mag-x', `${x.toFixed(2)}px`);
      el.style.setProperty('--mag-y', `${y.toFixed(2)}px`);
      if (Math.abs(tx - x) + Math.abs(ty - y) > 0.05) raf = requestAnimationFrame(loop);
      else raf = 0;
    };
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      tx = (e.clientX - (r.left + r.width / 2)) * 0.22;
      ty = (e.clientY - (r.top + r.height / 2)) * 0.3;
      if (!raf) raf = requestAnimationFrame(loop);
    });
    el.addEventListener('pointerleave', () => {
      tx = ty = 0;
      if (!raf) raf = requestAnimationFrame(loop);
    });
    if (!el.classList.contains('lg')) el.style.transform = 'translate3d(var(--mag-x,0), var(--mag-y,0), 0)';
  });
}
