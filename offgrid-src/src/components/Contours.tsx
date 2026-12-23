import { useEffect, useMemo, useRef } from 'react';
import { contours, CONTOUR_H, CONTOUR_W } from '../lib/contours';
import { isReduced } from '../lib/motion';

// A contour map that lies almost invisible under a section and comes up
// around the pointer, the way a map does under a torch.
export function Contours({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const lines = useMemo(() => contours(), []);

  useEffect(() => {
    const el = ref.current;
    const host = el?.parentElement;
    if (!el || !host) return;
    let raf = 0;
    let tx = 0.7, ty = 0.4, x = tx, y = ty, lit = 0, target = 0;
    const paint = () => {
      x += (tx - x) * 0.12;
      y += (ty - y) * 0.12;
      lit += (target - lit) * 0.08;
      el.style.setProperty('--mx', (x * 100).toFixed(2) + '%');
      el.style.setProperty('--my', (y * 100).toFixed(2) + '%');
      el.style.setProperty('--lit', lit.toFixed(3));
      const moving = Math.abs(tx - x) + Math.abs(ty - y) > 0.0006 || Math.abs(target - lit) > 0.004;
      raf = moving ? requestAnimationFrame(paint) : 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const r = host.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width;
      ty = (e.clientY - r.top) / r.height;
      target = 1;
      kick();
    };
    const leave = () => {
      target = 0;
      kick();
    };
    if (isReduced()) {
      el.style.setProperty('--lit', '0');
      return;
    }
    host.addEventListener('pointermove', move);
    host.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', leave);
    };
  }, []);

  const svg = (cls: string) => (
    <svg className={cls} viewBox={`0 0 ${CONTOUR_W} ${CONTOUR_H}`} preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor">
      {lines.map((l, i) => (
        <path key={i} d={l.d} className={l.index ? 'index' : ''} vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );

  return (
    <div ref={ref} className={`contours ${className}`} aria-hidden="true">
      {svg('contours-base')}
      {svg('contours-lit')}
    </div>
  );
}
