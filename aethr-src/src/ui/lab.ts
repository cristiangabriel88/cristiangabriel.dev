import gsap from 'gsap';
import type { MatKey } from '../gl/materials';
import { sound } from './sound';

const INFO: Record<MatKey, { name: string; text: string; data: Array<[string, string]> }> = {
  glass: {
    name: 'Optical glass',
    text: 'Bends light rather than returning it. At this thickness the edges split white into its spectrum.',
    data: [
      ['Refractive index', '1.517'],
      ['Abbe number', '64.2'],
      ['Density', '2.51 g/cm³'],
    ],
  },
  titanium: {
    name: 'Brushed titanium',
    text: 'Every pass of the abrasive leaves a groove. Highlights stretch across the grain instead of sitting on it.',
    data: [
      ['Alloy', 'Grade 5, Ti-6Al-4V'],
      ['Density', '4.43 g/cm³'],
      ['Thermal conductivity', '6.7 W/m·K'],
    ],
  },
  obsidian: {
    name: 'Obsidian',
    text: 'Volcanic glass that cooled too fast to crystallise. Black at a glance, a deep mirror up close, with the ripples of the way it fractured.',
    data: [
      ['Refractive index', '1.49'],
      ['Hardness', '5.5 Mohs'],
      ['Density', '2.4 g/cm³'],
    ],
  },
  porcelain: {
    name: 'Porcelain',
    text: 'Fired at 1,300 °C until the clay turns to glass inside. Light enters it, softens, and leaves a little warmer.',
    data: [
      ['Firing', '1,300 °C'],
      ['Water absorption', 'under 0.5 %'],
      ['Density', '2.4 g/cm³'],
    ],
  },
};

export function initLabUI(lab: {
  state: { azimuth: number; elevation: number; focal: number };
  setMaterial: (k: MatKey) => void;
}) {
  const group = document.querySelector<HTMLElement>('.lab__selector')!;
  const buttons = Array.from(group.querySelectorAll<HTMLButtonElement>('[data-mat]'));
  const glide = group.querySelector<HTMLElement>('.lab__selector-glide')!;
  const nameEl = document.querySelector<HTMLElement>('[data-mat-name]')!;
  const textEl = document.querySelector<HTMLElement>('[data-mat-text]')!;
  const dataEl = document.querySelector<HTMLElement>('[data-mat-data]')!;

  const placeGlide = (b: HTMLElement, animate = true) => {
    const props = { x: b.offsetLeft, width: b.offsetWidth };
    if (animate) gsap.to(glide, { ...props, duration: 0.75, ease: 'elastic.out(1, 0.72)' });
    else gsap.set(glide, props);
    // stretch in the direction of travel, like liquid
    if (animate) gsap.fromTo(glide, { scaleY: 0.86 }, { scaleY: 1, duration: 0.6, ease: 'elastic.out(1, 0.5)' });
  };

  const renderInfo = (k: MatKey, animate: boolean) => {
    const info = INFO[k];
    const apply = () => {
      nameEl.textContent = info.name;
      textEl.textContent = info.text;
      dataEl.innerHTML = info.data.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('');
    };
    if (!animate) return apply();
    gsap.to([nameEl, textEl, dataEl], {
      opacity: 0,
      y: -6,
      duration: 0.25,
      stagger: 0.03,
      onComplete: () => {
        apply();
        gsap.fromTo([nameEl, textEl, dataEl], { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.05 });
      },
    });
  };

  const select = (b: HTMLButtonElement, focus = false) => {
    if (b.getAttribute('aria-checked') === 'true') return;
    buttons.forEach((x) => {
      x.setAttribute('aria-checked', String(x === b));
      x.tabIndex = x === b ? 0 : -1;
    });
    if (focus) b.focus();
    placeGlide(b);
    const k = b.dataset.mat as MatKey;
    lab.setMaterial(k);
    renderInfo(k, true);
    sound.tick(1);
    navigator.vibrate?.(8);
  };

  buttons.forEach((b, i) => {
    b.tabIndex = i === 0 ? 0 : -1;
    b.addEventListener('click', () => select(b));
    b.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      select(buttons[(i + d + buttons.length) % buttons.length], true);
    });
  });
  renderInfo('glass', false);
  requestAnimationFrame(() => placeGlide(buttons[0], false));
  window.addEventListener('resize', () => {
    const on = buttons.find((b) => b.getAttribute('aria-checked') === 'true');
    if (on) placeGlide(on, false);
  });

  /* light dial */
  const dial = document.querySelector<HTMLElement>('.lab__dial')!;
  const knob = dial.querySelector<SVGCircleElement>('.lab__dial-knob')!;
  const ticks = dial.querySelector<SVGGElement>('.lab__ticks')!;
  let ticksHtml = '';
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const major = i % 6 === 0;
    const r1 = major ? 46 : 48;
    ticksHtml += `<line class="${major ? 'major' : ''}" x1="${60 + Math.sin(a) * r1}" y1="${60 - Math.cos(a) * r1}" x2="${60 + Math.sin(a) * 52}" y2="${60 - Math.cos(a) * 52}"/>`;
  }
  ticks.innerHTML = ticksHtml;
  let lastDeg = -1;
  const setAz = (deg: number) => {
    deg = ((deg % 360) + 360) % 360;
    lab.state.azimuth = deg;
    const a = (deg * Math.PI) / 180;
    knob.setAttribute('cx', String(60 + Math.sin(a) * 38));
    knob.setAttribute('cy', String(60 - Math.cos(a) * 38));
    dial.setAttribute('aria-valuenow', String(Math.round(deg)));
    dial.setAttribute('aria-valuetext', `Light from ${Math.round(deg)} degrees`);
    const step = Math.round(deg / 15);
    if (step !== lastDeg) {
      if (lastDeg >= 0) sound.tick(0.6 + (step % 2) * 0.1);
      lastDeg = step;
    }
  };
  setAz(lab.state.azimuth);
  const fromPointer = (e: PointerEvent) => {
    const r = dial.getBoundingClientRect();
    const a = Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2)));
    setAz((a * 180) / Math.PI);
  };
  let dragging = false;
  dial.addEventListener('pointerdown', (e) => {
    dragging = true;
    dial.setPointerCapture(e.pointerId);
    fromPointer(e);
  });
  dial.addEventListener('pointermove', (e) => dragging && fromPointer(e));
  dial.addEventListener('pointerup', () => (dragging = false));
  dial.addEventListener('keydown', (e) => {
    const d = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 30, PageDown: -30 }[e.key];
    if (d === undefined) return;
    e.preventDefault();
    setAz(lab.state.azimuth + d);
  });

  /* drag on the form moves the light directly */
  const stage = document.querySelector<HTMLElement>('[data-view="lab"]')!;
  stage.style.pointerEvents = 'auto';
  stage.style.touchAction = 'pan-y';
  let sx = 0;
  let sy = 0;
  let startAz = 0;
  let startEl = 0;
  let down = false;
  stage.addEventListener('pointerdown', (e) => {
    down = true;
    sx = e.clientX;
    sy = e.clientY;
    startAz = lab.state.azimuth;
    startEl = lab.state.elevation;
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', (e) => {
    if (!down) return;
    setAz(startAz + (e.clientX - sx) * 0.45);
    lab.state.elevation = Math.max(-0.2, Math.min(1.3, startEl - (e.clientY - sy) * 0.004));
  });
  stage.addEventListener('pointerup', () => (down = false));
  stage.addEventListener('pointercancel', () => (down = false));

  /* focal length */
  const focal = document.getElementById('focal') as HTMLInputElement;
  const mm = (v: number) => Math.round(35 * Math.pow(180 / 35, v));
  focal.addEventListener('input', () => {
    const v = parseFloat(focal.value);
    lab.state.focal = v;
    focal.setAttribute('aria-valuetext', `${mm(v)} mm`);
  });
}
