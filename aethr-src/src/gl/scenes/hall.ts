import * as THREE from 'three';
import { Stage, damp, smooth, lerp } from '../stage';
import { buildAethrRing, buildEclipse, buildLumen, buildResonance, buildVessel } from '../objects';
import { glow } from '../fx';
import { studyGeometries } from '../geometry';
import { obsidian, opticalGlass, porcelain, titanium } from '../materials';
import { pointer } from '../../ui/pointer';

/**
 * The hall. A long dark gallery, scroll walks the camera down it. Near the
 * end the walls draw apart and the ceiling lifts until the room has no
 * edges, and the first object, the AETHR ring, stands huge in the haze.
 */
export function createHall(stage: Stage, env: THREE.Texture) {
  const el = document.querySelector<HTMLElement>('[data-view="hall"]')!;
  const scene = new THREE.Scene();
  scene.environment = env;
  scene.environmentIntensity = 1.0;
  const fogColor = new THREE.Color('#040405');
  scene.background = fogColor.clone();
  scene.fog = new THREE.FogExp2(fogColor.clone(), 0.05);
  const camera = new THREE.PerspectiveCamera(48, 1, 0.05, 220);
  scene.add(new THREE.HemisphereLight('#4a4640', '#0c0b0a', 0.5));

  const L = 64;
  // The architecture fills most of the frame under every light in the hall,
  // so it uses cheap shading models: Phong keeps the floor's glossy pools of
  // light, Lambert is all a matte wall in fog needs.
  const floorMat = new THREE.MeshPhongMaterial({ color: '#0b0b0c', specular: '#3a3530', shininess: 46 });
  const wallMat = new THREE.MeshLambertMaterial({ color: '#2b2926', transparent: true });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = -L / 2;
  scene.add(floor);
  const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6, L), wallMat);
  const wallR = wallL.clone();
  wallL.position.set(-3.6, 3, -L / 2 + 4);
  wallR.position.set(3.6, 3, -L / 2 + 4);
  scene.add(wallL, wallR);
  const ceil = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.2, L), wallMat);
  ceil.position.set(0, 5.5, -L / 2 + 4);
  scene.add(ceil);
  // ceiling light slots
  const slots = new THREE.Group();
  const slotMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff3e2').multiplyScalar(1.2), toneMapped: false, transparent: true });
  for (let i = 0; i < 2; i++) {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(0.06, L - 6), slotMat);
    s.rotation.x = Math.PI / 2;
    s.position.set(i ? 1.4 : -1.4, 5.39, -L / 2 + 4);
    slots.add(s);
  }
  scene.add(slots);

  const plinthMat = new THREE.MeshLambertMaterial({ color: '#2a2825' });
  const exhibits: Array<{ z: number; x: number; obj: THREE.Object3D; spin: number }> = [];
  // Every lit pixel loops over every light, so the hall does not get a spot
  // per exhibit. A pool of four follows the walk to the nearest exhibits and
  // fades by distance; the count never changes, so no shader recompiles.
  interface Lit {
    target: THREE.Object3D;
    pos: THREE.Vector3;
    color: THREE.Color;
    power: number;
  }
  const lit: Lit[] = [];
  const pool: THREE.SpotLight[] = [];
  for (let i = 0; i < 4; i++) {
    const sp = new THREE.SpotLight('#fff0dc', 0, 16, 0.36, 0.8, 2);
    scene.add(sp, sp.target);
    pool.push(sp);
  }
  const place = (obj: THREE.Object3D, x: number, z: number, scale: number, plinthH: number, yOff = 0, spin = 0.1) => {
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.1, plinthH, 1.1), plinthMat);
    plinth.position.set(x, plinthH / 2, z);
    scene.add(plinth);
    obj.scale.setScalar(scale);
    obj.position.set(x, plinthH + yOff, z);
    scene.add(obj);
    lit.push({ target: obj, pos: new THREE.Vector3(x * 0.6, 5.3, z + 1.2), color: new THREE.Color('#fff0dc'), power: 110 });
    const pool = glow('#ffe7c4', 2.2, 0.08);
    pool.position.set(x, 0.02, z);
    scene.add(pool);
    exhibits.push({ z, x, obj, spin });
  };
  const lumen = buildLumen();
  lumen.light.intensity = 3;
  place(lumen.group, -1.7, -8, 0.62, 0.3, 0.85);
  const res = buildResonance();
  place(res.group, 1.7, -19, 0.55, 0.3, 0.55);
  const vessel = buildVessel();
  place(vessel.group, -1.7, -30, 0.8, 1.0, 0.65);
  const ecl = buildEclipse();
  ecl.setPhase(0.47);
  const eclWall = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshLambertMaterial({ color: '#2a2622' }));
  eclWall.position.set(3.44, 2.2, -41);
  eclWall.rotation.y = -Math.PI / 2;
  scene.add(eclWall);
  ecl.group.scale.setScalar(0.9);
  ecl.group.position.set(3.1, 2.2, -41);
  ecl.group.rotation.y = -Math.PI / 2;
  scene.add(ecl.group);
  lit.push({ target: ecl.group, pos: new THREE.Vector3(0.5, 4.5, -38), color: new THREE.Color('#ffd6a6'), power: 70 });

  // studies: smaller works between the four
  const { knot, blade, pebble } = studyGeometries();
  const s1 = new THREE.Mesh(knot, titanium());
  place(s1, 1.9, -12.5, 0.7, 1.1, 0.5, 0.2);
  const s2 = new THREE.Mesh(pebble, obsidian());
  place(s2, -1.9, -24, 0.9, 0.7, 0.32, 0.05);
  const s3 = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    // opaque here: a trace of transmission would make the hall render twice
    const b = new THREE.Mesh(blade, porcelain({ transmission: 0 }));
    b.position.set((i - 2) * 0.22, 0.7 + Math.sin(i) * 0.08, 0);
    b.rotation.z = (i - 2) * 0.06;
    s3.add(b);
  }
  place(s3, 1.8, -35, 0.8, 0.4, 0, 0.05);

  // the end of the hall: the ring, enormous, in a lit haze
  const ring = buildAethrRing('low');
  ring.group.scale.setScalar(7.5);
  ring.group.position.set(0, 7, -88);
  ring.group.rotation.set(Math.PI / 2 - 0.25, 0, 0.1);
  scene.add(ring.group);
  const haze = glow('#c8b184', 60, 0.0);
  haze.position.set(0, 8, -110);
  scene.add(haze);
  const sun = new THREE.PointLight('#ffe9cc', 0, 0, 1.4);
  sun.position.set(0, 14, -70);
  scene.add(sun);

  const state = { progress: 0, p: 0, vel: 0 };
  const look = new THREE.Vector3();
  const tmpFog = new THREE.Color();
  const openFog = new THREE.Color('#3a332a');

  stage.add({
    name: 'hall',
    el,
    scene,
    camera,
    update: (t, dt) => {
      state.p = damp(state.p, state.progress, 3.2, dt);
      const p = state.p;

      // walk: the camera eases from plinth to plinth with a slight sway
      const z = lerp(5, -62, p);
      const sway = Math.sin(p * Math.PI * 7) * 0.45;
      camera.position.set(sway + pointer.nx * 0.2, 1.6 + Math.sin(t * 0.6) * 0.015 + smooth(0.75, 1, p) * 1.4, z);
      // look a little toward whatever we are passing
      let lx = 0;
      for (const e of exhibits) {
        const d = e.z - (z - 3.5);
        lx += e.x * Math.exp(-d * d * 0.05) * 0.9;
        e.obj.rotation.y += dt * e.spin;
      }
      // the four nearest exhibits ahead of the walker take the pool, each
      // faded by distance so a light never pops as it changes hands
      const ahead = z - 4;
      const ranked = lit
        .map((l) => ({ l, d: Math.abs(l.pos.z - ahead) }))
        .sort((a, b) => a.d - b.d);
      pool.forEach((sp, i) => {
        const r = ranked[i];
        const w = r ? smooth(11.5, 6, r.d) : 0;
        sp.intensity = r ? r.l.power * w : 0;
        if (r) {
          sp.position.copy(r.l.pos);
          sp.color.copy(r.l.color);
          r.l.target.getWorldPosition(sp.target.position);
        }
      });
      look.set(lx, lerp(1.35, 4.5, smooth(0.7, 1, p)) - pointer.ny * 0.2, z - 8);
      camera.lookAt(look);
      const v = Math.min(1, Math.abs(state.vel) / 3000);
      camera.fov = damp(camera.fov, lerp(48, 40, smooth(0.7, 1, p)) + v * 6, 4, dt);
      camera.updateProjectionMatrix();

      // the room opens
      const open = smooth(0.66, 0.95, p);
      wallL.position.x = lerp(-3.6, -14, open);
      wallR.position.x = lerp(3.6, 14, open);
      ceil.position.y = lerp(5.5, 16, open);
      slots.position.y = ceil.position.y - 5.5;
      wallMat.opacity = 1 - open * 0.9;
      slotMat.opacity = 1 - open;
      const fog = scene.fog as THREE.FogExp2;
      fog.density = lerp(0.05, 0.016, open);
      tmpFog.copy(fogColor).lerp(openFog, open);
      fog.color.copy(tmpFog);
      (scene.background as THREE.Color).copy(tmpFog);
      haze.material.opacity = open * 0.7;
      sun.intensity = open * 400;
      ring.glassMat.envMapIntensity = 1.6;
      // the ring is lost in fog until the room opens: skip its refraction pass till then
      ring.group.visible = p > 0.6;
      ring.group.rotation.z = 0.1 + t * 0.02;
      res.update(t, dt);
    },
  });

  return { state };
}
