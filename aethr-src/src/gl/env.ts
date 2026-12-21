import * as THREE from 'three';

/**
 * Procedural studio environments. A dark room with a few emissive
 * softboxes, baked to a prefiltered env map. This is what every polished
 * surface on the site reflects, so the light reads as one photographic set.
 */
export type EnvKind = 'studio' | 'warm' | 'cool' | 'bright';

function strip(scene: THREE.Scene, w: number, h: number, pos: [number, number, number], rot: [number, number, number], color: THREE.ColorRepresentation, intensity: number) {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  mesh.position.set(...pos);
  mesh.rotation.set(...rot);
  scene.add(mesh);
}

export function makeEnvironment(renderer: THREE.WebGLRenderer, kind: EnvKind = 'studio'): THREE.Texture {
  const scene = new THREE.Scene();
  const roomColor = kind === 'bright' ? 0.5 : 0.012;
  const room = new THREE.Mesh(
    new THREE.BoxGeometry(20, 12, 20),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(roomColor, roomColor * 0.98, roomColor * 0.95), side: THREE.BackSide }),
  );
  scene.add(room);
  // gradient floor bounce
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 20),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(kind === 'bright' ? 0.75 : 0.03, kind === 'bright' ? 0.72 : 0.028, kind === 'bright' ? 0.66 : 0.025) }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -5.9;
  scene.add(floor);

  const PI2 = Math.PI / 2;
  if (kind === 'studio' || kind === 'cool') {
    const c = kind === 'cool' ? 0xdfe8f2 : 0xfff6ea;
    strip(scene, 10, 0.5, [0, 5.8, -1], [PI2, 0, 0.12], c, 14); // long overhead strip
    strip(scene, 0.6, 7, [-9.8, 0.5, 1], [0, PI2, 0], c, 7); // left vertical
    strip(scene, 0.35, 8, [9.8, 0, -3], [0, -PI2, 0], c, 9); // right hairline
    strip(scene, 4, 2.2, [3, 1, 9.8], [0, Math.PI, 0], 0xffe2bf, 2.2); // warm fill behind camera
    strip(scene, 6, 0.25, [0, -2.4, -9.8], [0, 0, 0], 0xc8b184, 6); // champagne kicker
  } else if (kind === 'warm') {
    strip(scene, 8, 0.4, [0, 5.8, 0], [PI2, 0, 0.3], 0xffe0b8, 9);
    strip(scene, 0.5, 6, [-9.8, 0.5, -2], [0, PI2, 0], 0xffc98a, 8);
    strip(scene, 3, 3, [8, 2, 8], [0, -Math.PI * 0.75, 0], 0xfff1dc, 3);
    strip(scene, 0.25, 9, [9.8, 0, 2], [0, -PI2, 0], 0xffffff, 6);
  } else {
    // bright: a daylit gallery, large soft windows
    strip(scene, 12, 6, [0, 5.9, 0], [PI2, 0, 0], 0xffffff, 2.6);
    strip(scene, 0.8, 8, [-9.8, 0.5, 0], [0, PI2, 0], 0xffffff, 6);
    strip(scene, 6, 4, [6, 1, -9.8], [0, 0, 0], 0xfff4e4, 2.2);
    strip(scene, 0.3, 9, [9.8, 0, 3], [0, -PI2, 0], 0xffffff, 8);
    // black flags, as a photographer would set them, to draw the edges of glass
    const flag = new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide });
    for (const x of [-6, 6]) {
      const f = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 9), flag);
      f.position.set(x, 0, -4);
      f.rotation.y = x < 0 ? 0.5 : -0.5;
      scene.add(f);
    }
  }

  const pmrem = new THREE.PMREMGenerator(renderer);
  const rt = pmrem.fromScene(scene, 0.035);
  pmrem.dispose();
  scene.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh) {
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
    }
  });
  return rt.texture;
}
