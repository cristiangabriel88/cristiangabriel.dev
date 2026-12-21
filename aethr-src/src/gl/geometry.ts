import * as THREE from 'three';
import { rng } from './textures';

/**
 * The AETHR ring: a closed band whose elliptical cross-section turns one and
 * a half times as it travels, so it reads as a single folded surface of
 * glass. Built without a seam so its normals stay continuous; a faint
 * low-frequency wobble stands in for the hand of the maker.
 */
export function aethrRingGeometry(seg = 420, rad = 72) {
  const pos = new Float32Array(seg * rad * 3);
  const uv = new Float32Array(seg * rad * 2);
  const idx: number[] = [];
  const C = new THREE.Vector3();
  const Cn = new THREE.Vector3();
  const T = new THREE.Vector3();
  const N = new THREE.Vector3();
  const B = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const center = (u: number, out: THREE.Vector3) => {
    const R = 1.0 + 0.11 * Math.sin(3 * u + 0.4);
    return out.set(R * Math.cos(u), 0.2 * Math.sin(2 * u) + 0.05 * Math.sin(5 * u), R * Math.sin(u));
  };
  for (let i = 0; i < seg; i++) {
    const u = (i / seg) * Math.PI * 2;
    center(u, C);
    center(u + 0.001, Cn);
    T.subVectors(Cn, C).normalize();
    N.set(Math.cos(u), 0, Math.sin(u)); // outward
    B.crossVectors(T, N).normalize();
    N.crossVectors(B, T).normalize();
    if (B.dot(up) < 0) B.negate();
    const a = 0.33 + 0.08 * Math.sin(u * 2 + 1.1); // section width breathes
    const b = 0.1 + 0.018 * Math.sin(u * 3);
    const th = u * 1.5 + 0.3;
    const ct = Math.cos(th);
    const st = Math.sin(th);
    for (let j = 0; j < rad; j++) {
      const v = (j / rad) * Math.PI * 2;
      // rounded lens section: gently domed faces that roll into a full,
      // round rim (radius ~b), so the silhouette and its highlight stay soft
      const cv = Math.cos(v);
      const sv = Math.sin(v);
      const sk = 2.4;
      const ex = ((a - b) * Math.tanh(sk * cv)) / Math.tanh(sk) + b * cv;
      const ey = b * sv * (1 - 0.18 * cv * cv);
      const x = ex * ct - ey * st;
      const y = ex * st + ey * ct;
      // only even multiples of v, so the wobble survives the half-turn at the seam
      const wob = 0.006 * Math.sin(u * 7 + v * 2) + 0.004 * Math.sin(u * 13 - v * 2);
      const k = (i * rad + j) * 3;
      pos[k] = C.x + N.x * x + B.x * y + N.x * wob;
      pos[k + 1] = C.y + N.y * x + B.y * y + B.y * wob;
      pos[k + 2] = C.z + N.z * x + B.z * y + N.z * wob;
      uv[(i * rad + j) * 2] = (i / seg) * 6;
      uv[(i * rad + j) * 2 + 1] = j / rad;
    }
  }
  for (let i = 0; i < seg; i++) {
    const i2 = (i + 1) % seg;
    for (let j = 0; j < rad; j++) {
      const j2 = (j + 1) % rad;
      // after a full loop the section has turned 3π: index j maps to j + rad/2
      const jA = i2 === 0 ? (j + rad / 2) % rad : j;
      const jB = i2 === 0 ? (j2 + rad / 2) % rad : j2;
      const a = i * rad + j;
      const b = i2 * rad + jA;
      const c = i2 * rad + jB;
      const d = i * rad + j2;
      idx.push(a, b, d, b, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** A thick curved pane of glass: an annular arc, extruded and bevelled. */
export function paneGeometry(inner: number, outer: number, start: number, end: number, depth: number) {
  const s = new THREE.Shape();
  const steps = 40;
  for (let i = 0; i <= steps; i++) {
    const a = start + ((end - start) * i) / steps;
    const p = [Math.cos(a) * outer, Math.sin(a) * outer];
    i === 0 ? s.moveTo(p[0], p[1]) : s.lineTo(p[0], p[1]);
  }
  for (let i = steps; i >= 0; i--) {
    const a = start + ((end - start) * i) / steps;
    s.lineTo(Math.cos(a) * inner, Math.sin(a) * inner);
  }
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: depth * 0.45,
    bevelSize: depth * 0.4,
    bevelSegments: 6,
    curveSegments: 40,
  });
  g.translate(0, 0, -depth / 2);
  g.computeVertexNormals();
  return g;
}

/** Vessel profile: a heavy, leaning, poured form. Thick walls, open lip. */
export function vesselGeometry() {
  const outer: THREE.Vector2[] = [];
  const n = 70;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const y = t * 1.6 - 0.8;
    // belly low, shoulder, narrow neck, flared lip
    const r = 0.18 + 0.52 * Math.sin(Math.PI * Math.pow(t, 0.8)) * (1 - 0.35 * t) + 0.1 * Math.pow(t, 6);
    outer.push(new THREE.Vector2(Math.max(0.001, r), y));
  }
  // lip roll then the inner wall back down (wall thickness ~0.11)
  const inner: THREE.Vector2[] = [];
  for (let i = n; i >= 6; i--) {
    const p = outer[i];
    inner.push(new THREE.Vector2(Math.max(0.001, p.x - 0.11), p.y - 0.06));
  }
  const pts = [new THREE.Vector2(0.001, -0.8), ...outer.slice(1), ...inner, new THREE.Vector2(0.001, outer[6].y + 0.1)];
  const g = new THREE.LatheGeometry(pts, 160);
  // lean and wobble: the pour was never centred
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const t = (v.y + 0.8) / 1.6;
    const ang = Math.atan2(v.z, v.x);
    const r = Math.hypot(v.x, v.z);
    const wob = 1 + 0.06 * Math.sin(ang * 3 + t * 4) * t + 0.03 * Math.sin(ang * 5 - t * 7);
    v.x = Math.cos(ang) * r * wob + 0.12 * t * t;
    v.z = Math.sin(ang) * r * wob;
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

/**
 * The laboratory form: an ovoid, fluted by nine grooves that twist as they
 * rise, pinched at the waist. Broad convex areas for reflections, sharp
 * ridges for dispersion, hollows for shadow.
 */
export function labFormGeometry(ws = 280, hs = 200) {
  const g = new THREE.SphereGeometry(1, ws, hs);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const h = v.y;
    const ang = Math.atan2(v.z, v.x) + h * 1.9;
    // smooth flutes: rounded crests and hollows, no creases
    const sn = Math.sin(ang * 4.5);
    const flute = 1 - Math.pow(1 - sn * sn, 1.6);
    const poles = 1 - Math.pow(Math.abs(h), 6);
    let r = 1 - 0.075 * (1 - flute) * poles;
    r *= 1 - 0.16 * Math.exp(-((h - 0.1) * (h - 0.1)) * 9);
    v.multiplyScalar(r);
    v.y *= 1.28;
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

/** Eclipse crescent: a disc with an offset circle cut away, bevelled. */
export function crescentGeometry(R: number, cut: number, offset: number, depth: number) {
  const s = new THREE.Shape();
  s.absarc(0, 0, R, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(offset, 0, cut, 0, Math.PI * 2, true);
  s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: depth * 0.5, bevelSize: depth * 0.5, bevelSegments: 8, curveSegments: 96 });
  g.translate(0, 0, -depth / 2);
  g.computeVertexNormals();
  return g;
}

export function discGeometry(R: number, depth: number) {
  const s = new THREE.Shape();
  s.absarc(0, 0, R, 0, Math.PI * 2, false);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: depth * 0.35, bevelSize: depth * 0.3, bevelSegments: 8, curveSegments: 96 });
  g.translate(0, 0, -depth / 2);
  g.computeVertexNormals();
  return g;
}

/** A precise flat ring with a rectangular section, UVs running around it. */
export function bandRingGeometry(r: number, width: number, height: number, seg = 220) {
  const hw = width / 2;
  const hh = height / 2;
  const e = Math.min(hw, hh) * 0.25;
  const profile = [
    new THREE.Vector2(r - hw + e, -hh),
    new THREE.Vector2(r + hw - e, -hh),
    new THREE.Vector2(r + hw, -hh + e),
    new THREE.Vector2(r + hw, hh - e),
    new THREE.Vector2(r + hw - e, hh),
    new THREE.Vector2(r - hw + e, hh),
    new THREE.Vector2(r - hw, hh - e),
    new THREE.Vector2(r - hw, -hh + e),
    new THREE.Vector2(r - hw + e, -hh),
  ];
  const g = new THREE.LatheGeometry(profile, seg);
  // swap uv so U runs around the ring (brush direction = tangent)
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) {
    const a = uv.getX(i);
    const b = uv.getY(i);
    uv.setXY(i, a * 8, b);
  }
  return g;
}

/** Hyperboloid of taut strings between two rings: returns start/end points. */
export function stringLines(count: number, r: number, h: number, twist: number) {
  const out: Array<[THREE.Vector3, THREE.Vector3]> = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const b = a + twist;
    out.push([new THREE.Vector3(Math.cos(a) * r, -h / 2, Math.sin(a) * r), new THREE.Vector3(Math.cos(b) * r, h / 2, Math.sin(b) * r)]);
  }
  return out;
}

/** Studies for the hall: small sculptural fragments. */
export function studyGeometries() {
  const r = rng(8);
  const knot = new THREE.TorusKnotGeometry(0.42, 0.06, 220, 20, 2, 5);
  const blade = new THREE.CapsuleGeometry(0.08, 1.4, 8, 24);
  const pebble = new THREE.IcosahedronGeometry(0.5, 24);
  const pp = pebble.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < pp.count; i++) {
    v.fromBufferAttribute(pp, i);
    v.multiply(new THREE.Vector3(1.3, 0.55, 1));
    v.multiplyScalar(1 + 0.04 * Math.sin(v.x * 6 + r() * 0.01));
    pp.setXYZ(i, v.x, v.y, v.z);
  }
  pebble.computeVertexNormals();
  return { knot, blade, pebble };
}
