import * as THREE from 'three';

/**
 * Typography that lives inside a 3D scene, so glass in front of it really
 * refracts it. Drawn with the site's own variable serif into a canvas.
 */
export interface TypePlaneOpts {
  lines: string[];
  weight?: number;
  color?: string;
  /** css px font size used for the canvas raster (quality, not layout) */
  px?: number;
  lineHeight?: number;
  tracking?: number; // em
  align?: CanvasTextAlign;
  family?: string;
  opacity?: number;
  outline?: boolean;
}

export class TypePlane {
  mesh: THREE.Mesh;
  material: THREE.MeshBasicMaterial;
  texture: THREE.CanvasTexture;
  canvas: HTMLCanvasElement;
  aspect = 1;
  opts: Required<TypePlaneOpts>;

  constructor(opts: TypePlaneOpts) {
    this.opts = {
      weight: 200,
      color: '#e9e4d9',
      px: 260,
      lineHeight: 0.86,
      tracking: -0.025,
      align: 'center',
      family: 'Imbue',
      opacity: 1,
      outline: false,
      ...opts,
    };
    this.canvas = document.createElement('canvas');
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = 8;
    this.texture.generateMipmaps = true;
    this.texture.minFilter = THREE.LinearMipmapLinearFilter;
    this.material = new THREE.MeshBasicMaterial({
      map: this.texture,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      opacity: this.opts.opacity,
    });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.material);
    this.draw();
  }

  setLines(lines: string[]) {
    this.opts.lines = lines;
    this.draw();
  }

  draw() {
    const o = this.opts;
    const ctx = this.canvas.getContext('2d')!;
    const font = `${o.weight} ${o.px}px ${o.family}, serif`;
    ctx.font = font;
    (ctx as any).letterSpacing = `${o.tracking * o.px}px`;
    const widths = o.lines.map((l) => ctx.measureText(l).width);
    const w = Math.ceil(Math.max(...widths) + o.px * 0.3);
    const lh = o.px * o.lineHeight;
    const h = Math.ceil(lh * o.lines.length + o.px * 0.45);
    this.canvas.width = w;
    this.canvas.height = h;
    ctx.font = font;
    (ctx as any).letterSpacing = `${o.tracking * o.px}px`;
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = o.align;
    ctx.fillStyle = o.color;
    ctx.strokeStyle = o.color;
    ctx.lineWidth = Math.max(1, o.px / 260);
    const x = o.align === 'center' ? w / 2 : o.align === 'right' || o.align === 'end' ? w - o.px * 0.15 : o.px * 0.15;
    o.lines.forEach((line, i) => {
      const y = o.px * 0.92 + i * lh;
      if (o.outline) ctx.strokeText(line, x, y);
      else ctx.fillText(line, x, y);
    });
    this.aspect = w / h;
    this.texture.needsUpdate = true;
  }

  /** Scale so the plane is `width` world units wide. */
  fitWidth(width: number) {
    this.mesh.scale.set(width, width / this.aspect, 1);
  }
  fitHeight(height: number) {
    this.mesh.scale.set(height * this.aspect, height, 1);
  }
}

/** World-space width visible at a given distance from a perspective camera. */
export function visibleWidth(camera: THREE.PerspectiveCamera, distance: number) {
  const h = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * distance;
  return h * camera.aspect;
}
