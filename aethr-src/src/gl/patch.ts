import * as THREE from 'three';

/**
 * Shader patches applied once, before any material compiles.
 *
 * Transmission: three.js samples the refracted scene with a mipped bicubic
 * filter, 8 texture fetches per sample, and dispersion takes three samples,
 * so 24 fetches per glass pixel. The refraction target is already
 * multisampled and mipmapped, and our glass is near-polished, so a single
 * trilinear fetch looks the same and costs an eighth.
 */
const chunk = THREE.ShaderChunk.transmission_pars_fragment;
const from = 'return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );';
if (chunk.includes(from)) {
  THREE.ShaderChunk.transmission_pars_fragment = chunk.replace(from, 'return textureLod( transmissionSamplerMap, fragCoord.xy, lod );');
}
