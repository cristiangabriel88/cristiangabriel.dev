import * as THREE from 'three';
import { radial } from './textures';

/**
 * Atmospheric backdrop: an inverted sphere whose shader paints light falling
 * through smoke. Not tone-mapped, so the page colour it must meet is exact.
 */
export function backdrop(opts: { base: string; lift: string; lift2?: string; liftPos?: [number, number]; strength?: number; radius?: number }) {
  const uniforms = {
    uBase: { value: new THREE.Color(opts.base) },
    uLift: { value: new THREE.Color(opts.lift) },
    uLift2: { value: new THREE.Color(opts.lift2 ?? opts.lift) },
    uPos: { value: new THREE.Vector2(...(opts.liftPos ?? [0.5, 0.55])) },
    uStrength: { value: opts.strength ?? 1 },
    uTime: { value: 0 },
    uLight: { value: new THREE.Vector2(0.5, 0.5) },
    uGrid: { value: 0 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    toneMapped: false,
    vertexShader: /* glsl */ `
      varying vec4 vClip;
      void main(){
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0);
        vClip = p;
        gl_Position = p;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uBase, uLift, uLift2; uniform vec2 uPos, uLight; uniform float uStrength, uTime, uGrid;
      varying vec4 vClip;
      // interleaved gradient noise: a cheap, even dither without sin()
      float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
      void main(){
        vec2 uv = vClip.xy / vClip.w * 0.5 + 0.5;
        vec2 d = uv - uPos; d.x *= 1.35;
        float g = exp2(-dot(d,d) * 4.617);
        vec2 d2 = uv - uLight; d2.x *= 1.4;
        float g2 = exp2(-dot(d2,d2) * 12.984);
        // slow drifting smoke: two waves, phases advanced on the CPU side
        vec2 w = vec2(uv.x*3.1 + uTime*0.05, uv.y*2.3 - uTime*0.04);
        float s = sin(w.x) * sin(w.y) * 0.5 + 0.5;
        vec3 col = uBase + (uLift * g * (0.75 + 0.25*s) + uLift2 * g2 * 0.35) * uStrength;
        if (uGrid > 0.0) {
          vec2 g = abs(fract(vec2(uv.x * 18.0, uv.y * 10.0)) - 0.5);
          vec2 fw = fwidth(vec2(uv.x * 18.0, uv.y * 10.0));
          float line = max(1.0 - smoothstep(0.0, fw.x * 1.2, 0.5 - g.x), 1.0 - smoothstep(0.0, fw.y * 1.2, 0.5 - g.y));
          col += vec3(0.9, 0.86, 0.78) * line * uGrid * (0.35 + 0.65 * g.x * 0.0 + exp(-dot(d,d) * 3.0));
        }
        col += (ign(gl_FragCoord.xy + fract(uTime * 7.0) * 64.0) - 0.5) / 255.0; // dither: no banding in the dark gradients
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(opts.radius ?? 40, 24, 12), mat);
  mesh.renderOrder = -10;
  mesh.frustumCulled = false;
  return { mesh, uniforms };
}

/**
 * Caustic light on a floor: animated cellular pattern, split per colour
 * channel for dispersion and masked to the footprint of the object above.
 */
export function causticFloor(opts: { size?: number; color?: string; ring?: number; width?: number } = {}) {
  const uniforms = {
    uTime: { value: 0 },
    uColor: { value: new THREE.Color(opts.color ?? '#fff1dc') },
    uIntensity: { value: 1 },
    uRing: { value: opts.ring ?? 0.32 },
    uWidth: { value: opts.width ?? 0.16 },
    uShift: { value: new THREE.Vector2(0, 0) },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uIntensity, uRing, uWidth; uniform vec3 uColor; uniform vec2 uShift;
      varying vec2 vUv;
      vec2 h2(vec2 p){ p = vec2(dot(p,vec2(127.1,311.7)), dot(p,vec2(269.5,183.3))); return fract(sin(p)*43758.5453); }
      float cell(vec2 p, float t){
        vec2 i = floor(p), f = fract(p);
        float d1 = 8.0, d2 = 8.0;
        for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){
          vec2 g = vec2(float(x),float(y));
          vec2 o = h2(i+g); o = 0.5 + 0.45*sin(t + 6.2831*o);
          float d = length(g+o-f);
          if(d<d1){ d2=d1; d1=d; } else if(d<d2){ d2=d; }
        }
        return d2 - d1;
      }
      float caustic(vec2 p, float t){
        p += 0.35*vec2(sin(p.y*1.7 + t*0.6), cos(p.x*1.3 - t*0.5));
        p += 0.6*vec2(sin(p.y*0.9 - t*0.4), sin(p.x*1.1 + t*0.3));
        float c = cell(p, t*0.9);
        c = 1.0 - smoothstep(0.0, 0.05, c);
        float c2 = cell(p*1.7 + 3.1, t*1.2);
        c2 = 1.0 - smoothstep(0.0, 0.07, c2);
        return pow(c*0.6 + c2*0.6, 1.6);
      }
      void main(){
        vec2 uv = vUv - 0.5 - uShift;
        float r = length(uv*vec2(1.0,1.25));
        float ring = exp(-pow((r - uRing)/uWidth, 2.0));
        float core = exp(-r*r*18.0)*0.35;
        float mask = (ring + core) * smoothstep(0.5, 0.15, r);
        // most of the plane is unlit: skip the cellular work there
        if (mask * uIntensity < 0.004) discard;
        vec2 p = uv * 6.0;
        float t = uTime * 0.35;
        // two samples split apart for the dispersion; green sits between them
        float cr = caustic(p + vec2(0.035,0.0), t);
        float cb = caustic(p - vec2(0.035,0.0), t);
        vec3 col = vec3(cr, 0.5 * (cr + cb), cb) * uColor * mask * uIntensity;
        col += uColor * mask * 0.05 * uIntensity;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const size = opts.size ?? 8;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
  mesh.rotation.x = -Math.PI / 2;
  return { mesh, uniforms };
}

/** Additive halo sprite for light sources. */
export function glow(color: string, scale: number, opacity = 1) {
  const m = new THREE.SpriteMaterial({
    map: radial('rgba(255,255,255,1)', 'rgba(255,255,255,0)'),
    color: new THREE.Color(color),
    transparent: true,
    opacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  const s = new THREE.Sprite(m);
  s.scale.setScalar(scale);
  return s;
}

/** Soft contact shadow under objects standing on light floors. */
export function contactShadow(w: number, h: number, opacity = 0.5) {
  const m = new THREE.MeshBasicMaterial({
    map: radial('rgba(20,16,10,1)', 'rgba(20,16,10,0)'),
    transparent: true,
    opacity,
    depthWrite: false,
    toneMapped: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

/**
 * Depth pre-pass for glass that overlaps itself (the twisted ring, the
 * double wall of the vessel). A colourless copy writes depth first, so the
 * expensive glass shader then runs once per pixel instead of once per layer.
 * It is skipped inside the refraction pass (any render target), where it
 * would hide what sits behind the glass.
 */
export function depthPrepass(mesh: THREE.Mesh) {
  const mat = new THREE.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  const pre = new THREE.Mesh(mesh.geometry, mat);
  pre.renderOrder = -1;
  pre.onBeforeRender = (renderer) => {
    const main = renderer.getRenderTarget() === null;
    mat.depthWrite = main;
    mat.depthTest = main;
  };
  mesh.add(pre);
  return pre;
}
