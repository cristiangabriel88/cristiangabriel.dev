import * as THREE from 'three';
import { Stage, damp } from '../stage';
import { vesselGeometry } from '../geometry';
import { porcelain } from '../materials';
import { pointer } from '../../ui/pointer';

/**
 * The studio's north room: plaster, a concrete floor, one vertical slit.
 * Three views look at it at three times of day. The sun is moved before
 * each view renders, so every frame is a different photograph of one room.
 */
export function createArchitecture(stage: Stage, env: THREE.Texture) {
  const scene = new THREE.Scene();
  scene.environment = env;
  scene.environmentIntensity = 0.3;
  scene.background = new THREE.Color('#f3ede2');

  const plaster = new THREE.MeshStandardMaterial({ color: '#efe8dc', roughness: 0.94 });
  const concrete = new THREE.MeshStandardMaterial({ color: '#d2c8b7', roughness: 0.6 });
  const travertine = new THREE.MeshStandardMaterial({ color: '#cfc3ad', roughness: 0.8 });

  const W = 8;
  const D = 7;
  const H = 4.2;
  const add = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
  };
  add(new THREE.BoxGeometry(W, 0.2, D), concrete, 0, -0.1, 0); // floor
  add(new THREE.BoxGeometry(W, 0.2, D), plaster, 0, H + 0.1, 0); // ceiling
  add(new THREE.BoxGeometry(W, H, 0.3), plaster, 0, H / 2, -D / 2); // back wall
  add(new THREE.BoxGeometry(0.3, H, D), plaster, W / 2, H / 2, 0); // right wall
  // left wall with a vertical slit at z = -0.6, 0.14 wide, full height
  const slitZ = -0.6;
  const slitW = 0.24;
  const frontLen = D / 2 - (slitZ + slitW / 2);
  const backLen = slitZ - slitW / 2 + D / 2;
  add(new THREE.BoxGeometry(0.1, H, frontLen), plaster, -W / 2, H / 2, slitZ + slitW / 2 + frontLen / 2);
  add(new THREE.BoxGeometry(0.1, H, backLen), plaster, -W / 2, H / 2, -D / 2 + backLen / 2);
  // a low travertine bench and a porcelain study
  add(new THREE.BoxGeometry(2.2, 0.42, 0.55), travertine, 1.2, 0.21, -2.6);
  const vessel = add(vesselGeometry(), porcelain({ transmission: 0.06 }), 0.9, 0.42 + 0.8 * 0.36, -2.55);
  vessel.scale.setScalar(0.36);
  const v2 = add(vesselGeometry(), porcelain({ color: new THREE.Color('#e9e1d2'), transmission: 0.04 }), 1.65, 0.42 + 0.8 * 0.22, -2.45);
  v2.scale.set(0.22, 0.3, 0.22);
  v2.rotation.y = 2;

  const sun = new THREE.DirectionalLight('#ffd6a0', 16);
  sun.castShadow = true;
  sun.shadow.mapSize.set(stage.isMobile ? 1024 : 2048, stage.isMobile ? 1024 : 2048);
  sun.shadow.camera.left = -6;
  sun.shadow.camera.right = 6;
  sun.shadow.camera.top = 6;
  sun.shadow.camera.bottom = -6;
  sun.shadow.camera.far = 30;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  sun.target.position.set(0, 0, -1);
  scene.add(sun, sun.target);
  const bounce = new THREE.HemisphereLight('#fbf3e6', '#a89a83', 0.75);
  scene.add(bounce);

  /** Place the sun by azimuth/elevation (radians), outside the slit. */
  const setSun = (az: number, elev: number) => {
    const dir = new THREE.Vector3(-Math.cos(elev) * Math.cos(az), Math.sin(elev), Math.cos(elev) * Math.sin(az));
    sun.position.set(-W / 2, 0, slitZ).addScaledVector(dir, 14);
    sun.target.position.set(-W / 2, 0, slitZ).addScaledVector(dir, -4);
    sun.target.updateMatrixWorld();
  };

  const shots: Array<{ name: string; cam: THREE.PerspectiveCamera; sun: [number, number]; setup: (t: number) => void }> = [];

  const wide = new THREE.PerspectiveCamera(38, 1.6, 0.05, 60);
  shots.push({
    name: 'arch-wide',
    cam: wide,
    sun: [0.42, 0.42],
    setup: () => {
      wide.position.set(2.6 + pointer.nx * 0.08, 1.45, 3.0);
      wide.lookAt(-0.6, 1.0, -1.9);
    },
  });
  const slit = new THREE.PerspectiveCamera(30, 0.33, 0.05, 60);
  shots.push({
    name: 'arch-slit',
    cam: slit,
    sun: [-0.15, 0.7],
    setup: () => {
      slit.position.set(-1.4, 1.9, 1.2);
      slit.lookAt(-W / 2 + 0.2, 1.9, slitZ);
    },
  });
  const close = new THREE.PerspectiveCamera(24, 0.8, 0.05, 60);
  shots.push({
    name: 'arch-close',
    cam: close,
    sun: [0.25, 0.3],
    setup: (t) => {
      close.position.set(1.7 + Math.sin(t * 0.1) * 0.05, 0.95, -0.6);
      close.lookAt(1.15, 0.6, -2.55);
    },
  });

  // light drifts across the day as the page is read. Each view keeps its
  // own drift: a shared one is pulled toward two targets at once whenever two
  // views are on screen, and the sun then shakes even with the page at rest.
  for (const s of shots) {
    const el = document.querySelector<HTMLElement>(`[data-view="${s.name}"]`);
    if (!el) continue;
    let drift = NaN;
    stage.add({
      name: s.name,
      el,
      scene,
      camera: s.cam,
      update: (t, dt, rect) => {
        const k = Math.min(1.5, Math.max(-0.5, 1 - (rect.top + rect.height / 2) / window.innerHeight));
        drift = Number.isNaN(drift) ? k : damp(drift, k, 3, dt);
        setSun(s.sun[0] + drift * 0.18, s.sun[1] - drift * 0.06);
        s.setup(t);
      },
    });
  }

  return { scene, setSun };
}
