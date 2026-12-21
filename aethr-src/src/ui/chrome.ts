import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type Lenis from 'lenis';
import { sound } from './sound';
import { paper } from './paper';

type ScrollTo = (target: string | HTMLElement | number, opts?: { immediate?: boolean }) => void;

/* ------------------------------------------------------------------ */
/* Navigation: active section, theme against what is underneath        */
/* ------------------------------------------------------------------ */
export function initNav(scrollTo: ScrollTo) {
  const nav = document.querySelector<HTMLElement>('[data-nav]')!;
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('.nav__links a'));
  const thumb = document.querySelector<HTMLElement>('.nav__thumb')!;
  let active: HTMLAnchorElement | null = null;

  const moveThumb = (a: HTMLAnchorElement | null) => {
    if (!a) {
      thumb.style.opacity = '0';
      return;
    }
    thumb.style.opacity = '1';
    thumb.style.left = `${a.offsetLeft}px`;
    thumb.style.width = `${a.offsetWidth}px`;
  };
  links.forEach((a) => {
    a.addEventListener('pointerenter', () => moveThumb(a));
    a.addEventListener('focus', () => moveThumb(a));
  });
  nav.querySelector('.nav__links')!.addEventListener('pointerleave', () => moveThumb(active));

  links.forEach((a) => {
    const id = a.getAttribute('href')!.slice(1);
    const section = document.getElementById(id);
    if (!section) return;
    ScrollTrigger.create({
      trigger: section,
      start: 'top 50%',
      end: 'bottom 50%',
      onToggle: (self) => {
        if (self.isActive) {
          links.forEach((l) => {
            l.classList.toggle('is-active', l === a);
            if (l === a) l.setAttribute('aria-current', 'true');
            else l.removeAttribute('aria-current');
          });
          active = a;
          moveThumb(a);
        } else if (active === a) {
          a.classList.remove('is-active');
          a.removeAttribute('aria-current');
          active = null;
          moveThumb(null);
        }
      },
    });
  });

  // theme: read the room under the bar
  document.querySelectorAll<HTMLElement>('[data-theme]').forEach((sec) => {
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 36px',
      end: 'bottom 36px',
      onToggle: (self) => {
        if (self.isActive) nav.classList.toggle('is-light', sec.dataset.theme === 'light');
      },
    });
  });

  // page colour: tied to the scroll position, not to a timed tween. Each
  // room's paper blends into the next across the viewport height around their
  // seam, so however fast the page moves there is never a jump.
  const root = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');
  const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const rooms = [...document.querySelectorAll<HTMLElement>('[data-bg]')].map((el) => ({
    el,
    top: 0,
    bg: hex(el.dataset.bg!),
    fg: hex(el.dataset.theme === 'light' ? '#16150f' : '#e9e4d9'),
    tex: el.hasAttribute('data-paper') ? 1 : 0,
  }));
  // the paper texture of the light rooms: one fixed, screen-sized layer that
  // fades with the colour, instead of a masked layer screens tall that the
  // browser has to re-tile while it scrolls
  const tex = rooms.some((r) => r.tex) ? document.createElement('div') : null;
  if (tex) {
    tex.className = 'paper-tex';
    tex.setAttribute('aria-hidden', 'true');
    tex.style.opacity = '0';
    document.querySelector('.grain')?.before(tex);
  }
  let lastTex = '';
  const measure = () => {
    for (const r of rooms) r.top = r.el.getBoundingClientRect().top + window.scrollY;
  };
  const ease = (a: number, b: number, v: number) => {
    const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  const css = (c: number[]) => `rgb(${c.map((v) => Math.round(v)).join(',')})`;
  let lastBg = '';
  let lastFg = '';
  const paint = () => {
    if (!rooms.length) return;
    if (root.classList.contains('product-open')) {
      // the product page owns the colour; repaint everything once it closes
      lastBg = lastFg = '';
      return;
    }
    const H = window.innerHeight;
    const probe = window.scrollY + H * 0.5;
    const bg = rooms[0].bg.slice();
    const fg = rooms[0].fg.slice();
    let texW = rooms[0].tex;
    for (let i = 1; i < rooms.length; i++) {
      // the colour turns while the seam crosses the middle half of the screen:
      // long enough to read as a fade, short enough never to sit in grey
      const t = ease(rooms[i].top - H * 0.25, rooms[i].top + H * 0.25, probe);
      if (t <= 0) break;
      for (let k = 0; k < 3; k++) {
        bg[k] += (rooms[i].bg[k] - bg[k]) * t;
        fg[k] += (rooms[i].fg[k] - fg[k]) * t;
      }
      texW += (rooms[i].tex - texW) * t;
    }
    for (let k = 0; k < 3; k++) {
      bg[k] = Math.round(bg[k]);
      fg[k] = Math.round(fg[k]);
    }
    paper.r = bg[0] / 255;
    paper.g = bg[1] / 255;
    paper.b = bg[2] / 255;
    if (tex) {
      const o = (Math.round(texW * 100) / 100).toString();
      if (o !== lastTex) tex.style.opacity = lastTex = o;
    }
    const b = css(bg);
    const f = css(fg);
    if (b !== lastBg) {
      lastBg = b;
      root.style.setProperty('--page-bg', b);
      meta?.setAttribute('content', b);
    }
    if (f !== lastFg) {
      lastFg = f;
      document.body.style.color = f;
    }
  };
  // full-bleed rooms paint an opaque scene edge to edge: soften where each
  // one meets its neighbours, so the picture dissolves into the paper
  document.querySelectorAll<HTMLElement>('.view--full').forEach((v) => {
    const sec = v.closest<HTMLElement>('[data-bg]');
    if (!sec || sec.querySelector(':scope > .seam')) return;
    // the seams sit against this room's own edges, never the page's
    if (getComputedStyle(sec).position === 'static') sec.style.position = 'relative';
    for (const side of ['top', 'bottom']) {
      if (side === 'top' && sec.id === 'top') continue; // the page starts here
      const d = document.createElement('div');
      d.className = `seam seam--${side}`;
      d.setAttribute('aria-hidden', 'true');
      sec.appendChild(d);
    }
  });

  measure();
  ScrollTrigger.addEventListener('refresh', () => {
    measure();
    lastBg = lastFg = '';
  });
  // the render loop calls this before drawing; the ticker covers pages
  // without WebGL (a second call in the same frame changes nothing)
  paper.update = paint;
  gsap.ticker.add(paint);

  // in-page links glide with Lenis
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!a) return;
    const href = a.getAttribute('href')!;
    if (href.startsWith('#/') || href === '#') return;
    const target = document.querySelector<HTMLElement>(href);
    if (!target) return;
    e.preventDefault();
    scrollTo(target);
    history.replaceState(null, '', href === '#top' ? location.pathname : href);
  });

  // sound
  const sbtn = document.querySelector<HTMLButtonElement>('[data-sound]')!;
  const label = sbtn.querySelector('.nav__sound-label')!;
  sbtn.addEventListener('click', () => {
    const on = sound.toggle();
    sbtn.setAttribute('aria-pressed', String(on));
    label.textContent = on ? 'Sound on' : 'Sound off';
    if (on) sound.tick(1.2);
  });
}

/* ------------------------------------------------------------------ */
/* Fullscreen menu                                                     */
/* ------------------------------------------------------------------ */
export function initMenu(opts: { lenis: Lenis | null; scrollTo: ScrollTo; previews: () => Promise<Record<string, HTMLCanvasElement>> }) {
  const menu = document.getElementById('menu')!;
  const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]')!;
  const label = toggle.querySelector('.nav__menu-label')!;
  const words = Array.from(menu.querySelectorAll<HTMLElement>('.menu__word'));
  const items = Array.from(menu.querySelectorAll<HTMLAnchorElement>('.menu__list a'));
  const frames = menu.querySelector<HTMLElement>('.menu__frames')!;
  const caption = menu.querySelector<HTMLElement>('.menu__caption')!;
  const foot = menu.querySelector<HTMLElement>('.menu__foot')!;
  const veil = menu.querySelector<HTMLElement>('.menu__veil')!;
  const preview = menu.querySelector<HTMLElement>('.menu__preview')!;
  const disp = document.getElementById('menu-displace-map');
  const captions: Record<string, string> = {
    collection: 'Lumen No. 01, in its room',
    'material-studies': 'The laboratory form, in optical glass',
    philosophy: 'Studio, north wall',
    studio: 'The hall, Katendrecht',
  };
  let open = false;
  let loaded = false;
  let tl: gsap.core.Timeline | null = null;
  let current = '';

  const show = (key: string) => {
    if (key === current) return;
    current = key;
    frames.querySelectorAll('.is-on').forEach((c) => c.classList.remove('is-on'));
    frames.querySelector(`[data-key="${key}"]`)?.classList.add('is-on');
    caption.textContent = captions[key] || '';
    // a ripple of displacement on each change, settling back to still
    if (disp) {
      gsap.fromTo(disp, { attr: { scale: 60 } }, { attr: { scale: 0 }, duration: 1.1, ease: 'power3.out' });
    }
    sound.tick(0.8);
  };

  const ensurePreviews = async () => {
    if (loaded) return;
    loaded = true;
    const shots = await opts.previews();
    Object.entries(shots).forEach(([k, c]) => {
      c.dataset.key = k;
      frames.appendChild(c);
    });
    show(items[0].dataset.preview!);
  };

  const focusables = () => [toggle, ...Array.from(menu.querySelectorAll<HTMLElement>('a[href]'))];

  const setOpen = (v: boolean, restore = true) => {
    if (v === open) return;
    open = v;
    toggle.setAttribute('aria-expanded', String(v));
    label.textContent = v ? 'Close' : 'Menu';
    tl?.kill();
    if (v) {
      menu.hidden = false;
      opts.lenis?.stop();
      ensurePreviews();
      tl = gsap.timeline();
      tl.fromTo(veil, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'power2.out' })
        .fromTo(words, { yPercent: 105, skewY: 4 }, { yPercent: 0, skewY: 0, duration: 1.1, ease: 'expo.out', stagger: 0.07 }, 0.08)
        .fromTo(preview, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.2, ease: 'expo.inOut' }, 0.1)
        .fromTo(foot, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' }, 0.45);
      requestAnimationFrame(() => items[0].focus({ preventScroll: true }));
    } else {
      tl = gsap.timeline({
        onComplete: () => {
          menu.hidden = true;
        },
      });
      tl.to(words, { yPercent: -105, duration: 0.55, ease: 'power3.in', stagger: 0.04 })
        .to([preview, foot], { opacity: 0, duration: 0.4 }, 0)
        .to(veil, { opacity: 0, duration: 0.5, ease: 'power2.inOut' }, 0.25)
        .set([preview, foot], { opacity: 1 });
      opts.lenis?.start();
      if (restore) toggle.focus({ preventScroll: true });
    }
  };

  toggle.addEventListener('click', () => setOpen(!open));
  items.forEach((a) => {
    const k = a.dataset.preview!;
    a.addEventListener('pointerenter', () => show(k));
    a.addEventListener('focus', () => show(k));
    a.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false, false);
      const target = document.querySelector<HTMLElement>(a.getAttribute('href')!);
      if (target) setTimeout(() => opts.scrollTo(target), 250);
    });
  });
  document.addEventListener('keydown', (e) => {
    if (!open) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
    }
    if (e.key === 'Tab') {
      const f = focusables();
      const i = f.indexOf(document.activeElement as HTMLElement);
      if (e.shiftKey && i <= 0) {
        e.preventDefault();
        f[f.length - 1].focus();
      } else if (!e.shiftKey && i === f.length - 1) {
        e.preventDefault();
        f[0].focus();
      }
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const i = items.indexOf(document.activeElement as HTMLAnchorElement);
      if (i >= 0) {
        e.preventDefault();
        items[(i + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length].focus();
      }
    }
  });
  return { close: () => setOpen(false) };
}

/* ------------------------------------------------------------------ */
/* Cursor                                                              */
/* ------------------------------------------------------------------ */
export function initCursor() {
  if (!matchMedia('(pointer: fine)').matches) return;
  const c = document.querySelector<HTMLElement>('.cursor')!;
  const lbl = c.querySelector<HTMLElement>('.cursor__label')!;
  let x = -100;
  let y = -100;
  let tx = -100;
  let ty = -100;
  const loop = () => {
    x += (tx - x) * 0.24;
    y += (ty - y) * 0.24;
    c.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    requestAnimationFrame(loop);
  };
  loop();
  window.addEventListener(
    'pointermove',
    (e) => {
      tx = e.clientX;
      ty = e.clientY;
      c.classList.add('is-on');
      const t = (e.target as HTMLElement).closest<HTMLElement>('[data-cursor]');
      const text = t?.dataset.cursor || '';
      if (lbl.textContent !== text) lbl.textContent = text;
      c.classList.toggle('has-label', !!text);
    },
    { passive: true },
  );
  document.addEventListener('pointerleave', () => c.classList.remove('is-on'));
  window.addEventListener('pointerdown', () => c.classList.add('is-down'));
  window.addEventListener('pointerup', () => c.classList.remove('is-down'));
}

/* ------------------------------------------------------------------ */
/* Direction-aware link light                                          */
/* ------------------------------------------------------------------ */
export function initDirectional() {
  document.querySelectorAll<HTMLElement>('[data-dir]').forEach((el) => {
    const set = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--dir-o', e.clientX - r.left < r.width / 2 ? 'left' : 'right');
    };
    el.addEventListener('pointerenter', set);
    el.addEventListener('pointerleave', set);
  });
}

/* ------------------------------------------------------------------ */
/* Viewing request form: honest about what happens (opens mail)        */
/* ------------------------------------------------------------------ */
export function initForm() {
  const form = document.querySelector<HTMLFormElement>('[data-viewing-form]')!;
  const status = form.querySelector<HTMLElement>('.studio__status')!;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.elements.namedItem('name') as HTMLInputElement;
    const email = form.elements.namedItem('email') as HTMLInputElement;
    const object = form.elements.namedItem('object') as HTMLSelectElement;
    name.removeAttribute('aria-invalid');
    email.removeAttribute('aria-invalid');
    if (!name.value.trim()) {
      name.setAttribute('aria-invalid', 'true');
      status.textContent = 'Add your name so we know who to expect.';
      name.focus();
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) {
      email.setAttribute('aria-invalid', 'true');
      status.textContent = 'That email address looks incomplete. Check it and try again.';
      email.focus();
      return;
    }
    const body = `Hello,\n\nI would like to request a private viewing.\n\nName: ${name.value.trim()}\nEmail: ${email.value.trim()}\nObject: ${object.value}\n`;
    window.location.href = `mailto:hello@aethr.studio?subject=${encodeURIComponent('Private viewing request')}&body=${encodeURIComponent(body)}`;
    status.textContent = 'Your mail app is opening with the request filled in. Send it and we will reply within two working days.';
    sound.tick(1.4);
  });
}

/** Preselect an object in the form (from the product page). */
export function preselect(objectName: string) {
  const sel = document.getElementById('f-object') as HTMLSelectElement | null;
  if (!sel) return;
  const opt = Array.from(sel.options).find((o) => o.value.startsWith(objectName));
  if (opt) sel.value = opt.value;
}
