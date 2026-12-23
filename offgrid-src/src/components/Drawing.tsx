import { useEffect, useRef, type ReactNode } from 'react';

// Original elevation drawings of the six pieces, on one shared sheet size
// (400 x 500 units) so they sit together as a set. `dim` strokes are the
// lighter construction lines; `.dims` holds measurements.
type Sheet = { body: ReactNode; dims: ReactNode };

const H = ({ x, y1, y2, label }: { x: number; y1: number; y2: number; label: string }) => (
  <g className="dim-line">
    <path d={`M${x} ${y1}V${y2}M${x - 5} ${y1}h10M${x - 5} ${y2}h10`} />
    <text x={x - 10} y={(y1 + y2) / 2} textAnchor="middle" transform={`rotate(-90 ${x - 10} ${(y1 + y2) / 2})`}>{label}</text>
  </g>
);
const W = ({ y, x1, x2, label }: { y: number; x1: number; x2: number; label: string }) => (
  <g className="dim-line">
    <path d={`M${x1} ${y}H${x2}M${x1} ${y - 5}v10M${x2} ${y - 5}v10`} />
    <text x={(x1 + x2) / 2} y={y + 18} textAnchor="middle">{label}</text>
  </g>
);

const SHEETS: Record<string, Sheet> = {
  'ridge-28': {
    body: (
      <>
        {/* shoulder straps, seen behind the body */}
        <path className="dim" d="M126 100Q92 84 86 140L80 262M274 100q34-16 40 40l6 122" />
        {/* grab handle */}
        <path d="M178 92q22-30 44 0" />
        {/* roll top */}
        <rect x="104" y="92" width="192" height="30" rx="15" />
        <path className="dim" d="M124 102h152M124 112h152" />
        {/* body */}
        <path d="M112 122 104 400q0 40 40 40h112q40 0 40-40l-8-278" />
        {/* side buckles for the roll */}
        <path d="M108 122l-4 44M292 122l4 44" />
        <rect x="97" y="166" width="12" height="16" rx="2" />
        <rect x="291" y="166" width="12" height="16" rx="2" />
        {/* centre strap and hook */}
        <path d="M194 122v126M206 122v126" />
        <rect x="187" y="248" width="26" height="16" rx="3" />
        {/* front pocket */}
        <rect x="130" y="276" width="140" height="126" rx="12" />
        <path className="dash" d="M130 298h140" />
        <path d="M252 294v10" />
        {/* lash points */}
        <path className="dim" d="M116 200h10M116 222h10M116 244h10M274 200h10M274 222h10M274 244h10" />
        {/* side pockets */}
        <path d="M105 318q-20 6-17 74 2 30 20 38M295 318q20 6 17 74-2 30-20 38" />
        {/* base loops */}
        <path d="M150 440v10h16v-10M234 440v10h16v-10" />
      </>
    ),
    dims: (
      <>
        <H x={52} y1={92} y2={440} label="52 cm" />
        <W y={470} x1={104} x2={296} label="29 cm" />
      </>
    ),
  },
  'shelter-02': {
    body: (
      <>
        <path className="dash" d="M14 392h372" />
        {/* fly */}
        <path d="M44 392q14-112 112-170 96-56 152 16 36 48 52 154z" />
        {/* poles */}
        <path className="dim" d="M70 392Q168 150 300 392M112 392q40-190 138-196 76 0 96 196" />
        {/* door */}
        <path d="M136 392q16-96 74-158l26 158" />
        <path className="dash" d="M150 392q14-80 60-136" />
        <path d="M228 300l12 4" />
        {/* vent */}
        <path d="M236 196l26-10 8 16" />
        {/* guylines and stakes */}
        <path className="dim" d="M58 316 20 392M350 316l34 76" />
        <path d="M16 384l10 12M388 384l-10 12M40 384l8 12M364 384l-8 12" />
      </>
    ),
    dims: (
      <>
        <W y={418} x1={44} x2={360} label="225 cm" />
        <H x={388} y1={186} y2={392} label="98 cm" />
      </>
    ),
  },
  'ember-01': {
    body: (
      <>
        {/* pot */}
        <rect x="190" y="118" width="20" height="14" rx="3" />
        <rect x="122" y="132" width="156" height="12" rx="6" />
        <path d="M126 144v102q0 12 12 12h124q12 0 12-12V144" />
        <path className="dim" d="M134 186h12M134 208h8M134 230h12" />
        <path className="dim" d="M140 246v12M152 246v12M164 246v12M176 246v12M188 246v12M200 246v12M212 246v12M224 246v12M236 246v12M248 246v12M260 246v12" />
        {/* folding handle */}
        <path d="M274 166h34q12 0 12 12v44q0 12-12 12h-34" />
        {/* pot supports */}
        <path d="M160 288l-40-28M240 288l40-28M200 288v-28" />
        {/* burner head */}
        <path d="M172 312l-12-24h80l-12 24z" />
        <path className="dim" d="M176 294v8M188 294v8M200 294v8M212 294v8M224 294v8" />
        {/* valve and control wire */}
        <rect x="182" y="312" width="36" height="24" rx="3" />
        <path d="M218 324h44" />
        <circle cx="269" cy="324" r="7" />
        {/* canister */}
        <rect x="188" y="336" width="24" height="16" />
        <path d="M140 446v-66q0-24 30-28h60q30 4 30 28v66z" />
        <path className="dim" d="M140 436h120M140 392h120" />
      </>
    ),
    dims: (
      <>
        <H x={84} y1={118} y2={336} label="16 cm, packed 11" />
        <W y={470} x1={126} x2={274} label="11.5 cm" />
      </>
    ),
  },
  element: {
    body: (
      <>
        {/* carry loop */}
        <path d="M184 96q16-30 32 0" />
        {/* cap */}
        <rect x="172" y="96" width="56" height="44" rx="6" />
        <path className="dim" d="M182 104v28M191 104v28M200 104v28M209 104v28M218 104v28" />
        {/* shoulder and body */}
        <path d="M176 140q-26 10-26 50v238q0 18 18 18h64q18 0 18-18V190q0-40-26-50" />
        <path className="dim" d="M150 204h100M150 420h100" />
        {/* fill mark */}
        <path className="dim" d="M236 236v150" />
      </>
    ),
    dims: (
      <>
        <H x={104} y1={96} y2={446} label="26.5 cm" />
        <W y={470} x1={150} x2={250} label="7.6 cm" />
      </>
    ),
  },
  halo: {
    body: (
      <>
        {/* bail */}
        <path d="M150 202q50-130 100 0" />
        <circle cx="150" cy="206" r="4" />
        <circle cx="250" cy="206" r="4" />
        {/* cap */}
        <rect x="138" y="196" width="124" height="24" rx="8" />
        {/* diffuser */}
        <path d="M148 220v148M252 220v148" />
        <path className="dim" d="M166 220v148M183 220v148M200 220v148M217 220v148M234 220v148" />
        {/* base */}
        <rect x="134" y="368" width="132" height="62" rx="12" />
        <circle cx="200" cy="399" r="13" />
        <path d="M200 386v8" />
        <path className="dim" d="M150 399h20M230 399h20" />
        <path d="M152 430v6h20v-6M228 430v6h20v-6" />
      </>
    ),
    dims: (
      <>
        <H x={96} y1={196} y2={436} label="17 cm" />
        <W y={470} x1={134} x2={266} label="9.4 cm" />
      </>
    ),
  },
  drift: {
    body: (
      <>
        {/* collar */}
        <path d="M166 100q34-18 68 0" />
        <path d="M166 100q34 22 68 0" />
        {/* body and sleeves */}
        <path d="M166 100l-10 14-56 26-38 196 38 10 16-134-2 222h172l-2-222 16 134 38-10-38-196-56-26-10-14" />
        {/* zip */}
        <path d="M200 112v322" />
        <path d="M196 128h8" />
        {/* baffles */}
        <path className="dim" d="M110 150q90 14 180 0M116 190h168M114 228h172M114 266h172M114 304h172M114 342h172M114 380h172M114 418h172" />
        <path className="dim" d="M96 176l24 6M88 216l28 6M80 256l32 7M72 296l34 7M304 176l-24 6M312 216l-28 6M320 256l-32 7M328 296l-34 7" />
        {/* pockets */}
        <path d="M140 326l16 54M260 326l-16 54" />
      </>
    ),
    dims: (
      <>
        <H x={40} y1={100} y2={434} label="72 cm back" />
        <W y={470} x1={114} x2={286} label="56 cm chest, size M" />
      </>
    ),
  },
};

export function Drawing({ slug, dims = false, className = '' }: { slug: string; dims?: boolean; className?: string }) {
  const s = SHEETS[slug];
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    ref.current?.querySelectorAll('.drawing-body > :not(.dash)').forEach((el) => el.setAttribute('pathLength', '1'));
  }, [slug]);
  if (!s) return null;
  return (
    <svg ref={ref} className={`drawing ${className}`} viewBox="0 0 400 500" aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <g className="drawing-body">{s.body}</g>
      {dims && <g className="drawing-dims">{s.dims}</g>}
    </svg>
  );
}
