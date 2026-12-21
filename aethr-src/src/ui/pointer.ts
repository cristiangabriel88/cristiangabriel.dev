/** One shared pointer, normalised, with a little velocity for effects. */
export const pointer = {
  x: 0.5,
  y: 0.5,
  nx: 0,
  ny: 0,
  px: 0,
  py: 0,
  vx: 0,
  vy: 0,
  down: false,
  fine: matchMedia('(pointer: fine)').matches,
};

let lastT = performance.now();
window.addEventListener(
  'pointermove',
  (e) => {
    const now = performance.now();
    const dt = Math.max(1, now - lastT);
    lastT = now;
    pointer.vx = (e.clientX - pointer.px) / dt;
    pointer.vy = (e.clientY - pointer.py) / dt;
    pointer.px = e.clientX;
    pointer.py = e.clientY;
    pointer.x = e.clientX / window.innerWidth;
    pointer.y = e.clientY / window.innerHeight;
    pointer.nx = pointer.x * 2 - 1;
    pointer.ny = pointer.y * 2 - 1;
  },
  { passive: true },
);
window.addEventListener('pointerdown', () => (pointer.down = true), { passive: true });
window.addEventListener('pointerup', () => (pointer.down = false), { passive: true });
