import * as THREE from 'three';
import gsap from 'gsap';
import type Lenis from 'lenis';
import { Stage } from '../gl/stage';
import type { ObjectRoom } from '../gl/scenes/collection';
import { Turntable } from './turntable';
import { preselect } from './chrome';

interface Product {
  no: string;
  name: string;
  lede: string;
  story: string[];
  materials: Array<[string, string]>; // swatch class, text
  size: { w: number; h: number; label: string };
  edition: string;
  next: string;
}

const PRODUCTS: Record<string, Product> = {
  lumen: {
    no: 'No. 01, 2023',
    name: 'Lumen',
    lede: 'A lamp that does not light the room. It lights the glass, and lets the glass decide where the light goes.',
    story: [
      'Seven panes of low-iron glass are cast one at a time into sand moulds, so no two share a curve. They hang around a single filament at angles found by eye over a winter, with the lamp on.',
      'Stand to one side and Lumen is almost dark. Step to the other and the panes fold the filament into lines, bands and, at one point only, a full spectrum on the wall.',
    ],
    materials: [
      ['sw--glass', 'Low-iron cast glass, seven panes, 9 to 16 mm'],
      ['sw--champagne', 'Filament, hand-wound, 2,700 K, dimmable'],
      ['sw--titanium', 'Stem and foot, brushed titanium'],
    ],
    size: { w: 58, h: 142, label: '142 × 58 × 46 cm. Drawn against a standing height of 175 cm.' },
    edition: 'Edition of 8. Three remain. Signed and numbered under the foot.',
    next: 'resonance',
  },
  resonance: {
    no: 'No. 02, 2024',
    name: 'Resonance',
    lede: 'Ninety-six steel strings held between two titanium rings. Run a hand across them and the room answers.',
    story: [
      'Each string is drawn to 410 newtons and tuned by hand to one of five notes, repeated around the rings. However you touch it, it cannot play a wrong chord.',
      'The rings are turned from solid titanium and brushed in one direction only, so the highlights travel around the frame as you move, like a held note.',
    ],
    materials: [
      ['sw--titanium', 'Frame, grade 5 titanium, brushed'],
      ['sw--steel', 'Strings, 96, music wire, 0.6 mm'],
    ],
    size: { w: 128, h: 180, label: 'Ø 120 × 180 cm. Drawn against a standing height of 175 cm.' },
    edition: 'Edition of 6. One remains. Delivered and tuned in place by the studio.',
    next: 'vessel',
  },
  vessel: {
    no: 'No. 03, 2025',
    name: 'Vessel',
    lede: 'Poured once and never touched again. The colour is a film of metal oxide a few hundred nanometres thick, and it changes as you walk around it.',
    story: [
      'Borosilicate is poured into a turning mould and left to find its own wall. While it is still hot, a metal vapour settles on the surface and becomes a film thinner than a soap bubble.',
      'There is no pigment. What you see as colour is light interfering with itself in that film, which is why Vessel is gold from one side and a cold violet from the other.',
    ],
    materials: [
      ['sw--glass', 'Borosilicate glass, poured, wall 9 to 14 mm'],
      ['sw--film', 'Oxide film, 200 to 900 nm'],
    ],
    size: { w: 31, h: 38, label: '38 × 31 cm, 9.4 kg. Drawn against a standing height of 175 cm.' },
    edition: 'Edition of 12. Five remain. Each one is a separate pour.',
    next: 'eclipse',
  },
  eclipse: {
    no: 'No. 04, 2026',
    name: 'Eclipse',
    lede: 'Two forms that never touch. One swallows light, one returns it. Once in every eleven-minute turn, their shadows become one.',
    story: [
      'A disc of black ceramic, fired to the depth of obsidian, turns one way. A crescent of mirror-polished steel turns the other. A motor you cannot hear moves both.',
      'For most of the cycle, the wall carries two shadows that drift and overlap. For about twenty seconds, they align, and a thin ring of light appears around a single dark circle.',
    ],
    materials: [
      ['sw--obsidian', 'Disc, black ceramic, obsidian finish'],
      ['sw--steel', 'Crescent, stainless steel, mirror polish'],
      ['sw--titanium', 'Pivot, silent motor, 11-minute cycle'],
    ],
    size: { w: 210, h: 210, label: '210 × 210 cm, wall-mounted. Drawn against a standing height of 175 cm.' },
    edition: 'Edition of 4. Two remain. Installed by the studio.',
    next: 'lumen',
  },
};

/** A measured drawing: the object's outline next to a 175 cm figure, to scale. */
function scaleDrawing(p: Product) {
  const H = 240; // cm drawn into the box
  const k = 200 / Math.max(H, p.size.h + 20);
  const fig = 175 * k;
  const ow = p.size.w * k;
  const oh = p.size.h * k;
  const base = 210;
  return `<svg viewBox="0 0 320 220" aria-hidden="true">
    <g fill="none" stroke="currentColor" stroke-width="0.8">
      <line x1="0" y1="${base}" x2="320" y2="${base}" opacity=".35"/>
      <g opacity=".55">
        <line x1="40" y1="${base - fig}" x2="40" y2="${base}"/>
        ${Array.from({ length: 8 }, (_, i) => `<line x1="${i % 2 ? 36 : 32}" y1="${base - (fig * i) / 7}" x2="40" y2="${base - (fig * i) / 7}"/>`).join('')}
      </g>
      <rect x="${120}" y="${base - oh}" width="${ow}" height="${oh}" stroke-dasharray="2 3"/>
      <line x1="${120 + ow + 14}" y1="${base - oh}" x2="${120 + ow + 14}" y2="${base}" opacity=".6"/>
      <line x1="${120 + ow + 10}" y1="${base - oh}" x2="${120 + ow + 18}" y2="${base - oh}" opacity=".6"/>
      <line x1="${120 + ow + 10}" y1="${base}" x2="${120 + ow + 18}" y2="${base}" opacity=".6"/>
    </g>
    <text x="${120 + ow + 22}" y="${base - oh / 2 + 4}" font-size="10" fill="currentColor" font-family="Instrument Sans, sans-serif">${p.size.h} cm</text>
    <text x="46" y="${base - fig + 4}" font-size="10" fill="currentColor" opacity=".6" font-family="Instrument Sans, sans-serif">175 cm</text>
  </svg><figcaption>${p.size.label}</figcaption>`;
}

export function initProduct(stage: Stage, rooms: Record<string, ObjectRoom>, lenis: Lenis | null) {
  const root = document.getElementById('product')!;
  const curtain = root.querySelector<HTMLElement>('.product__curtain')!;
  const sheet = root.querySelector<HTMLElement>('.product__sheet')!;
  const viewer = root.querySelector<HTMLElement>('[data-view="product"]')!;
  const closeBtn = root.querySelector<HTMLButtonElement>('[data-close]')!;
  const q = (k: string) => root.querySelector<HTMLElement>(`[data-p="${k}"]`)!;
  sheet.setAttribute('data-lenis-prevent', '');

  const camera = new THREE.PerspectiveCamera(30, 1, 0.02, 100);
  const turntable = new Turntable(viewer, { zoom: true });
  let room: ObjectRoom | null = null;
  let saved: THREE.Euler | null = null;
  let openKey = '';
  let opener: HTMLElement | null = null;
  let busy = false;

  const view = stage.add({
    name: 'product',
    el: viewer,
    scene: new THREE.Scene(),
    camera,
    enabled: false,
    update: (t, dt) => {
      if (!room) return;
      room.tick?.(t, dt);
      turntable.update(dt);
      const limit = room.key === 'eclipse' ? 0.75 : Infinity;
      if (Math.abs(turntable.yaw) > limit) turntable.yaw = Math.sign(turntable.yaw) * limit;
      room.object.rotation.set(saved!.x + turntable.pitch * 0.3, (saved!.y || 0) + turntable.yaw, saved!.z);
      const narrow = stage.width < 760;
      const d = room.productDistance * (narrow ? 1.25 : 1) * (1 - turntable.zoom * 0.62);
      camera.position.set(room.productTarget.x, room.productTarget.y + 0.25 * (1 - turntable.zoom), room.productTarget.z + d);
      camera.lookAt(room.productTarget);
    },
  });

  const fill = (key: string) => {
    const p = PRODUCTS[key];
    q('no').textContent = p.no;
    q('name').textContent = p.name;
    q('lede').textContent = p.lede;
    q('story').innerHTML = p.story.map((s) => `<p>${s}</p>`).join('');
    q('materials').innerHTML = p.materials.map(([sw, txt]) => `<li><span class="sw ${sw}" aria-hidden="true"></span>${txt}</li>`).join('');
    q('scale').innerHTML = scaleDrawing(p);
    q('edition').textContent = p.edition;
    const next = PRODUCTS[p.next];
    const n = q('next') as HTMLAnchorElement;
    n.href = `#/object/${p.next}`;
    n.innerHTML = `Next object<strong>${next.name}</strong>`;
    (q('request') as HTMLAnchorElement).onclick = (e) => {
      e.preventDefault();
      preselect(p.name);
      close(true).then(() => {
        const target = document.getElementById('studio');
        if (target) lenis ? lenis.scrollTo(target, { duration: 2.2 }) : target.scrollIntoView();
        setTimeout(() => document.getElementById('f-name')?.focus({ preventScroll: true }), 2300);
      });
    };
  };

  const attach = (key: string) => {
    if (room) {
      room.object.rotation.copy(saved!);
      room.setProductMode(false);
    }
    room = rooms[key];
    saved = room.object.rotation.clone();
    room.setProductMode(true);
    view.scene = room.scene;
    turntable.reset();
    root.classList.toggle('is-light', room.light);
    root.style.setProperty('--p-bg', room.productBg);
    root.style.setProperty('--p-sheet', room.light ? 'rgba(236, 231, 221, 0.72)' : 'rgba(8, 8, 9, 0.55)');
  };

  const open = async (key: string, fromEl?: HTMLElement | null) => {
    if (!PRODUCTS[key] || busy) return;
    if (openKey) return swap(key);
    busy = true;
    openKey = key;
    opener = (document.activeElement as HTMLElement) || null;
    lenis?.stop();
    fill(key);
    root.hidden = false;
    const r = (fromEl || document.querySelector<HTMLElement>(`[data-view="${key}"]`))?.getBoundingClientRect();
    const W = window.innerWidth;
    const H = window.innerHeight;
    const from = r ? `inset(${Math.max(0, r.top)}px ${Math.max(0, W - r.right)}px ${Math.max(0, H - r.bottom)}px ${Math.max(0, r.left)}px)` : 'inset(50% 50% 50% 50%)';
    gsap.set(curtain, { opacity: 1, clipPath: from });
    gsap.set(sheet, { xPercent: 100 });
    gsap.set(sheet.children, { opacity: 0, y: 20 });
    attach(key);
    await gsap.to(curtain, { clipPath: 'inset(0px 0px 0px 0px)', duration: 1.0, ease: 'expo.inOut' });
    document.documentElement.classList.add('product-open');
    view.enabled = true;
    stage.solo = view;
    document.documentElement.style.setProperty('--page-bg', room!.productBg);
    gsap.to(curtain, { opacity: 0, duration: 0.9, ease: 'power2.out' });
    gsap.to(sheet, { xPercent: 0, duration: 1.1, ease: 'expo.out' });
    gsap.to(sheet.children, { opacity: 1, y: 0, duration: 1.0, ease: 'power3.out', stagger: 0.05, delay: 0.25 });
    closeBtn.focus({ preventScroll: true });
    busy = false;
  };

  const swap = async (key: string) => {
    if (busy || key === openKey) return;
    busy = true;
    await gsap.to(curtain, { opacity: 1, duration: 0.5, ease: 'power2.in' });
    await gsap.to(sheet.children, { opacity: 0, duration: 0.2 });
    openKey = key;
    fill(key);
    attach(key);
    document.documentElement.style.setProperty('--page-bg', room!.productBg);
    sheet.scrollTop = 0;
    gsap.to(curtain, { opacity: 0, duration: 0.8, ease: 'power2.out' });
    gsap.fromTo(sheet.children, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.04 });
    closeBtn.focus({ preventScroll: true });
    busy = false;
  };

  const close = async (quiet = false) => {
    if (!openKey || busy) return;
    busy = true;
    const key = openKey;
    await Promise.all([gsap.to(curtain, { opacity: 1, duration: 0.45, ease: 'power2.in' }), gsap.to(sheet, { xPercent: 100, duration: 0.6, ease: 'power3.in' })]);
    view.enabled = false;
    stage.solo = null;
    if (room) {
      room.object.rotation.copy(saved!);
      room.setProductMode(false);
    }
    room = null;
    document.documentElement.classList.remove('product-open');
    const target = document.querySelector<HTMLElement>(`[data-view="${key}"]`);
    const sec = target?.closest<HTMLElement>('[data-bg]');
    if (sec) document.documentElement.style.setProperty('--page-bg', sec.dataset.bg!);
    const r = target?.getBoundingClientRect();
    const W = window.innerWidth;
    const H = window.innerHeight;
    const to = r && r.bottom > 0 && r.top < H ? `inset(${Math.max(0, r.top)}px ${Math.max(0, W - r.right)}px ${Math.max(0, H - r.bottom)}px ${Math.max(0, r.left)}px)` : 'inset(50% 0% 50% 0%)';
    await gsap.to(curtain, { clipPath: to, duration: 0.9, ease: 'expo.inOut' });
    root.hidden = true;
    openKey = '';
    lenis?.start();
    if (!quiet) opener?.focus({ preventScroll: true });
    busy = false;
  };

  // routing: #/object/<key>, with the back button doing what it should
  const route = () => {
    const m = location.hash.match(/^#\/object\/(\w+)/);
    if (m && PRODUCTS[m[1]]) open(m[1]);
    else if (openKey) close();
  };
  window.addEventListener('popstate', route);
  window.addEventListener('hashchange', route);

  document.addEventListener('click', (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-open]');
    if (!t) return;
    e.preventDefault();
    const key = t.dataset.open!;
    const src = document.querySelector<HTMLElement>(`[data-view="${key}"]`);
    history.pushState({ product: key }, '', `#/object/${key}`);
    open(key, src);
  });
  root.addEventListener('click', (e) => {
    const n = (e.target as HTMLElement).closest<HTMLAnchorElement>('[data-p="next"]');
    if (!n) return;
    e.preventDefault();
    const key = n.getAttribute('href')!.split('/').pop()!;
    history.replaceState({ product: key }, '', `#/object/${key}`);
    swap(key);
  });
  const requestClose = () => {
    if (history.state?.product) history.back();
    else {
      history.replaceState(null, '', location.pathname + '#collection');
      close();
    }
  };
  closeBtn.addEventListener('click', requestClose);
  document.addEventListener('keydown', (e) => {
    if (!openKey) return;
    if (e.key === 'Escape') requestClose();
    if (e.key === 'Tab') {
      const f = Array.from(root.querySelectorAll<HTMLElement>('button, a[href]'));
      const i = f.indexOf(document.activeElement as HTMLElement);
      if (e.shiftKey && i <= 0) {
        e.preventDefault();
        f[f.length - 1].focus();
      } else if (!e.shiftKey && i === f.length - 1) {
        e.preventDefault();
        f[0].focus();
      }
    }
  });

  return { route };
}
