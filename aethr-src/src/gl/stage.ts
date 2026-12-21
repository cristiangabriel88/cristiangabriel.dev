import * as THREE from 'three';
import './patch';
import { paper } from '../ui/paper';

/**
 * One WebGL context for the whole site. Every 3D composition is a View: a DOM
 * placeholder plus a scene and camera. Each frame the stage measures the
 * placeholders and renders only the ones on screen, into their own rect
 * (viewport + scissor). Off-screen scenes cost nothing.
 */
export interface View {
  name: string;
  el: HTMLElement;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  /** called before render while visible; rect is the placeholder's client rect */
  update?: (t: number, dt: number, rect: DOMRect) => void;
  enabled: boolean;
  visible: boolean;
  /** extra margin (px) around the viewport in which the view still counts as visible */
  margin?: number;
  /** fade the picture into the page colour where this element begins and ends */
  fade?: { el?: HTMLElement; top?: boolean; bottom?: boolean; edges?: number };
}

/**
 * The seam between a full-bleed room and the page, drawn inside the GL
 * image itself. A DOM gradient over the canvas can be a frame out of step
 * with it while scrolling, which lets the picture's hard edge flicker out
 * from under it; drawn here, the fade moves with the picture exactly.
 */
const seamMat = new THREE.ShaderMaterial({
  uniforms: {
    uColor: { value: new THREE.Vector3() },
    uH: { value: 1 },
    uTop: { value: -1e5 },
    uBottom: { value: 1e5 },
    uLen: { value: 300 },
    uW: { value: 1 },
    uEdge: { value: 0 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
  `,
  fragmentShader: `
    uniform vec3 uColor;
    uniform float uH, uTop, uBottom, uLen, uW, uEdge;
    varying vec2 vUv;
    void main() {
      float y = (1.0 - vUv.y) * uH; // px from the view's top
      float a = max(
        1.0 - smoothstep(uLen * 0.08, uLen, y - uTop),
        1.0 - smoothstep(uLen * 0.08, uLen, uBottom - y)
      );
      if (uEdge > 0.0) {
        // a framed picture: every edge dissolves into the page
        float x = vUv.x * uW;
        float e = min(min(x, uW - x), min(y, uH - y));
        a = max(a, 1.0 - smoothstep(0.0, uEdge, e));
      }
      if (a <= 0.0) discard;
      gl_FragColor = vec4(uColor, a);
    }
  `,
  transparent: true,
  depthTest: false,
  depthWrite: false,
  toneMapped: false,
});
const seamScene = new THREE.Scene();
const seamQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), seamMat);
seamQuad.frustumCulled = false;
seamScene.add(seamQuad);
const seamCam = new THREE.Camera();

export class Stage {
  renderer: THREE.WebGLRenderer;
  canvas: HTMLCanvasElement;
  views: View[] = [];
  /** when set, only this view renders (the product page hides the rest) */
  solo: View | null = null;
  width = 0;
  height = 0;
  dprCap: number;
  dpr: number;
  isMobile: boolean;
  /** quality ladder: pixel ratio and refraction resolution, best first */
  private ladder: Array<{ dpr: number; tr: number }> = [];
  level = 0;
  private frameAvg = 16.7;
  private slowFrames = 0;
  private fastFrames = 0;
  private settleUntil = 0;
  private probes = 0;
  private failedAt = -1;
  private snapshotQueue: Array<() => void> = [];
  private warmQueue: View[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.isMobile = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
      stencil: false,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.localClippingEnabled = true;
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.autoClear = true;
    // Transmission (glass) renders the scene behind it into a texture; at
    // reduced resolution it is indistinguishable through refraction.
    this.dprCap = this.isMobile ? 1.5 : 1.75;
    const top = Math.min(window.devicePixelRatio || 1, this.dprCap);
    const steps = [
      { dpr: top, tr: this.isMobile ? 0.5 : 0.75 },
      { dpr: Math.max(1, top * 0.8), tr: 0.6 },
      { dpr: 1, tr: 0.5 },
      // weak integrated GPUs at 1080p: still multisampled, so edges stay clean
      { dpr: 0.85, tr: 0.5 },
      { dpr: 0.75, tr: 0.45 },
    ];
    // drop steps that change nothing
    for (const st of steps) {
      const prev = this.ladder[this.ladder.length - 1];
      if (!prev || st.dpr < prev.dpr - 0.01 || st.tr < prev.tr - 0.01) this.ladder.push(st);
    }
    this.level = this.isMobile ? Math.min(1, this.ladder.length - 1) : 0;
    this.dpr = this.ladder[this.level].dpr;
    (this.renderer as any).transmissionResolutionScale = this.ladder[this.level].tr;
    this.settleUntil = performance.now() + 3500;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  add(view: Omit<View, 'enabled' | 'visible'> & Partial<Pick<View, 'enabled'>>): View {
    const v: View = { enabled: true, visible: false, ...view };
    this.views.push(v);
    return v;
  }

  /**
   * Draw a view once into a single pixel, before the frame is cleared, so
   * every program variant it needs exists before it scrolls into view.
   */
  warm(v: View) {
    return new Promise<void>((resolve) => {
      this.warmQueue.push(v);
      (v as any).__warmed = resolve;
    });
  }

  get(name: string) {
    return this.views.find((v) => v.name === name);
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(this.width, this.height, false);
    this.canvas.style.width = this.width + 'px';
    this.canvas.style.height = this.height + 'px';
  }

  private setLevel(l: number) {
    this.level = l;
    const st = this.ladder[l];
    (this.renderer as any).transmissionResolutionScale = st.tr;
    if (Math.abs(st.dpr - this.dpr) > 0.01) {
      this.dpr = st.dpr;
      this.resize();
    }
    this.frameAvg = 16.7;
    this.slowFrames = this.fastFrames = 0;
    // a resize and new targets cost a frame or two: do not judge those
    this.settleUntil = performance.now() + 1500;
  }

  /**
   * Adaptive quality. Frame time is measured only while a 3D view is on
   * screen and after the page has settled. Sustained slow frames step the
   * ladder down; a long run of fast frames may probe one step up, at most
   * twice, and never back to a step that has already failed.
   */
  private adapt(dt: number, active: boolean) {
    const now = performance.now();
    if (!active || now < this.settleUntil || dt > 0.1 || document.hidden) return;
    this.frameAvg += (dt * 1000 - this.frameAvg) * 0.06;
    if (this.frameAvg > 20.5) {
      this.slowFrames++;
      this.fastFrames = 0;
    } else if (this.frameAvg < 17.6) {
      this.fastFrames++;
      this.slowFrames = 0;
    }
    if (this.slowFrames > 45 && this.level < this.ladder.length - 1) {
      this.failedAt = Math.max(this.failedAt, this.level);
      this.setLevel(this.level + 1);
    } else if (this.fastFrames > 600 && this.level > 0 && this.probes < 2 && this.level - 1 > this.failedAt) {
      this.probes++;
      this.setLevel(this.level - 1);
    }
  }

  /**
   * Render a scene into a 2D canvas. Used for the menu previews: the
   * snapshot is drawn into the main canvas, copied in the same task, and the
   * frame is then cleared and drawn normally, so it never flashes.
   */
  snapshot(scene: THREE.Scene, camera: THREE.PerspectiveCamera, w: number, h: number, prepare?: () => void): Promise<HTMLCanvasElement> {
    return new Promise((resolve) => {
      this.snapshotQueue.push(() => {
        const r = this.renderer;
        prepare?.();
        const cw = Math.min(w, this.width);
        const ch = Math.min(h, this.height);
        camera.aspect = cw / ch;
        camera.updateProjectionMatrix();
        r.setScissorTest(true);
        r.setViewport(0, 0, cw, ch);
        r.setScissor(0, 0, cw, ch);
        r.render(scene, camera);
        const out = document.createElement('canvas');
        out.width = Math.round(cw * this.dpr);
        out.height = Math.round(ch * this.dpr);
        const ctx = out.getContext('2d')!;
        const dh = this.canvas.height;
        ctx.drawImage(this.canvas, 0, dh - out.height, out.width, out.height, 0, 0, out.width, out.height);
        resolve(out);
      });
    });
  }

  private cleared = false;

  render(t: number, dt: number) {
    const r = this.renderer;

    if (this.warmQueue.length) {
      const v = this.warmQueue.shift()!;
      r.setScissorTest(true);
      r.setViewport(0, 0, 1, 1);
      r.setScissor(0, 0, 1, 1);
      r.render(v.scene, v.camera);
      this.cleared = false;
      (v as any).__warmed?.();
    }

    if (this.snapshotQueue.length) {
      const job = this.snapshotQueue.shift()!;
      job();
      this.cleared = false; // the snapshot drew into the canvas: wipe it
    }

    const W = this.width;
    const H = this.height;
    // measure every placeholder first (one layout read), then draw
    const on: Array<[View, DOMRect]> = [];
    for (const v of this.views) {
      if (!v.enabled || (this.solo && v !== this.solo)) {
        v.visible = false;
        continue;
      }
      const rect = v.el.getBoundingClientRect();
      const m = v.margin ?? 0;
      if (rect.width < 2 || rect.height < 2 || rect.bottom < -m || rect.top > H + m || rect.right < 0 || rect.left > W) {
        v.visible = false;
        continue;
      }
      on.push([v, rect]);
    }
    this.adapt(dt, on.length > 0);

    // nothing on screen: clear once, then the GPU rests
    if (!on.length) {
      if (!this.cleared) {
        r.setScissorTest(false);
        r.clear(true, true, true);
        this.cleared = true;
      }
      return;
    }
    this.cleared = false;
    r.setScissorTest(false);
    r.setViewport(0, 0, this.width, this.height);
    r.clear(true, true, true);
    r.setScissorTest(true);

    for (const [v, rect] of on) {
      v.visible = true;
      v.update?.(t, dt, rect);
      const aspect = rect.width / rect.height;
      if (Math.abs(v.camera.aspect - aspect) > 1e-4) {
        v.camera.aspect = aspect;
        v.camera.updateProjectionMatrix();
      }
      const x = rect.left;
      const y = H - rect.bottom;
      r.setViewport(x, y, rect.width, rect.height);
      r.setScissor(x, y, rect.width, rect.height);
      r.render(v.scene, v.camera);
      if (v.fade) this.drawSeam(v, rect);
    }
  }

  private drawSeam(v: View, rect: DOMRect) {
    const f = v.fade!;
    const len = this.height * 0.38;
    let top = -1e5;
    let bottom = 1e5;
    if (f.el) {
      const s = f.el.getBoundingClientRect();
      if (f.top) top = s.top - rect.top;
      if (f.bottom) bottom = s.bottom - rect.top;
    }
    const edge = f.edges ? Math.min(rect.width, rect.height) * f.edges : 0;
    // nothing to fade inside this view right now
    if (!edge && top + len < 0 && bottom - len > rect.height) return;
    const u = seamMat.uniforms;
    u.uW.value = rect.width;
    u.uEdge.value = edge;
    // raw sRGB: this shader writes straight to the screen, unconverted,
    // so it lands on exactly the colour the page is painted
    u.uColor.value.set(paper.r, paper.g, paper.b);
    u.uH.value = rect.height;
    u.uTop.value = top;
    u.uBottom.value = bottom;
    u.uLen.value = len;
    const r = this.renderer;
    r.autoClear = false;
    r.render(seamScene, seamCam);
    r.autoClear = true;
  }
}

/** Frame-rate independent exponential smoothing. */
export const damp = (a: number, b: number, lambda: number, dt: number) => a + (b - a) * (1 - Math.exp(-lambda * dt));
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
