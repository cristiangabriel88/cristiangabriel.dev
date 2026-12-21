import * as THREE from 'three';
import { aethrRingGeometry, bandRingGeometry, crescentGeometry, discGeometry, paneGeometry, stringLines, vesselGeometry } from './geometry';
import { glowMaterial, obsidian, opticalGlass, polishedMetal, titanium } from './materials';
import { depthPrepass, glow } from './fx';
import { rng } from './textures';

/* Builders return fresh instances so the same object can stand in its own
   room and again in the hall. Geometry is shared through module caches. */

let ringGeo: THREE.BufferGeometry | null = null;
export function buildAethrRing(quality: 'high' | 'low' = 'high') {
  if (!ringGeo) ringGeo = quality === 'high' ? aethrRingGeometry(400, 96) : aethrRingGeometry(280, 64);
  const group = new THREE.Group();
  // dispersion kept low: a faint spectral bloom at the rim, not hard RGB lines
  const glassMat = opticalGlass({ thickness: 1.1, dispersion: 1.4, roughness: 0.035, attenuationDistance: 2.2, normalScale: new THREE.Vector2(0.018, 0.018) });
  const ring = new THREE.Mesh(ringGeo, glassMat);
  group.add(ring);
  depthPrepass(ring);

  const pearlMat = polishedMetal({ color: new THREE.Color('#c9c6bf'), roughness: 0.08 });
  const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.17, 96, 64), pearlMat);
  pearl.position.set(0.06, 0.04, 0.02);
  group.add(pearl);

  const orbit = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.0022, 8, 240), glowMaterial('#c8b184', 1.2));
  orbit.rotation.set(1.2, 0.3, 0);
  group.add(orbit);
  return { group, ring, pearl, orbit, glassMat, pearlMat };
}

export function buildLumen() {
  const r = rng(42);
  const group = new THREE.Group();
  const panes: THREE.Mesh[] = [];
  const glassMat = opticalGlass({ thickness: 0.6, dispersion: 6, roughness: 0.14, attenuationColor: new THREE.Color('#ffe4bd'), attenuationDistance: 1.2, envMapIntensity: 2.4 });
  for (let i = 0; i < 7; i++) {
    const inner = 0.16 + r() * 0.22;
    const outer = inner + 0.32 + r() * 0.3;
    const start = r() * Math.PI * 2;
    const span = 0.9 + r() * 1.3;
    const g = paneGeometry(inner, outer, start, start + span, 0.035 + r() * 0.03);
    const m = new THREE.Mesh(g, glassMat);
    m.rotation.set(-Math.PI / 2 + (r() - 0.5) * 1.1, (r() - 0.5) * 0.6, i * 0.85 + r() * 0.4);
    m.position.y = -0.85 + i * 0.29 + (r() - 0.5) * 0.08;
    m.userData.base = m.rotation.clone();
    m.userData.phase = r() * Math.PI * 2;
    panes.push(m);
    group.add(m);
  }
  // the filament: a single hand-wound line of light
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    pts.push(new THREE.Vector3(Math.sin(t * 9.4) * 0.045 * Math.sin(t * Math.PI), -0.95 + t * 2.05, Math.cos(t * 7.1) * 0.03 * Math.sin(t * Math.PI)));
  }
  const fil = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, 0.0065, 8), glowMaterial('#ffd9a0', 1.6));
  group.add(fil);
  const light = new THREE.PointLight('#ffc884', 7, 0, 2);
  light.position.set(0, 0.1, 0);
  group.add(light);
  const halo = glow('#ffb35c', 1.8, 0.55);
  halo.position.set(0, 0.1, 0);
  group.add(halo);
  const halo2 = glow('#fff0d6', 0.5, 0.7);
  halo2.position.set(0, 0.25, 0);
  group.add(halo2);
  // stem and foot
  const ti = titanium({ color: new THREE.Color('#5e5b55') });
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 2.6, 16), ti);
  stem.position.set(0.0, -0.05, -0.08);
  group.add(stem);
  const foot = new THREE.Mesh(bandRingGeometry(0.16, 0.3, 0.035, 96), ti);
  foot.position.set(0, -1.34, -0.08);
  group.add(foot);
  return { group, panes, light, halo, glassMat };
}

/**
 * Resonance: two brushed rings and 96 strings. Each string vibrates in the
 * vertex shader with its own amplitude, so a pluck is one uniform write.
 */
export function buildResonance() {
  const group = new THREE.Group();
  const ti = titanium();
  const R = 1;
  const H = 1.8;
  const top = new THREE.Mesh(bandRingGeometry(R, 0.12, 0.05), ti);
  const bottom = new THREE.Mesh(bandRingGeometry(R, 0.12, 0.05), ti);
  top.position.y = H / 2;
  bottom.position.y = -H / 2;
  group.add(top, bottom);
  const count = 96;
  const lines = stringLines(count, R - 0.02, H, 2.15);
  const geo = new THREE.CylinderGeometry(0.0032, 0.0032, 1, 6, 24, true);
  const amp = new Float32Array(count);
  const freq = new Float32Array(count);
  const ampAttr = new THREE.InstancedBufferAttribute(amp, 1);
  const freqAttr = new THREE.InstancedBufferAttribute(freq, 1);
  for (let i = 0; i < count; i++) freq[i] = 34 + (i % 12) * 3.1;
  geo.setAttribute('aAmp', ampAttr);
  geo.setAttribute('aFreq', freqAttr);
  const mat = polishedMetal({ color: new THREE.Color('#d6d8da'), roughness: 0.18 });
  const uTime = { value: 0 };
  mat.onBeforeCompile = (s) => {
    s.uniforms.uTime = uTime;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aAmp; attribute float aFreq; uniform float uTime;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         float env = sin(3.14159 * (position.y + 0.5));
         transformed.x += aAmp * env * sin(uTime * aFreq);
         transformed.z += aAmp * 0.4 * env * cos(uTime * aFreq * 1.01);`,
      );
  };
  mat.customProgramCacheKey = () => 'resonance-strings';
  const strings = new THREE.InstancedMesh(geo, mat, count);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const yAxis = new THREE.Vector3(0, 1, 0);
  const dir = new THREE.Vector3();
  const mid = new THREE.Vector3();
  lines.forEach(([a, b], i) => {
    dir.subVectors(b, a);
    const len = dir.length();
    dir.normalize();
    q.setFromUnitVectors(yAxis, dir);
    mid.addVectors(a, b).multiplyScalar(0.5);
    m.compose(mid, q, new THREE.Vector3(1, len, 1));
    strings.setMatrixAt(i, m);
  });
  strings.instanceMatrix.needsUpdate = true;
  group.add(strings);

  const pluck = (i: number, strength = 0.018) => {
    amp[i] = Math.min(0.03, amp[i] + strength);
  };
  const update = (t: number, dt: number) => {
    uTime.value = t;
    let any = false;
    for (let i = 0; i < count; i++) {
      if (amp[i] > 1e-5) {
        amp[i] *= Math.exp(-dt * 1.6);
        any = true;
      } else amp[i] = 0;
    }
    if (any) ampAttr.needsUpdate = true;
  };
  return { group, lines, pluck, update, count };
}

let vesselGeo: THREE.BufferGeometry | null = null;
export function buildVessel() {
  if (!vesselGeo) vesselGeo = vesselGeometry();
  const mat = opticalGlass({
    thickness: 1.3,
    dispersion: 2.5,
    roughness: 0.03,
    iridescence: 1,
    iridescenceIOR: 2.1,
    iridescenceThicknessMinimum: 320,
    iridescenceThicknessMaximum: 900,
    attenuationColor: new THREE.Color('#203436'),
    attenuationDistance: 0.32,
    specularIntensity: 1,
    envMapIntensity: 2.4,
  });
  const mesh = new THREE.Mesh(vesselGeo, mat);
  depthPrepass(mesh);
  const group = new THREE.Group();
  group.add(mesh);
  return { group, mesh, mat };
}

export function buildEclipse() {
  const group = new THREE.Group();
  const disc = new THREE.Mesh(discGeometry(0.62, 0.07), obsidian({ normalScale: new THREE.Vector2(0.12, 0.12) }));
  const crescent = new THREE.Mesh(crescentGeometry(0.7, 0.6, 0.27, 0.05), polishedMetal({ roughness: 0.035, color: new THREE.Color('#e4e1da') }));
  disc.castShadow = crescent.castShadow = true;
  const armA = new THREE.Group();
  const armB = new THREE.Group();
  armA.add(disc);
  armB.add(crescent);
  disc.position.set(0, 0.42, 0);
  crescent.position.set(0, 0.42, 0.22);
  group.add(armA, armB);
  // the pivot and hairline arms
  const steel = polishedMetal({ roughness: 0.25 });
  const pivot = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.36, 32), steel);
  pivot.rotation.x = Math.PI / 2;
  pivot.position.z = 0.08;
  pivot.castShadow = true;
  group.add(pivot);
  const rodA = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.42, 8), steel);
  rodA.position.set(0, 0.21, 0);
  rodA.castShadow = true;
  armA.add(rodA);
  const rodB = rodA.clone();
  rodB.position.z = 0.22;
  armB.add(rodB);
  const setPhase = (a: number) => {
    // they turn against each other; aligned (eclipse) at a = 0.5
    armA.rotation.z = (a - 0.5) * Math.PI * 2;
    armB.rotation.z = -(a - 0.5) * Math.PI * 2;
  };
  setPhase(0.2);
  return { group, disc, crescent, setPhase };
}
