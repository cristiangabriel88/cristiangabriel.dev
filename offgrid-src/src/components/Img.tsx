import { useEffect, useRef, useState, type CSSProperties } from 'react';
import manifest from '../data/images.json';

type Entry = { w: number; h: number; color: string; widths: number[] };
const images = manifest as Record<string, Entry>;

export const meta = (key: string): Entry | undefined => images[key];

export const src = (key: string, width?: number) => {
  const e = images[key];
  if (!e) return '';
  const w = width && e.widths.includes(width) ? width : e.widths[e.widths.length - 1];
  return `img/${key}-${w}.webp`;
};

type Props = {
  k: string;
  alt: string;
  sizes?: string;
  eager?: boolean;
  className?: string;
  style?: CSSProperties;
  position?: string;
  fill?: boolean;
  ratio?: string | false;
};

// Responsive, lazy by default, fades in over its own average colour.
export function Img({ k, alt, sizes = '100vw', eager, className = '', style, position, fill, ratio }: Props) {
  const e = images[k];
  const ref = useRef<HTMLImageElement>(null);
  const [inn, setIn] = useState(false);
  useEffect(() => {
    setIn(false);
    const el = ref.current;
    if (el && el.complete && el.naturalWidth > 0) setIn(true);
  }, [k]);
  if (!e) return null;
  const srcSet = e.widths.map((w) => `img/${k}-${w}.webp ${w}w`).join(', ');
  const box: CSSProperties = { ['--ph' as string]: e.color, ...style };
  if (!fill && ratio !== false) box.aspectRatio = ratio ?? `${e.w} / ${e.h}`;
  return (
    <div className={`img ${fill ? 'fill' : ''} ${inn ? 'is-in' : ''} ${className}`} style={box}>
      <img
        ref={ref}
        src={src(k, e.widths[Math.min(1, e.widths.length - 1)])}
        srcSet={srcSet}
        sizes={sizes}
        alt={alt}
        width={e.w}
        height={e.h}
        loading={eager ? 'eager' : 'lazy'}
        decoding={eager ? 'sync' : 'async'}
        fetchPriority={eager ? 'high' : undefined}
        onLoad={(ev) => {
          // Decode off the main thread before the first paint, so a photograph arriving
          // mid-scroll never costs a frame.
          const im = ev.currentTarget;
          if (im.decode) im.decode().then(() => setIn(true), () => setIn(true));
          else setIn(true);
        }}
        onError={() => setIn(true)}
        style={position ? { objectPosition: position } : undefined}
        draggable={false}
      />
    </div>
  );
}
