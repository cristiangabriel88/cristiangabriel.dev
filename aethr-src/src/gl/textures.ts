import * as THREE from 'three';

/** Small deterministic PRNG so the procedural surfaces are identical on every visit. */
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function heightToNormal(h: Float32Array, size: number, strength: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const at = (x: number, y: number) => h[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
      const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
      const len = Math.hypot(dx, dy, 1);
      const i = (y * size + x) * 4;
      img.data[i] = ((-dx / len) * 0.5 + 0.5) * 255;
      img.data[i + 1] = ((-dy / len) * 0.5 + 0.5) * 255;
      img.data[i + 2] = ((1 / len) * 0.5 + 0.5) * 255;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.NoColorSpace;
  tex.anisotropy = 8;
  return tex;
}

const cache = new Map<string, THREE.Texture>();
function cached<T extends THREE.Texture>(key: string, make: () => T): T {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key) as T;
}

/** Brushed metal: grain runs along U. Returns roughness + normal. */
export function brushed() {
  return cached('brushed-r', () => {
    const size = 512;
    const r = rng(11);
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = 'rgb(120,120,120)';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 2600; i++) {
      const y = r() * size;
      const v = 80 + r() * 110;
      ctx.strokeStyle = `rgba(${v},${v},${v},${0.18 + r() * 0.4})`;
      ctx.lineWidth = 0.4 + r() * 1.2;
      const x = r() * size;
      const len = size * (0.3 + r() * 1.2);
      ctx.beginPath();
      ctx.moveTo(x - len / 2, y);
      ctx.lineTo(x + len / 2, y + (r() - 0.5) * 0.6);
      ctx.stroke();
      // wrap so the texture tiles
      ctx.beginPath();
      ctx.moveTo(x - len / 2 + size, y);
      ctx.lineTo(x + len / 2 + size, y);
      ctx.moveTo(x - len / 2 - size, y);
      ctx.lineTo(x + len / 2 - size, y);
      ctx.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.NoColorSpace;
    t.anisotropy = 8;
    return t;
  });
}

export function brushedNormal() {
  return cached('brushed-n', () => {
    const size = 512;
    const r = rng(12);
    const h = new Float32Array(size * size);
    // per-row height: scratches are long in U, narrow in V
    const rows = new Float32Array(size);
    for (let y = 0; y < size; y++) rows[y] = r();
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        h[y * size + x] = rows[y] * 0.6 + rows[(y + 1) % size] * 0.4 + Math.sin((x / size) * Math.PI * 2 * 3 + y) * 0.02;
      }
    }
    return heightToNormal(h, size, 1.4);
  });
}

/** Obsidian: conchoidal fracture ripples, concentric and decaying. */
export function conchoidalNormal() {
  return cached('conch', () => {
    const size = 512;
    const r = rng(5);
    const h = new Float32Array(size * size);
    const centres = Array.from({ length: 9 }, () => ({ x: r() * size, y: r() * size, f: 0.18 + r() * 0.25, a: 0.4 + r() * 0.8, rad: 90 + r() * 170 }));
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        let v = 0;
        for (const c of centres) {
          for (let ox = -1; ox <= 1; ox++)
            for (let oy = -1; oy <= 1; oy++) {
              const d = Math.hypot(x - c.x + ox * size, y - c.y + oy * size);
              if (d < c.rad) v += Math.sin(d * c.f) * c.a * Math.pow(1 - d / c.rad, 2);
            }
        }
        h[y * size + x] = v;
      }
    }
    return heightToNormal(h, size, 0.9);
  });
}

/** Hand-made glass: long, low waves and the odd seed bubble. */
export function glassWaveNormal() {
  return cached('glasswave', () => {
    const size = 256;
    const h = new Float32Array(size * size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const u = (x / size) * Math.PI * 2;
        const v = (y / size) * Math.PI * 2;
        h[y * size + x] = Math.sin(u * 3 + Math.sin(v * 2) * 1.5) * 0.6 + Math.sin(v * 5 + u) * 0.25 + Math.sin(u * 11 + v * 7) * 0.05;
      }
    }
    return heightToNormal(h, size, 2.2);
  });
}

/** Porcelain: an almost invisible orange-peel of the glaze. */
export function glazeNormal() {
  return cached('glaze', () => {
    const size = 256;
    const r = rng(21);
    const h = new Float32Array(size * size);
    const base = new Float32Array(size * size).map(() => r());
    // two box blurs to get a soft peel
    for (let pass = 0; pass < 2; pass++) {
      for (let y = 0; y < size; y++)
        for (let x = 0; x < size; x++) {
          let s = 0;
          for (let k = -2; k <= 2; k++) s += base[y * size + ((x + k + size) % size)] + base[((y + k + size) % size) * size + x];
          h[y * size + x] = s / 10;
        }
      base.set(h);
    }
    return heightToNormal(h, size, 3.0);
  });
}

/** Soft radial falloff: glows, contact shadows, light pools. */
export function radial(inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)', size = 256) {
  return cached('radial' + inner + outer, () => {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const ctx = c.getContext('2d')!;
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, inner);
    g.addColorStop(0.35, inner.replace(/[\d.]+\)$/, (m) => String(parseFloat(m) * 0.45) + ')'));
    g.addColorStop(1, outer);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  });
}
