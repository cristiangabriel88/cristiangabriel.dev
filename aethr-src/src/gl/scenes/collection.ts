import * as THREE from 'three';
import { Stage, damp, smooth, lerp } from '../stage';
import { backdrop, causticFloor, contactShadow, glow } from '../fx';
import { buildEclipse, buildLumen, buildResonance, buildVessel } from '../objects';
import { TypePlane, visibleWidth } from '../typeplane';
import { pointer } from '../../ui/pointer';
import { paper } from '../../ui/paper';
import { Turntable } from '../../ui/turntable';
import { sound } from '../../ui/sound';

/** What the product experience needs from each object's room. */
export interface ObjectRoom {
  key: string;
  scene: THREE.Scene;
  object: THREE.Object3D;
  state: { progress: number; p: number };
  /** the room hides its staging (numerals, floor text) in product mode */
  setProductMode: (on: boolean) => void;
  productDistance: number;
  productTarget: THREE.Vector3;
  productBg: string;
  light: boolean;
  /** per-frame upkeep that must also run in product mode (vibration, glow) */
  tick?: (t: number, dt: number) => void;
}

/* ------------------------------------------------------------------ */
/* LUMEN No. 01                                                        */
/* ------------------------------------------------------------------ */
export function createLumen(stage: Stage, env: THREE.Texture): ObjectRoom {
  const el = document.querySelector<HTMLElement>('[data-view="lumen"]')!;
  const scene = new THREE.Scene();
  scene.environment = env;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.02, 100);
  const bg = backdrop({ base: '#070605', lift: '#704a20', lift2: '#1c140b', liftPos: [0.62, 0.56], strength: 1 });
  scene.add(bg.mesh);

  const lumen = buildLumen();
  lumen.group.position.set(0.55, 0.05, 0);
  scene.add(lumen.group);

  const numeral = new TypePlane({ lines: ['01'], weight: 100, px: 420, color: '#4a3c2c', tracking: -0.04 });
  numeral.fitHeight(3.4);
  numeral.mesh.position.set(0.9, 0.05, -2.6);
  scene.add(numeral.mesh);

  const floor = causticFloor({ size: 5, ring: 0.18, width: 0.2, color: '#ffcf8a' });
  floor.mesh.position.set(0.55, -1.38, 0);
  floor.uniforms.uIntensity.value = 0.7;
  scene.add(floor.mesh);

  const state = { progress: 0, p: 0 };
  const macroTarget = new THREE.Vector3();
  const lookAt = new THREE.Vector3();
  let product = false;

  const tick = (t: number, dt: number) => {
    lumen.panes.forEach((m, i) => {
      const b = m.userData.base as THREE.Euler;
      m.rotation.x = b.x + Math.sin(t * 0.3 + m.userData.phase) * 0.03 + pointer.ny * 0.05 * (i % 2 ? 1 : -1);
      m.rotation.z = b.z + Math.sin(t * 0.2 + m.userData.phase) * 0.02;
    });
    // the filament breathes, as a slightly unstable hand-wound source would
    const breathe = 0.92 + Math.sin(t * 1.7) * 0.04 + Math.sin(t * 4.3) * 0.02;
    lumen.light.intensity = 7 * breathe;
    lumen.halo.material.opacity = 0.55 * breathe;
    floor.uniforms.uTime.value = t;
    bg.uniforms.uTime.value = t;
  };

  stage.add({
    name: 'lumen',
    el,
    scene,
    camera,
    update: (t, dt) => {
      if (product) return;
      state.p = damp(state.p, state.progress, 5, dt);
      const p = state.p;
      tick(t, dt);
      const narrow = stage.width < 760;
      lumen.group.position.x = narrow ? 0 : 0.55;
      lumen.group.position.y = narrow ? 0.55 : 0.05;
      lumen.group.rotation.y = lerp(-0.6, 1.2, smooth(0, 0.7, p)) + pointer.nx * 0.08;

      // wide establishing shot, then the macro dolly onto the fourth pane's edge
      const macro = smooth(0.55, 0.95, p);
      // the long lens: same distance, the field narrows onto the filament
      // where it passes behind the fourth pane
      lumen.group.updateWorldMatrix(true, false);
      macroTarget.set(0.02, lumen.panes[3].position.y + 0.05, 0).applyMatrix4(lumen.group.matrixWorld);
      const wide = new THREE.Vector3(narrow ? 0 : 0.2, 0.1, narrow ? 9.2 : 5.6);
      const close = new THREE.Vector3(macroTarget.x - 0.9, macroTarget.y + 0.35, 4.6);
      camera.position.lerpVectors(wide, close, macro);
      lookAt.lerpVectors(new THREE.Vector3(narrow ? 0 : 0.2, 0, 0), macroTarget, macro);
      camera.lookAt(lookAt);
      camera.fov = lerp(30, 6.5, Math.pow(macro, 0.7));
      camera.updateProjectionMatrix();
      numeral.material.opacity = 1 - macro;
      numeral.mesh.position.x = narrow ? 0 : 0.9;
    },
  });

  return {
    key: 'lumen',
    scene,
    object: lumen.group,
    state,
    tick,
    productDistance: 6.4,
    productTarget: new THREE.Vector3(0, -0.05, 0),
    productBg: '#070605',
    light: false,
    setProductMode(on) {
      product = on;
      numeral.mesh.visible = !on;
      lumen.group.position.set(on ? 0 : 0.55, on ? 0 : 0.05, 0);
      floor.mesh.position.x = on ? 0 : 0.55;
    },
  };
}

/* ------------------------------------------------------------------ */
/* RESONANCE No. 02                                                    */
/* ------------------------------------------------------------------ */
export function createResonance(stage: Stage, env: THREE.Texture): ObjectRoom {
  const el = document.querySelector<HTMLElement>('[data-view="resonance"]')!;
  const scene = new THREE.Scene();
  scene.environment = env;
  const camera = new THREE.PerspectiveCamera(32, 1, 0.02, 100);
  const bg = backdrop({ base: '#0a0b0c', lift: '#1c2126', lift2: '#14171a', liftPos: [0.55, 0.5], strength: 1 });
  scene.add(bg.mesh);

  const res = buildResonance();
  scene.add(res.group);
  const key = new THREE.DirectionalLight('#ffffff', 1.2);
  key.position.set(3, 4, 2);
  scene.add(key);

  const state = { progress: 0, p: 0 };
  let product = false;

  // play the strings: find strings whose screen line the pointer crossed
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const camPos = new THREE.Vector3();
  let lastX = -1;
  let lastY = -1;
  const scale = [0, 2, 4, 7, 9]; // pentatonic degrees
  const pluckAt = (x: number, y: number, rect: DOMRect) => {
    if (lastX < 0) {
      lastX = x;
      lastY = y;
      return;
    }
    const x0 = Math.min(lastX, x);
    const x1 = Math.max(lastX, x);
    if (x1 - x0 < 0.5) {
      lastX = x;
      lastY = y;
      return;
    }
    res.group.updateWorldMatrix(true, true);
    camera.getWorldPosition(camPos);
    let plucked = 0;
    for (let i = 0; i < res.count; i++) {
      const [s, e] = res.lines[i];
      a.copy(s).applyMatrix4(res.group.matrixWorld);
      b.copy(e).applyMatrix4(res.group.matrixWorld);
      // only the near half of the instrument answers
      const mid = a.clone().add(b).multiplyScalar(0.5);
      if (mid.distanceTo(camPos) > res.group.position.distanceTo(camPos)) continue;
      a.project(camera);
      b.project(camera);
      const ay = (1 - (a.y * 0.5 + 0.5)) * rect.height;
      const by = (1 - (b.y * 0.5 + 0.5)) * rect.height;
      const ty = (y - ay) / (by - ay);
      if (ty < 0 || ty > 1) continue;
      const sx = ((a.x + (b.x - a.x) * ty) * 0.5 + 0.5) * rect.width;
      if (sx >= x0 && sx <= x1) {
        res.pluck(i);
        if (plucked < 3) {
          const deg = scale[i % 5] + 12 * Math.floor((i % 15) / 5);
          sound.pluck(110 * Math.pow(2, deg / 12), 0.5 + Math.random() * 0.2);
        }
        plucked++;
      }
    }
    lastX = x;
    lastY = y;
  };
  const strum = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    pluckAt(e.clientX - r.left, e.clientY - r.top, r);
  };
  // the view sits under the DOM track, so listen on the stage
  const stageEl = el.parentElement!;
  stageEl.addEventListener('pointermove', strum, { passive: true });
  stageEl.addEventListener('pointerleave', () => (lastX = -1));
  document.getElementById('product')!.addEventListener('pointermove', (e) => {
    if (product) strum(e as PointerEvent);
  });

  const tick = (t: number, dt: number) => {
    res.update(t, dt);
    bg.uniforms.uTime.value = t;
  };

  stage.add({
    name: 'resonance',
    el,
    scene,
    camera,
    update: (t, dt) => {
      if (product) return;
      state.p = damp(state.p, state.progress, 5, dt);
      const p = state.p;
      tick(t, dt);
      const narrow = stage.width < 760;
      res.group.rotation.y = t * 0.04 + p * 1.2;
      res.group.rotation.x = 0.08;
      if (narrow) {
        camera.position.set(0, 0.1, 6.6);
        camera.lookAt(0, 0.2, 0);
      } else {
        // truck along the strings, close, then pull back to the whole instrument
        const truck = smooth(0, 0.7, p);
        const back = smooth(0.62, 1, p);
        const x = lerp(-1.25, 1.1, truck);
        camera.position.set(lerp(x, 0.6, back), lerp(-0.15, 0.25, back), lerp(1.75, 5.6, back));
        camera.lookAt(lerp(x + 0.15, -0.6, back), lerp(0.05, 0.05, back), 0);
        camera.fov = lerp(40, 32, back);
        camera.updateProjectionMatrix();
      }
    },
  });

  return {
    key: 'resonance',
    scene,
    object: res.group,
    state,
    tick,
    productDistance: 6.2,
    productTarget: new THREE.Vector3(0, 0, 0),
    productBg: '#0a0b0c',
    light: false,
    setProductMode(on) {
      product = on;
      res.group.rotation.set(0.08, 0, 0);
    },
  };
}

/* ------------------------------------------------------------------ */
/* VESSEL No. 03                                                       */
/* ------------------------------------------------------------------ */
export function createVessel(stage: Stage, env: THREE.Texture): ObjectRoom {
  const el = document.querySelector<HTMLElement>('[data-view="vessel"]')!;
  const macroEl = document.querySelector<HTMLElement>('[data-view="vessel-macro"]')!;
  const scene = new THREE.Scene();
  scene.environment = env;
  scene.background = new THREE.Color('#e6e1d6');
  const camera = new THREE.PerspectiveCamera(26, 1, 0.02, 100);
  camera.position.set(0, 0.25, 6);
  camera.lookAt(0, 0, 0);

  const bg = backdrop({ base: '#e6e1d6', lift: '#0c0b08', liftPos: [0.5, 0.5], strength: 0 });
  // light room: flat paper, the page's own colour (set every frame)
  scene.add(bg.mesh);

  // a dark card behind the glass, so the thick walls have something to bend
  const card = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 9), new THREE.MeshBasicMaterial({ color: '#1a1814', toneMapped: false }));
  card.position.set(0.35, 0, -2.2);
  scene.add(card);
  const card2 = new THREE.Mesh(new THREE.PlaneGeometry(0.025, 9), new THREE.MeshBasicMaterial({ color: '#8f7a52', toneMapped: false }));
  card2.position.set(-0.55, 0, -2.0);
  scene.add(card2);

  const vessel = buildVessel();
  scene.add(vessel.group);
  const shadow = contactShadow(2.4, 1.3, 0.42);
  shadow.position.y = -0.81;
  scene.add(shadow);
  const caustic = causticFloor({ size: 3, ring: 0.12, width: 0.14, color: '#6a8f8a' });
  caustic.mesh.material.blending = THREE.MultiplyBlending;
  caustic.mesh.visible = false;

  const turntable = new Turntable(el);
  const state = { progress: 0, p: 0 };
  let product = false;
  // the room is the page itself: same paper, so the frame has no edge
  const matchPaper = () => bg.uniforms.uBase.value.setRGB(paper.r, paper.g, paper.b, THREE.SRGBColorSpace);

  stage.add({
    name: 'vessel',
    el,
    scene,
    camera,
    fade: { edges: 0.12 },
    update: (t, dt) => {
      if (product) return;
      matchPaper();
      turntable.update(dt);
      vessel.group.rotation.y = turntable.yaw + 0.6;
      vessel.group.rotation.x = turntable.pitch * 0.4;
      camera.position.set(pointer.nx * 0.15, 0.3 - pointer.ny * 0.1, 5.6);
      camera.lookAt(0, -0.02, 0);
      bg.uniforms.uTime.value = t;
    },
  });

  // the macro strip: a long lens on the lip, panning slowly across the film
  const macroCam = new THREE.PerspectiveCamera(9, 2.6, 0.02, 100);
  stage.add({
    name: 'vessel-macro',
    el: macroEl,
    scene,
    camera: macroCam,
    fade: { edges: 0.22 },
    update: (t) => {
      if (product) return;
      matchPaper();
      const r = macroEl.getBoundingClientRect();
      const k = 1 - (r.top + r.height / 2) / window.innerHeight; // scroll-linked pan
      macroCam.position.set(lerp(-1.8, 1.6, k), 0.6, 4.4);
      macroCam.lookAt(lerp(-0.3, 0.3, k), 0.25, 0);
    },
  });

  return {
    key: 'vessel',
    scene,
    object: vessel.group,
    state,
    productDistance: 5.2,
    productTarget: new THREE.Vector3(0, 0, 0),
    productBg: '#e6e1d6',
    light: true,
    setProductMode(on) {
      product = on;
      if (on) bg.uniforms.uBase.value.set('#e6e1d6');
    },
  };
}

/* ------------------------------------------------------------------ */
/* ECLIPSE No. 04                                                      */
/* ------------------------------------------------------------------ */
export function createEclipse(stage: Stage, env: THREE.Texture): ObjectRoom {
  const el = document.querySelector<HTMLElement>('[data-view="eclipse"]')!;
  const clock = document.querySelector<HTMLElement>('[data-eclipse-clock]');
  const scene = new THREE.Scene();
  scene.environment = env;
  scene.environmentIntensity = 0.55;
  scene.background = new THREE.Color('#060504');
  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 100);

  // the wall that receives the shadows
  const wall = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 18),
    new THREE.MeshStandardMaterial({ color: '#3b352d', roughness: 0.96, metalness: 0 }),
  );
  wall.position.z = -1.1;
  wall.receiveShadow = true;
  scene.add(wall);

  const ecl = buildEclipse();
  scene.add(ecl.group);

  const spot = new THREE.SpotLight('#ffd6a6', 160, 0, 0.42, 0.75, 2);
  spot.position.set(-2.6, 1.6, 4.2);
  spot.target.position.set(0.25, 0.2, -1.1);
  spot.castShadow = true;
  spot.shadow.mapSize.set(stage.isMobile ? 1024 : 2048, stage.isMobile ? 1024 : 2048);
  spot.shadow.bias = -0.0004;
  spot.shadow.normalBias = 0.02;
  spot.shadow.radius = 6;
  spot.shadow.camera.near = 1;
  spot.shadow.camera.far = 12;
  scene.add(spot, spot.target);
  const fill = new THREE.HemisphereLight('#3a3a40', '#100c08', 0.25);
  scene.add(fill);

  // corona: appears on the wall only around the moment of alignment
  const corona = glow('#ffcf96', 2.8, 0);
  corona.position.set(0.7, 0.75, -1.05);
  scene.add(corona);

  const state = { progress: 0, p: 0 };
  let product = false;
  let productPhase = 0.2;

  const applyPhase = (a: number) => {
    ecl.setPhase(a);
    const eclipse = Math.exp(-Math.pow((a - 0.5) / 0.045, 2));
    corona.material.opacity = eclipse * 0.6;
    return eclipse;
  };

  stage.add({
    name: 'eclipse',
    el,
    scene,
    camera,
    update: (t, dt) => {
      if (product) return;
      state.p = damp(state.p, state.progress, 4, dt);
      const p = state.p;
      const narrow = stage.width < 760;
      ecl.group.position.set(narrow ? 0 : -0.35, narrow ? 0.3 : -0.1, 0);
      applyPhase(0.12 + p * 0.76);
      if (clock) {
        const secs = Math.round((0.12 + p * 0.76) * 660);
        clock.textContent = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
      }
      camera.position.set(lerp(0.4, -0.2, p) + pointer.nx * 0.12, 0.1 - pointer.ny * 0.08, narrow ? 7.4 : 5.4);
      camera.lookAt(narrow ? 0 : 0.15, 0.15, -0.6);
      spot.position.x = -2.6 + Math.sin(t * 0.1) * 0.15;
    },
  });

  return {
    key: 'eclipse',
    scene,
    object: ecl.group,
    state,
    productDistance: 5.4,
    productTarget: new THREE.Vector3(0, 0.15, 0),
    productBg: '#060504',
    light: false,
    tick: (t, dt) => {
      productPhase = (productPhase + dt / 40) % 1;
      applyPhase(productPhase);
    },
    setProductMode(on) {
      product = on;
      ecl.group.position.set(0, 0, 0);
    },
  };
}
