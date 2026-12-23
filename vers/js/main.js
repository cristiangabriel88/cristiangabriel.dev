/* ==========================================================================
   VERS (concept) · interactions
   GSAP (ScrollTrigger, SplitText, Flip) + Lenis. Everything degrades to a
   static, fully visible page if the scripts fail to load.
   ========================================================================== */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const I18N = window.VERS_I18N;
  const MENU = window.VERS_MENU || [];
  const hasGSAP = !!(window.gsap && window.ScrollTrigger);
  // Motion is always on, on purpose: the OS / browser "reduce motion" setting is not honoured here.
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const motion = hasGSAP;
  const TZ = 'Europe/Bucharest';
  const OPEN = 7 * 60 + 30, CLOSE = 19 * 60 + 30;

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  let lang = store.get('vers-lang') || 'ro';
  if (!I18N[lang]) lang = 'ro';
  const t = (k) => (I18N[lang] && I18N[lang][k]) || (I18N.ro[k] || '');

  if (!motion) {
    root.classList.remove('is-loading');
    root.classList.add('no-motion');
    const loaderEl = document.querySelector('.loader');
    loaderEl && loaderEl.remove();
  } else {
    root.classList.add('js-motion');
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    window.SplitText && gsap.registerPlugin(SplitText);
    window.Flip && gsap.registerPlugin(Flip);
  }

  /* ------------------------------------------------------------------
     Time helpers (Bucharest)
     ------------------------------------------------------------------ */
  function bucharestNow() {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).reduce((a, p) => (a[p.type] = p.value, a), {});
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return { day: days.indexOf(parts.weekday), minutes: (+parts.hour) * 60 + (+parts.minute) };
  }

  function renderStatus() {
    const el = $('[data-status]');
    if (!el) return;
    const { minutes } = bucharestNow();
    const open = minutes >= OPEN && minutes < CLOSE;
    el.classList.toggle('is-open', open);
    el.classList.toggle('is-closed', !open);
    $('.status__text', el).textContent = t(open ? 'status.open' : 'status.closed');
  }

  function renderHours() {
    const ul = $('[data-hours]');
    if (!ul) return;
    const { day } = bucharestNow();
    const fmt = new Intl.DateTimeFormat(lang === 'ro' ? 'ro-RO' : 'en-GB', { weekday: 'long' });
    // 2024-01-01 was a Monday
    ul.innerHTML = Array.from({ length: 7 }, (_, i) => {
      const name = fmt.format(new Date(Date.UTC(2024, 0, 1 + i, 12)));
      return `<li class="${i === day ? 'is-today' : ''}"><span>${name.charAt(0).toUpperCase() + name.slice(1)}</span><span>07:30–19:30</span></li>`;
    }).join('');
  }

  /* ------------------------------------------------------------------
     Menu
     ------------------------------------------------------------------ */
  let activeCat = 0;
  const tabsEl = $('.menu__tabs');
  const panelEl = $('.menu__panel');

  function renderTabs() {
    if (!tabsEl) return;
    tabsEl.innerHTML = MENU.map((c, i) =>
      `<button type="button" class="tab" role="tab" id="tab-${i}" aria-selected="${i === activeCat}" aria-controls="menu-panel" data-i="${i}">${c.cat[lang]}${i === activeCat ? '<span class="tab__bg"></span>' : ''}</button>`
    ).join('');
    panelEl.id = 'menu-panel';
  }

  function renderPanel(animate) {
    if (!panelEl || !MENU[activeCat]) return;
    const cat = MENU[activeCat];
    panelEl.setAttribute('aria-labelledby', `tab-${activeCat}`);
    panelEl.innerHTML = `<ul class="menu__list">${cat.items.map((it) => {
      const note = it.note && it.note[lang];
      const addon = String(it.price).startsWith('+');
      return `<li class="menu__item"><span class="menu__name">${it.name}${note ? `<small>${note}</small>` : ''}</span><span class="menu__dots"></span><span class="menu__price${addon ? ' is-addon' : ''}">${it.price}</span></li>`;
    }).join('')}</ul>`;
    if (animate && motion) {
      gsap.from($$('.menu__item', panelEl), { y: 24, opacity: 0, duration: .7, ease: 'expo.out', stagger: .035 });
    }
  }

  function setCat(i) {
    if (i === activeCat) return;
    const prevBg = $('.tab__bg', tabsEl);
    const state = motion && window.Flip && prevBg ? Flip.getState(prevBg) : null;
    activeCat = i;
    $$('.tab', tabsEl).forEach((b) => b.setAttribute('aria-selected', String(+b.dataset.i === i)));
    const target = $(`.tab[data-i="${i}"]`, tabsEl);
    if (prevBg) target.appendChild(prevBg);
    if (state) Flip.from(state, { duration: .6, ease: 'expo.out' });
    renderPanel(true);
    // image swap
    const imgs = $$('.menu__img');
    const next = imgs.find((im) => +im.dataset.cat === i);
    imgs.forEach((im) => {
      im.classList.remove('is-leaving');
      if (im.classList.contains('is-active') && im !== next) { im.classList.remove('is-active'); im.classList.add('is-leaving'); }
    });
    if (next) {
      // force the incoming image to restart from its hidden state
      next.classList.remove('is-active');
      void next.offsetWidth;
      next.classList.add('is-active');
    }
    if (motion) ScrollTrigger.refresh();
  }

  tabsEl && tabsEl.addEventListener('click', (e) => {
    const b = e.target.closest('.tab');
    if (b) setCat(+b.dataset.i);
  });
  tabsEl && tabsEl.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const n = MENU.length;
    const i = (activeCat + (e.key === 'ArrowRight' ? 1 : n - 1)) % n;
    setCat(i);
    $(`.tab[data-i="${i}"]`, tabsEl).focus();
  });

  /* ------------------------------------------------------------------
     Text splitting registry (so language switches can revert cleanly)
     ------------------------------------------------------------------ */
  const splits = [];
  let storyTween = null;

  function buildStoryWords() {
    const el = $('[data-words]');
    if (!el) return;
    if (storyTween) { storyTween.scrollTrigger && storyTween.scrollTrigger.kill(); storyTween.kill(); storyTween = null; }
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map((w) => `<span class="w">${w}</span>`).join(' ');
    el.classList.add('is-split');
    if (!motion) return;
    storyTween = gsap.to($$('.w', el), {
      opacity: 1, ease: 'none', stagger: .08,
      scrollTrigger: { trigger: el, start: 'top 78%', end: 'bottom 45%', scrub: .6 }
    });
  }

  /* ------------------------------------------------------------------
     i18n
     ------------------------------------------------------------------ */
  function applyLang(next, initial) {
    lang = next;
    store.set('vers-lang', lang);
    root.lang = lang;
    document.title = t('meta.title');
    $$('.lang__btn').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));

    // Revert any split headings so we can safely swap their markup
    if (!initial) while (splits.length) { const s = splits.pop(); s.revert(); }

    $$('[data-i18n]').forEach((el) => { const v = t(el.dataset.i18n); if (v) el.textContent = v; });
    $$('[data-i18n-html]').forEach((el) => { const v = t(el.dataset.i18nHtml); if (v) el.innerHTML = v; });
    $$('[data-i18n-aria]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.i18nAria)));

    renderStatus();
    renderHours();
    renderTabs();
    renderPanel(!initial);
    buildStoryWords();
    if (!initial && motion) {
      // make sure anything mid-reveal is visible after a swap
      gsap.set('[data-split], [data-split-hero]', { clearProps: 'all' });
      requestAnimationFrame(() => ScrollTrigger.refresh());
    }
  }

  $$('.lang__btn').forEach((b) => b.addEventListener('click', () => b.dataset.lang !== lang && applyLang(b.dataset.lang)));
  applyLang(lang, true);
  setInterval(renderStatus, 60 * 1000);
  const yearEl = $('[data-year]');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ------------------------------------------------------------------
     Mobile menu
     ------------------------------------------------------------------ */
  const burger = $('.burger');
  const mobileMenu = $('.mobile-menu');
  const nav = $('.nav');
  let lenis = null;

  function toggleMenu(open) {
    const isOpen = open ?? burger.getAttribute('aria-expanded') !== 'true';
    burger.setAttribute('aria-expanded', String(isOpen));
    mobileMenu.classList.toggle('is-open', isOpen);
    nav.classList.toggle('is-open', isOpen);
    if (lenis) isOpen ? lenis.stop() : lenis.start();
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }
  burger && burger.addEventListener('click', () => toggleMenu());
  $$('.mobile-menu a').forEach((a) => a.addEventListener('click', () => toggleMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') toggleMenu(false); });

  /* ------------------------------------------------------------------
     Lightbox (Flip-powered when available)
     ------------------------------------------------------------------ */
  const lb = $('.lightbox');
  const lbImg = $('.lightbox__img');
  let lbFrom = null;

  function openLightbox(img) {
    lbFrom = img;
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    const full = new Image();
    full.onload = () => { if (lbFrom === img) lbImg.src = full.src; };
    full.src = img.dataset.full || img.src;
    lb.hidden = false;
    lenis && lenis.stop();
    if (motion && window.Flip) {
      gsap.fromTo(lb, { backgroundColor: 'rgba(21,17,16,0)' }, { backgroundColor: 'rgba(21,17,16,.92)', duration: .5 });
      gsap.set(lbImg, { opacity: 0 });
      (lbImg.decode ? lbImg.decode() : Promise.resolve()).catch(() => {}).then(() => {
        Flip.fit(lbImg, img, { scale: true });
        gsap.to(lbImg, { x: 0, y: 0, scaleX: 1, scaleY: 1, opacity: 1, duration: .9, ease: 'expo.inOut' });
      });
    }
    $('.lightbox__close').focus();
  }

  function closeLightbox() {
    if (lb.hidden) return;
    const done = () => { lb.hidden = true; lbImg.removeAttribute('style'); lenis && lenis.start(); lbFrom && lbFrom.closest('button').focus(); lbFrom = null; };
    if (motion && window.Flip && lbFrom) {
      gsap.to(lb, { backgroundColor: 'rgba(21,17,16,0)', duration: .6 });
      Flip.fit(lbImg, lbFrom, { scale: true, duration: .7, ease: 'expo.inOut', onComplete: done });
    } else done();
  }

  $$('.g__btn').forEach((b) => b.addEventListener('click', () => openLightbox($('img', b))));
  lb && lb.addEventListener('click', (e) => { if (e.target !== lbImg) closeLightbox(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });

  /* ------------------------------------------------------------------
     Everything below needs GSAP + motion
     ------------------------------------------------------------------ */
  if (!motion) return;

  /* Lenis smooth scroll ------------------------------------------------ */
  if (window.Lenis) {
    // Same feel as cristiangabriel.dev: the page eases toward the wheel at a
    // response of 8/s (Lenis damps at lerp * 60 per second), driven by Lenis's
    // own requestAnimationFrame so every step uses the vsync timestamp.
    // Touch stays native (syncTouch off), like a phone app.
    lenis = new Lenis({ lerp: 8 / 60, wheelMultiplier: 1, smoothWheel: true, syncTouch: false, autoRaf: true, anchors: { offset: 0 } });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.lagSmoothing(0);
  }

  // Anchor links fallback (when Lenis anchors aren't handled)
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    const target = id.length > 1 ? $(id) : null;
    if (!target && id !== '#top') return;
    e.preventDefault();
    const dest = id === '#top' ? 0 : target;
    lenis ? lenis.scrollTo(dest, { duration: 1.6 }) : (dest === 0 ? scrollTo({ top: 0, behavior: 'smooth' }) : target.scrollIntoView({ behavior: 'smooth' }));
  }));

  /* Scroll velocity → marquees + vinyl ------------------------------ */
  const marqueeAnims = () => $$('.marquee__track, .rv-track').map((el) => el.getAnimations()[0]).filter(Boolean);
  let anims = marqueeAnims();
  const vinylSpin = gsap.to('.vinyl__spin', { rotation: 360, duration: 3.6, repeat: -1, ease: 'none', svgOrigin: '200 200' });
  let velo = 0;
  gsap.ticker.add(() => {
    const v = lenis ? lenis.velocity : 0;
    velo += (Math.abs(v) - velo) * 0.08;
    const rate = 1 + Math.min(velo / 8, 4);
    if (!anims.length) anims = marqueeAnims();
    anims.forEach((a) => a.updatePlaybackRate && a.updatePlaybackRate(rate));
    vinylSpin.timeScale(0.4 + Math.min(velo / 6, 5));
  });

  /* Nav: solid after hero, hide on scroll down --------------------- */
  ScrollTrigger.create({
    start: 'top top', end: 'max',
    onUpdate(self) {
      const y = self.scroll();
      const heroH = $('.hero').offsetHeight - 90;
      nav.classList.toggle('is-solid', y > heroH);
      if (!nav.classList.contains('is-open')) nav.classList.toggle('is-hidden', self.direction === 1 && y > 300);
    }
  });

  /* Split headings -------------------------------------------------- */
  function splitReveal(el, opts = {}) {
    if (!window.SplitText) return;
    const s = SplitText.create(el, {
      type: 'lines', mask: 'lines', linesClass: 'split-line', autoSplit: true,
      onSplit(self) {
        return gsap.from(self.lines, Object.assign({
          yPercent: 115, rotate: 2, duration: 1.3, ease: 'expo.out', stagger: .09,
          scrollTrigger: { trigger: el, start: 'top 86%', once: true }
        }, opts));
      }
    });
    splits.push(s);
    return s;
  }
  $$('[data-split]').forEach((el) => splitReveal(el));

  /* Fades ----------------------------------------------------------- */
  $$('[data-fade]').forEach((el) => gsap.to(el, {
    opacity: 1, y: 0, duration: 1.2, ease: 'expo.out',
    scrollTrigger: { trigger: el, start: 'top 88%', once: true }
  }));

  /* Image reveals + parallax --------------------------------------- */
  $$('.reveal-img').forEach((wrap) => {
    const img = $('img', wrap);
    const tl = gsap.timeline({ scrollTrigger: { trigger: wrap, start: 'top 85%', once: true } });
    tl.to(wrap, { clipPath: 'inset(0% 0 0 0)', duration: 1.5, ease: 'expo.inOut' });
    if (img) tl.from(img, { scale: 1.35, duration: 2, ease: 'expo.out' }, .15);
  });
  $$('.parallax img').forEach((img) => gsap.fromTo(img, { yPercent: -8 }, {
    yPercent: 8, ease: 'none',
    scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true }
  }));

  /* Hero ------------------------------------------------------------ */
  gsap.to('.hero__img', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__content', { yPercent: -18, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'center center', end: 'bottom top', scrub: true } });

  function heroIntro(delay = 0) {
    const title = $('[data-split-hero]');
    const tl = gsap.timeline({ delay });
    tl.fromTo('.hero__img', { scale: 1.25 }, { scale: 1, duration: 2.4, ease: 'expo.out' }, 0);
    if (window.SplitText && title) {
      const s = SplitText.create(title, { type: 'lines,chars', mask: 'lines', linesClass: 'split-line' });
      splits.push(s);
      tl.from(s.chars, { yPercent: 145, duration: 1.4, ease: 'expo.out', stagger: .025 }, .15);
    }
    tl.from('.hero__eyebrow, .hero__bottom > *, .hero__scroll, .steam--hero', { y: 26, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .08 }, .55);
    tl.from('.nav > *', { y: -40, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .08, clearProps: 'transform,opacity' }, .4);
    return tl;
  }

  /* Preloader ------------------------------------------------------- */
  // Every image on the page downloaded + decoded, so nothing pops in while scrolling
  const assetsReady = new Promise((resolve) => {
    Promise.all($$('img').map((img) => {
      const loaded = img.complete ? Promise.resolve() : new Promise((r) => {
        img.addEventListener('load', r, { once: true });
        img.addEventListener('error', r, { once: true });
      });
      return loaded.then(() => img.decode ? img.decode().catch(() => {}) : null);
    })).then(resolve);
    setTimeout(resolve, 10000);
  });

  if (root.classList.contains('is-loading')) {
    lenis && lenis.stop();
    // Failsafe: never trap the visitor behind the loader (e.g. background tab, stalled rAF)
    setTimeout(() => {
      if (!root.classList.contains('is-loading')) return;
      root.classList.remove('is-loading');
      const l = $('.loader'); l && l.remove();
      lenis && lenis.start();
      ScrollTrigger.refresh();
    }, 13000);
    const counter = { v: 0 };
    const numEl = $('.loader__count');
    const ltl = gsap.timeline();
    ltl.from('.loader__word span', { yPercent: 110, duration: 1, ease: 'expo.out', stagger: .08 })
      .from('.loader__tag, .steam--loader', { opacity: 0, y: 12, duration: .8, ease: 'power2.out' }, .4)
      .to(counter, { v: 100, duration: 1.7, ease: 'power3.inOut', onUpdate: () => { numEl.textContent = Math.round(counter.v); } }, 0)
      .addPause(1.55, () => assetsReady.then(() => ltl.play()))
      .to('.loader__word span', { yPercent: -110, duration: .7, ease: 'expo.in', stagger: .05 }, 1.6)
      .to('.loader', {
        clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut',
        onStart: () => heroIntro(.25),
        onComplete: () => {
          root.classList.remove('is-loading');
          $('.loader').remove();
          try { sessionStorage.setItem('vers-loaded', '1'); } catch (e) {}
          lenis && lenis.start();
          ScrollTrigger.refresh();
        }
      }, '<.1');
  } else {
    $('.loader') && $('.loader').remove();
    heroIntro(.1);
  }

  /* Marquee band: counter-scroll drift ------------------------------ */
  gsap.fromTo('.marquee--red', { xPercent: 2 }, { xPercent: -2, ease: 'none', scrollTrigger: { trigger: '.marquee--red', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* Stacked cards --------------------------------------------------- */
  const cards = $$('.card');
  cards.forEach((card, i) => {
    const media = $('.card__media img', card);
    if (media) gsap.fromTo(media, { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'top 20%', scrub: true } });
    if (i === cards.length - 1) return;
    gsap.to(card, {
      scale: .93, '--dim': .28, ease: 'none',
      scrollTrigger: { trigger: cards[i + 1], start: 'top bottom', end: 'top 15%', scrub: true }
    });
  });

  /* Menu items entrance --------------------------------------------- */
  ScrollTrigger.create({
    trigger: '.menu__panel', start: 'top 85%', once: true,
    onEnter: () => gsap.from($$('.menu__item', panelEl), { y: 30, opacity: 0, duration: .9, ease: 'expo.out', stagger: .04 })
  });
  gsap.from('.menu__tabs .tab', { y: 20, opacity: 0, duration: .8, ease: 'expo.out', stagger: .05, scrollTrigger: { trigger: '.menu__tabs', start: 'top 90%', once: true } });

  /* Vinyl entrance --------------------------------------------------- */
  gsap.from('.vinyl__disc', { xPercent: -30, rotate: -60, opacity: 0, duration: 1.8, ease: 'expo.out', scrollTrigger: { trigger: '.vinyl', start: 'top 70%', once: true } });
  gsap.from('.vinyl__arm', { rotate: -70, duration: 1.6, ease: 'expo.out', delay: .4, scrollTrigger: { trigger: '.vinyl', start: 'top 70%', once: true } });

  /* Reviews cards --------------------------------------------------- */
  gsap.from('.rv-marquee', { y: 80, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '.rv-marquee', start: 'top 92%', once: true } });

  /* Visit info ------------------------------------------------------- */
  gsap.from('.info, .visit__info .btn', { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: '.visit__grid', start: 'top 82%', once: true } });

  /* Footer giant word ----------------------------------------------- */
  gsap.from('.footer__word span', {
    yPercent: 100, ease: 'none', stagger: .08,
    scrollTrigger: { trigger: '.footer', start: 'top 70%', end: 'bottom bottom', scrub: .8 }
  });

  /* Responsive-only effects ----------------------------------------- */
  const mm = gsap.matchMedia();

  // Horizontal gallery: moved only by drag / swipe, page scroll stays vertical
  const gTrack = $('.gallery__track');
  mm.add('(min-width: 721px)', () => {
    const items = $$('.g', gTrack).map((g) => [g, $('.g__btn', g)]).filter((p) => p[1]);
    const clamp01 = gsap.utils.clamp(0, 1);
    let raf = 0;
    const paint = () => {
      raf = 0;
      const w = innerWidth;
      items.forEach(([g, btn]) => {
        const r = g.getBoundingClientRect();
        gsap.set(btn, { scale: 1.3 - .3 * clamp01((w - r.left) / (w / 2 + r.width / 2)) });
      });
    };
    const onTrack = () => { if (!raf) raf = requestAnimationFrame(paint); };
    paint();
    gTrack.addEventListener('scroll', onTrack, { passive: true });
    addEventListener('resize', onTrack);
    return () => {
      gTrack.removeEventListener('scroll', onTrack);
      removeEventListener('resize', onTrack);
      if (raf) cancelAnimationFrame(raf);
      gsap.set(items.map((p) => p[1]), { clearProps: 'transform' });
    };
  });

  // Mouse drag (touch and trackpad swipe are native)
  if (gTrack) {
    let down = false, moved = false, startX = 0, startL = 0, pid = null;
    gTrack.addEventListener('dragstart', (e) => e.preventDefault());
    gTrack.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = false; startX = e.clientX; startL = gTrack.scrollLeft; pid = e.pointerId;
    });
    gTrack.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 5) { moved = true; gTrack.classList.add('is-drag'); gTrack.setPointerCapture(pid); }
      if (moved) gTrack.scrollLeft = startL - dx;
    });
    const up = () => {
      if (!down) return;
      down = false;
      if (moved) setTimeout(() => gTrack.classList.remove('is-drag'), 0);
    };
    gTrack.addEventListener('pointerup', up);
    gTrack.addEventListener('pointercancel', up);
    // a drag must not open the lightbox
    gTrack.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  }

  if (finePointer) {
    root.classList.add('has-cursor');

    // Custom cursor
    const c = $('.cursor');
    const label = $('.cursor__label', c);
    const cx = gsap.quickTo(c, 'x', { duration: .35, ease: 'power3' });
    const cy = gsap.quickTo(c, 'y', { duration: .35, ease: 'power3' });
    addEventListener('pointermove', (e) => { cx(e.clientX); cy(e.clientY); });
    document.addEventListener('pointerleave', () => c.classList.add('is-hidden'));
    document.addEventListener('pointerenter', () => c.classList.remove('is-hidden'));
    $$('[data-cursor]').forEach((el) => {
      el.addEventListener('pointerenter', () => { label.textContent = t('cursor.' + el.dataset.cursor); c.classList.add('is-label'); });
      el.addEventListener('pointerleave', () => c.classList.remove('is-label'));
    });
    $$('a, button').forEach((el) => {
      if (el.closest('[data-cursor]')) return;
      el.addEventListener('pointerenter', () => gsap.to(c, { scale: 2.6, opacity: .35, duration: .3 }));
      el.addEventListener('pointerleave', () => gsap.to(c, { scale: 1, opacity: 1, duration: .3 }));
    });
    $$('iframe').forEach((el) => {
      el.addEventListener('pointerenter', () => c.classList.add('is-hidden'));
      el.addEventListener('pointerleave', () => c.classList.remove('is-hidden'));
    });

    // Magnetic buttons
    $$('[data-magnetic]').forEach((el) => {
      const x = gsap.quickTo(el, 'x', { duration: .8, ease: 'elastic.out(1, .4)' });
      const y = gsap.quickTo(el, 'y', { duration: .8, ease: 'elastic.out(1, .4)' });
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        x((e.clientX - r.left - r.width / 2) * .35);
        y((e.clientY - r.top - r.height / 2) * .45);
      });
      el.addEventListener('pointerleave', () => { x(0); y(0); });
    });

    // Image trail in the footer (Codrops-style)
    const area = $('[data-trail]');
    const imgs = $$('.trail__img', area);
    let idx = 0, last = { x: 0, y: 0 }, z = 1;
    area && area.addEventListener('pointermove', (e) => {
      if (Math.hypot(e.clientX - last.x, e.clientY - last.y) < 90) return;
      last = { x: e.clientX, y: e.clientY };
      const img = imgs[idx++ % imgs.length];
      const r = area.getBoundingClientRect();
      gsap.killTweensOf(img);
      gsap.timeline()
        .set(img, { x: e.clientX - r.left, y: e.clientY - r.top, xPercent: -50, yPercent: -50, opacity: 1, scale: .6, rotate: gsap.utils.random(-12, 12), zIndex: z++ })
        .to(img, { scale: 1, duration: .5, ease: 'expo.out' })
        .to(img, { opacity: 0, scale: .8, yPercent: -30, duration: .9, ease: 'power3.in' }, .45);
    });
  }

  /* Refresh after fonts / images ------------------------------------ */
  document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());
})();
