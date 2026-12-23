// The OFFGRID wordmark: seven letters drawn as single strokes on a shared
// cap height. The O is a ring left open, a circuit that was never closed.
export function Wordmark({ className = '', title = 'OFFGRID' }: { className?: string; title?: string }) {
  return (
    <svg className={`wordmark ${className}`} viewBox="-2 -2 132 24" role="img" aria-label={title} fill="none" stroke="currentColor" strokeWidth="3.3" strokeLinecap="butt" strokeLinejoin="miter">
      <path d="M18.19 4.26A10 10 0 1 1 15.74 1.81" />
      <path d="M26 20V0h12M26 9.7h10" />
      <path d="M44 20V0h12M44 9.7h10" />
      <path d="M77.66 3.57A10 10 0 1 0 80 10h-9" />
      <path d="M86 20V0h7.5a5.4 5.4 0 0 1 0 10.8H86M93 10.8l6.6 9.2" />
      <path d="M106 0v20" />
      <path d="M112 0h6a10 10 0 0 1 0 20h-6z" />
    </svg>
  );
}

export function Ring({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="-2 -2 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3.3">
      <path d="M18.19 4.26A10 10 0 1 1 15.74 1.81" />
    </svg>
  );
}
