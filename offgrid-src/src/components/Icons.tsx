const base = { width: 20, height: 20, viewBox: '0 0 20 20', fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, 'aria-hidden': true } as const;
export const SearchIcon = () => (
  <svg {...base}><circle cx="8.6" cy="8.6" r="5.6" /><path d="M12.8 12.8 17.5 17.5" /></svg>
);
export const CloseIcon = () => (
  <svg {...base}><path d="M4 4l12 12M16 4 4 16" /></svg>
);
export const MinusIcon = () => (
  <svg {...base} width={14} height={14}><path d="M4 10h12" /></svg>
);
export const PlusIcon = () => (
  <svg {...base} width={14} height={14}><path d="M4 10h12M10 4v12" /></svg>
);
export const ArrowIcon = ({ dir = 'right' }: { dir?: 'left' | 'right' }) => (
  <svg {...base} style={dir === 'left' ? { transform: 'scaleX(-1)' } : undefined}><path d="M3 10h13M11 5l5 5-5 5" /></svg>
);
