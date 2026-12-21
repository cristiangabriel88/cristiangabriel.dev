/**
 * Drag-to-turn with momentum. The object keeps the speed you gave it and
 * slows like something heavy on a bearing, then settles into a slow idle.
 */
export class Turntable {
  yaw = 0;
  pitch = 0;
  zoom = 0; // 0..1
  private vy = 0;
  private vp = 0;
  private dragging = false;
  private lastX = 0;
  private lastY = 0;
  private targetZoom = 0;
  idle = 0.08;
  pitchLimit = 0.5;
  enabled = true;

  constructor(el: HTMLElement, opts: { zoom?: boolean } = {}) {
    el.style.touchAction = opts.zoom ? 'none' : 'pan-y';
    el.addEventListener('pointerdown', (e) => {
      if (!this.enabled) return;
      this.dragging = true;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
      el.setPointerCapture(e.pointerId);
      document.documentElement.classList.add('is-dragging');
    });
    el.addEventListener('pointermove', (e) => {
      if (!this.dragging) return;
      const dx = e.clientX - this.lastX;
      const dy = e.clientY - this.lastY;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
      this.vy = dx * 0.0065;
      this.vp = dy * 0.004;
      this.yaw += this.vy;
      this.pitch = Math.max(-this.pitchLimit, Math.min(this.pitchLimit, this.pitch + this.vp));
    });
    const end = () => {
      this.dragging = false;
      document.documentElement.classList.remove('is-dragging');
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    if (opts.zoom) {
      el.addEventListener(
        'wheel',
        (e) => {
          if (!this.enabled) return;
          e.preventDefault();
          e.stopPropagation();
          this.targetZoom = Math.max(0, Math.min(1, this.targetZoom + e.deltaY * -0.0012));
        },
        { passive: false },
      );
      // pinch
      const pts = new Map<number, { x: number; y: number }>();
      let startDist = 0;
      let startZoom = 0;
      el.addEventListener('pointerdown', (e) => {
        pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pts.size === 2) {
          const [a, b] = [...pts.values()];
          startDist = Math.hypot(a.x - b.x, a.y - b.y);
          startZoom = this.targetZoom;
        }
      });
      el.addEventListener('pointermove', (e) => {
        if (!pts.has(e.pointerId)) return;
        pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pts.size === 2 && startDist > 0) {
          const [a, b] = [...pts.values()];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          this.targetZoom = Math.max(0, Math.min(1, startZoom + (d - startDist) / 300));
        }
      });
      const drop = (e: PointerEvent) => {
        pts.delete(e.pointerId);
        startDist = 0;
      };
      el.addEventListener('pointerup', drop);
      el.addEventListener('pointercancel', drop);
    }
  }

  reset() {
    this.yaw = this.pitch = this.vy = this.vp = 0;
    this.zoom = this.targetZoom = 0;
  }

  update(dt: number) {
    if (!this.dragging) {
      this.vy *= Math.exp(-dt * 2.2);
      this.vp *= Math.exp(-dt * 4);
      this.yaw += this.vy + this.idle * dt;
      this.pitch += (0 - this.pitch) * (1 - Math.exp(-dt * 0.8));
    }
    this.zoom += (this.targetZoom - this.zoom) * (1 - Math.exp(-dt * 6));
  }
}
