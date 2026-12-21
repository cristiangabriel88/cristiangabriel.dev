import * as THREE from 'three';
import { Stage, damp, smooth, clamp } from '../stage';
import { backdrop, causticFloor } from '../fx';
import { buildAethrRing } from '../objects';
import { TypePlane, visibleWidth } from '../typeplane';
import { pointer } from '../../ui/pointer';

/**
 * Hero: the AETHR ring floating in darkness. The first words of the
 * headline stand behind it, inside the scene, so the glass bends them.
 * Scrolling turns the ring to face the camera and carries the camera
 * through it, which is the transition into the collection.
 */
export function createHero(stage: Stage, env: THREE.Texture) {
  const el = document.querySelector<HTMLElement>('[data-view="hero"]')!;
  const scene = new THREE.Scene();
  scene.environment = env;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 100);
  camera.position.set(0, 0.2, 6.4);

  const bg = backdrop({ base: '#050506', lift: '#4a4136', lift2: '#26303a', liftPos: [0.5, 0.56], strength: 0.0 });
  scene.add(bg.mesh);

  const { group, ring, pearl, orbit, glassMat, pearlMat } = buildAethrRing(stage.isMobile ? 'low' : 'high');
  group.rotation.set(1.05, 0.0, -0.18);
  scene.add(group);

  const words = new TypePlane({ lines: ['The extraordinary'], weight: 200, px: 300, color: '#e9e4d9', tracking: -0.03 });
  words.mesh.position.set(0, 0.42, -2.4);
  words.material.opacity = 0;
  scene.add(words.mesh);

  const floor = causticFloor({ size: 7, ring: 0.27, width: 0.13, color: '#f3e7d2' });
  floor.mesh.position.y = -1.42;
  floor.uniforms.uIntensity.value = 0;
  scene.add(floor.mesh);

  // light that follows the pointer: the visitor holds the lamp
  const key = new THREE.PointLight('#fff2e0', 0, 0, 2);
  key.position.set(1.5, 1.5, 3);
  scene.add(key);
  // the sweep light of the opening sequence, raking from behind
  const sweep = new THREE.PointLight('#ffffff', 0, 0, 2);
  sweep.position.set(-4, 0.6, -1.4);
  scene.add(sweep);

  const state = {
    intro: 0, // 0 = darkness, 1 = fully lit
    sweepX: -4,
    sweepPower: 0,
    progress: 0, // scroll progress through the hero
    p: 0, // damped
    typeIn: 0,
  };

  const layoutType = () => {
    const narrow = stage.width < 760;
    words.setLines(narrow ? ['The', 'extraordinary'] : ['The extraordinary']);
    const dist = camera.position.z - words.mesh.position.z;
    const vw = visibleWidth(camera, dist);
    words.fitWidth(vw * (narrow ? 0.94 : 0.9));
    const aspect = el.clientWidth / Math.max(1, el.clientHeight);
    words.mesh.position.y = narrow ? 1.25 : 0.5;
    group.scale.setScalar(narrow ? Math.max(0.5, Math.min(0.72, aspect * 1.05)) : 1);
    group.position.y = narrow ? -0.12 : 0;
  };
  // re-layout once the serif is ready (canvas text needs the loaded face)
  document.fonts?.ready.then(() => {
    words.draw();
    layoutType();
  });
  window.addEventListener('resize', layoutType);

  let rx = 0;
  let ry = 0;

  const view = stage.add({
    name: 'hero',
    el,
    scene,
    camera,
    update: (t, dt) => {
      const s = state;
      s.p = damp(s.p, s.progress, 6, dt);
      const p = s.p;
      if (camera.aspect !== el.clientWidth / el.clientHeight) layoutType();

      // pointer: slow, weighted rotation; never a direct mapping
      rx = damp(rx, pointer.ny * 0.18, 2.2, dt);
      ry = damp(ry, pointer.nx * 0.32, 2.2, dt);

      const face = smooth(0.0, 0.75, p);
      group.rotation.x = THREE.MathUtils.lerp(1.05, Math.PI / 2 - 0.02, face) + rx * (1 - face);
      group.rotation.z = THREE.MathUtils.lerp(-0.18, 0, face);
      group.rotation.y = t * 0.06 * (1 - face) + ry;
      ring.rotation.y = Math.sin(t * 0.21) * 0.05;
      pearl.position.y = 0.04 + Math.sin(t * 0.7) * 0.025;
      orbit.rotation.z = t * 0.12;
      orbit.rotation.x = 1.2 + Math.sin(t * 0.3) * 0.1;

      // camera: drift, then the dolly through the ring
      const through = smooth(0.2, 1.0, p);
      camera.position.z = THREE.MathUtils.lerp(6.4, 1.05, through);
      camera.position.y = THREE.MathUtils.lerp(0.2, group.position.y, face) + Math.sin(t * 0.25) * 0.03 * (1 - p);
      camera.position.x = Math.sin(t * 0.18) * 0.05 * (1 - p);
      camera.fov = THREE.MathUtils.lerp(30, 58, smooth(0.45, 1, p));
      camera.updateProjectionMatrix();
      camera.lookAt(0, group.position.y * face, -2);

      // light
      const lit = s.intro;
      glassMat.envMapIntensity = 1.3 * lit;
      pearlMat.envMapIntensity = 2.2 * lit;
      key.intensity = 14 * lit * (1 - p * 0.6);
      key.position.set(pointer.nx * 3.2, -pointer.ny * 2.2 + 0.6, 2.6);
      sweep.position.x = s.sweepX;
      sweep.intensity = s.sweepPower * 60;
      bg.uniforms.uStrength.value = lit * (1 - 0.55 * smooth(0.4, 1.0, p));
      bg.uniforms.uTime.value = t;
      bg.uniforms.uLight.value.set(pointer.x, 1 - pointer.y);
      floor.uniforms.uTime.value = t;
      floor.uniforms.uIntensity.value = 0.9 * lit * (1 - smooth(0.1, 0.5, p));
      floor.mesh.visible = floor.uniforms.uIntensity.value > 0.003;

      words.material.opacity = s.typeIn * (1 - smooth(0.25, 0.55, p));
      words.mesh.position.z = -2.4 - p * 1.2;
    },
  });

  return { view, state, scene, camera, group };
}
