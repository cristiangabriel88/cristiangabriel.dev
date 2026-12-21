import * as THREE from 'three';
import { brushed, brushedNormal, conchoidalNormal, glassWaveNormal, glazeNormal } from './textures';

/** The four materials of the house, as physical parameter sets. */
export type MatKey = 'glass' | 'titanium' | 'obsidian' | 'porcelain';

export function opticalGlass(o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) {
  return new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0,
    roughness: 0.03,
    transmission: 1,
    thickness: 0.9,
    ior: 1.517,
    dispersion: 3.2,
    attenuationColor: new THREE.Color('#dfeceb'),
    attenuationDistance: 2.6,
    specularIntensity: 1,
    envMapIntensity: 1.25,
    normalMap: glassWaveNormal(),
    normalScale: new THREE.Vector2(0.035, 0.035),
    ...o,
  });
}

export function titanium(o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) {
  const rough = brushed().clone();
  rough.needsUpdate = true;
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#b4b3ae'),
    metalness: 1,
    roughness: 0.42,
    roughnessMap: rough,
    anisotropy: 0.85,
    anisotropyRotation: 0,
    normalMap: brushedNormal(),
    normalScale: new THREE.Vector2(0.08, 0.08),
    envMapIntensity: 1.15,
    ...o,
  });
}

export function polishedMetal(o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#d9d7d1'),
    metalness: 1,
    roughness: 0.06,
    envMapIntensity: 1.3,
    ...o,
  });
}

export function obsidian(o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#060607'),
    metalness: 0,
    roughness: 0.12,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    ior: 1.49,
    specularIntensity: 1,
    iridescence: 0.12,
    iridescenceIOR: 1.6,
    iridescenceThicknessMinimum: 180,
    iridescenceThicknessMaximum: 420,
    normalMap: conchoidalNormal(),
    normalScale: new THREE.Vector2(0.22, 0.22),
    envMapIntensity: 1.35,
    ...o,
  });
}

export function porcelain(o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#efebe2'),
    metalness: 0,
    roughness: 0.46,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12,
    sheen: 0.35,
    sheenColor: new THREE.Color('#fff7ec'),
    sheenRoughness: 0.6,
    transmission: 0.12,
    thickness: 2.2,
    attenuationColor: new THREE.Color('#f1d9c2'),
    attenuationDistance: 0.8,
    normalMap: glazeNormal(),
    normalScale: new THREE.Vector2(0.05, 0.05),
    envMapIntensity: 0.95,
    ...o,
  });
}

export const matFactory: Record<MatKey, () => THREE.MeshPhysicalMaterial> = {
  glass: () => opticalGlass({ thickness: 1.4, dispersion: 2.2 }),
  titanium: () => titanium(),
  obsidian: () => obsidian(),
  porcelain: () => porcelain(),
};

/** Unlit, untone-mapped emissive for filaments and light lines. */
export function glowMaterial(color: THREE.ColorRepresentation, intensity = 4) {
  return new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), toneMapped: false });
}
