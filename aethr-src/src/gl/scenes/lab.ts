import * as THREE from 'three';
import { Stage, damp, lerp } from '../stage';
import { backdrop, causticFloor } from '../fx';
import { labFormGeometry } from '../geometry';
import { MatKey, matFactory, glowMaterial } from '../materials';

/**
 * The Nature of Matter. One form; a change of material sweeps across it as
 * a horizontal front (two clipped copies of the mesh and a thin line of
 * light where they meet), so the surface turns into the next material
 * rather than swapping. Light direction rotates the environment itself.
 */
export function createLab(stage: Stage, env: THREE.Texture) {
  const el = document.querySelector<HTMLElement>('[data-view="lab"]')!;
  const scene = new THREE.Scene();
  scene.environment = env;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.02, 100);

  const bg = backdrop({ base: '#08090a', lift: '#3b3c3d', lift2: '#3a3123', liftPos: [0.5, 0.5], strength: 1 });
  bg.uniforms.uGrid.value = 0.045;
  scene.add(bg.mesh);

  const geo = labFormGeometry(stage.isMobile ? 180 : 280, stage.isMobile ? 130 : 200);
  const mats = Object.fromEntries((['glass', 'titanium', 'obsidian', 'porcelain'] as MatKey[]).map((k) => [k, matFactory[k]()])) as Record<MatKey, THREE.MeshPhysicalMaterial>;
  const matsB = Object.fromEntries((['glass', 'titanium', 'obsidian', 'porcelain'] as MatKey[]).map((k) => [k, matFactory[k]()])) as Record<MatKey, THREE.MeshPhysicalMaterial>;

  const planeA = new THREE.Plane(new THREE.Vector3(0, -1, 0), 10); // keeps y < s
  const planeB = new THREE.Plane(new THREE.Vector3(0, 1, 0), -10); // keeps y > s
  const bandLo = new THREE.Plane(new THREE.Vector3(0, 1, 0), 10);
  const bandHi = new THREE.Plane(new THREE.Vector3(0, -1, 0), -10);
  Object.values(mats).forEach((m) => (m.clippingPlanes = [planeA]));
  Object.values(matsB).forEach((m) => (m.clippingPlanes = [planeB]));

  const form = new THREE.Group();
  scene.add(form);
  const meshA = new THREE.Mesh(geo, mats.glass);
  const meshB = new THREE.Mesh(geo, matsB.titanium);
  meshB.visible = false;
  const bandMat = glowMaterial('#e8cf9e', 1.4);
  bandMat.clippingPlanes = [bandLo, bandHi];
  bandMat.side = THREE.DoubleSide;
  const band = new THREE.Mesh(geo, bandMat);
  band.scale.setScalar(1.004);
  band.visible = false;
  form.add(meshA, meshB, band);

  const key = new THREE.DirectionalLight('#fff4e6', 2.4);
  scene.add(key);
  const rim = new THREE.DirectionalLight('#cfe0ff', 0.6);
  rim.position.set(-3, 1, -4);
  scene.add(rim);

  const floor = causticFloor({ size: 6, ring: 0.2, width: 0.16, color: '#f7efe2' });
  floor.mesh.position.y = -1.55;
  scene.add(floor.mesh);

  const state = {
    current: 'glass' as MatKey,
    azimuth: 40, // degrees, light direction
    elevation: 0.55,
    focal: 0, // 0..1 (35mm .. 180mm)
    sweep: 10,
    sweeping: false,
    caustic: 1,
    spin: 0,
  };
  let az = state.azimuth;
  let el2 = state.elevation;
  let f = 0;
  let sweepT = 0;
  let sweepTarget: MatKey | null = null;

  const setMaterial = (k: MatKey) => {
    if (k === state.current && !state.sweeping) return;
    if (state.sweeping && sweepTarget) {
      // finish the running sweep at once, then start the new one
      meshA.material = mats[sweepTarget];
      state.current = sweepTarget;
    }
    if (k === state.current) {
      state.sweeping = false;
      meshB.visible = band.visible = false;
      planeA.constant = 10;
      return;
    }
    sweepTarget = k;
    meshB.material = matsB[k];
    meshB.visible = true;
    band.visible = true;
    state.sweeping = true;
    sweepT = 0;
  };

  const dirVec = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  stage.add({
    name: 'lab',
    el,
    scene,
    camera,
    update: (t, dt) => {
      // light follows the instrument with weight
      let dAz = state.azimuth - az;
      dAz = ((dAz + 540) % 360) - 180;
      az += dAz * (1 - Math.exp(-dt * 5));
      el2 = damp(el2, state.elevation, 5, dt);
      const a = THREE.MathUtils.degToRad(az);
      dirVec.set(Math.sin(a) * Math.cos(el2), Math.sin(el2), Math.cos(a) * Math.cos(el2));
      key.position.copy(dirVec).multiplyScalar(6);
      scene.environmentRotation.set(0, -a + 0.7, 0);
      scene.backgroundRotation.set(0, -a, 0);
      bg.uniforms.uLight.value.set(0.5 + Math.sin(a) * 0.32, 0.5 + el2 * 0.4);
      bg.uniforms.uTime.value = t;

      // the form turns slowly; slower still when looked at closely
      f = damp(f, state.focal, 4, dt);
      state.spin += dt * 0.12 * (1 - f * 0.85);
      form.rotation.y = state.spin;
      form.rotation.z = Math.sin(t * 0.2) * 0.04;
      const narrow = stage.width < 760;
      form.position.set(narrow ? 0 : 0.05, narrow ? 0 : -0.05, 0);

      // sweep: an ease-in-out front travelling down the form
      if (state.sweeping && sweepTarget) {
        sweepT = Math.min(1, sweepT + dt / 1.5);
        const e = sweepT < 0.5 ? 4 * sweepT ** 3 : 1 - Math.pow(-2 * sweepT + 2, 3) / 2;
        const s = lerp(1.45, -1.45, e) + form.position.y;
        planeA.constant = s;
        planeB.constant = -s;
        bandLo.constant = -(s - 0.012);
        bandHi.constant = s + 0.012;
        if (sweepT >= 1) {
          meshA.material = mats[sweepTarget];
          state.current = sweepTarget;
          meshB.visible = band.visible = false;
          planeA.constant = 10;
          state.sweeping = false;
          sweepTarget = null;
        }
      }
      const glassy = (state.sweeping ? sweepTarget : state.current) === 'glass' ? 1 : 0;
      state.caustic = damp(state.caustic, glassy, 2.5, dt);
      floor.uniforms.uIntensity.value = 0.85 * state.caustic;
      floor.uniforms.uTime.value = t;
      floor.uniforms.uShift.value.set(-dirVec.x * 0.06, dirVec.z * 0.06);

      // focal length: zoom toward a ridge on the lit side
      const fov = lerp(30, 6.5, Math.pow(f, 0.8));
      camera.fov = fov;
      camera.updateProjectionMatrix();
      tmp.set(narrow ? 0 : 0.6, 0.05, 0).lerp(new THREE.Vector3(0.45, 0.35, 0.75), f);
      camera.position.set(lerp(narrow ? 0 : -0.25, 0.9, f), lerp(0.25, 0.6, f), lerp(narrow ? 7.2 : 5.6, 5.0, f));
      camera.lookAt(tmp.x - (narrow ? 0 : 0.6) * (1 - f), tmp.y, tmp.z);
    },
  });

  return { state, setMaterial, scene, camera, form };
}
