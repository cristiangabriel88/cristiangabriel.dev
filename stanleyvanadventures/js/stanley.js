/* Stanley Van Adventures: page behaviour.
   Reads window.STANLEY (data/collection.js) and window.STANLEY_MEDIA
   (data/media.js), renders the collections, and runs the cinema, the
   still-frame viewer, the colour comparison and the sound player.
   No dependencies. */
(function () {
  "use strict";

  var DATA = window.STANLEY || {};
  var MEDIA = window.STANLEY_MEDIA || {};
  var root = document.documentElement;
  var YT = "https://www.youtube.com/watch?v=";

  /* ---------- helpers ---------- */
  function el(tag, attrs, children) {
    var n = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (attrs[k] == null || attrs[k] === false) continue;
      if (k === "class") n.className = attrs[k];
      else if (k === "text") n.textContent = attrs[k];
      else if (k === "style") n.style.cssText = attrs[k];
      else n.setAttribute(k, attrs[k] === true ? "" : attrs[k]);
    }
    (children || []).forEach(function (c) { if (c) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return n;
  }
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  function srcset(key, ext) {
    var m = MEDIA[key];
    return m.widths.map(function (w) { return "media/" + key + "-" + w + "." + ext + " " + w + "w"; }).join(", ");
  }
  function bestSrc(key, target) {
    var m = MEDIA[key];
    var w = m.widths.filter(function (x) { return x >= target; })[0] || m.widths[m.widths.length - 1];
    return "media/" + key + "-" + w + ".webp";
  }
  // A responsive <picture> sitting on the frame's average colour, sized from the manifest.
  function picture(key, alt, opts) {
    opts = opts || {};
    var m = MEDIA[key];
    if (!m) { console.warn("Missing media:", key); return el("span", { class: "ph" }); }
    var sizes = opts.sizes || "100vw";
    var img = el("img", {
      src: bestSrc(key, 1280), width: m.w, height: m.h, alt: alt || "",
      loading: opts.eager ? null : "lazy", decoding: "async",
    });
    var pic = el("picture", null, [
      el("source", { type: "image/avif", srcset: srcset(key, "avif"), sizes: sizes }),
      el("source", { type: "image/webp", srcset: srcset(key, "webp"), sizes: sizes }),
      img,
    ]);
    return el("span", { class: "ph" + (opts.cover ? " is-cover" : ""), style: "--c:" + m.color + ";--ar:" + m.w + " / " + m.h + (opts.focus ? ";--focus:" + opts.focus : "") }, [pic]);
  }
  function timecode(t) {
    var h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = Math.floor(t % 60);
    var mm = h ? String(m).padStart(2, "0") : String(m);
    return (h ? h + ":" : "") + mm + ":" + String(s).padStart(2, "0");
  }
  function filmName(id) {
    var f = (DATA.films || []).filter(function (x) { return x.id === id; })[0];
    return f ? (f.short || f.title) : (DATA.sources || {})[id] || "the film";
  }
  // "Foggy Lake 3:47": links to that exact second on YouTube.
  function sourceLink(film, t, cls) {
    return el("a", {
      class: "frame-src label" + (cls ? " " + cls : ""),
      href: YT + film + "&t=" + Math.floor(t) + "s", target: "_blank", rel: "noopener",
      "aria-label": "Watch this moment in " + filmName(film) + ", at " + timecode(t) + " (opens YouTube in a new tab)",
    }, [el("span", { text: filmName(film) }), el("span", { class: "tc", text: timecode(t) })]);
  }
  function longDate(iso) {
    var d = new Date(iso + "T12:00:00");
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  }

  /* ---------- single slots (intro, van, details, closing) ---------- */
  function fillSlots() {
    var intro = $('[data-slot="intro"]');
    if (intro && DATA.intro) {
      intro.appendChild(picture(DATA.intro.slug ? "stills/" + DATA.intro.slug : "", DATA.intro.alt, { sizes: "(max-width: 700px) 80vw, 50vw" }));
    }
    var studio = DATA.studio || {};
    // Left column: the van first, then the two details, stacked.
    var mosaic = $('[data-slot="mosaic"]');
    if (mosaic && studio.van) {
      mosaic.appendChild(el("figure", { class: "studio-van reveal-image" }, [
        picture("stills/" + studio.van.slug, studio.van.alt, { sizes: "(max-width: 700px) 100vw, 50vw" }),
      ]));
      (studio.details || []).slice(0, 2).forEach(function (d) {
        mosaic.appendChild(el("figure", { class: "studio-detail reveal-image" }, [
          picture("stills/" + d.slug, d.alt, { sizes: "(max-width: 700px) 50vw, 50vw" }),
        ]));
      });
    }
    var closing = $('[data-slot="closing"]');
    if (closing && DATA.closing) closing.appendChild(picture("stills/" + DATA.closing.slug, DATA.closing.alt, { cover: true, focus: DATA.closing.focus }));

    var kit = $("[data-kit]");
    if (kit) (DATA.kit || []).forEach(function (k) {
      kit.appendChild(el("div", null, [el("dt", { text: k.name }), el("dd", { text: k.role })]));
    });
  }

  /* ---------- films ---------- */
  function filmCard(f) {
    var layout = f.layout || "feature";
    var sizes = layout === "feature" ? "100vw" : layout === "pair" ? "(max-width: 700px) 92vw, 55vw" : "(max-width: 700px) 100vw, 65vw";
    var play = el("button", { class: "film-play", type: "button", "aria-label": "Play " + f.title, "data-film": f.id }, [
      picture("films/" + f.id, f.alt, { sizes: sizes }),
      el("span", { class: "play-mark", "aria-hidden": "true" }),
    ]);
    var head = el("div", { class: "film-head" }, [
      el("p", { class: "film-meta label" }, [
        el("time", { datetime: f.date, text: longDate(f.date) }),
        el("span", { "aria-label": "Running time " + f.duration, text: f.duration }),
      ]),
      el("h3", { class: "film-title" }, [f.title, f.subtitle ? el("span", { class: "film-sub", text: f.subtitle }) : null]),
    ]);
    var text = el("div", { class: "film-text" }, [head, f.excerpt ? el("blockquote", { class: "film-excerpt", cite: YT + f.id }, [el("p", { text: f.excerpt })]) : null]);
    return el("article", { class: "film film--" + layout + " reveal-image" }, [play, text]);
  }
  function renderFilms() {
    var host = $("[data-films]");
    if (!host) return;
    var films = DATA.films || [];
    for (var i = 0; i < films.length; i++) {
      var f = films[i];
      if (f.layout === "pair" && films[i + 1] && films[i + 1].layout === "pair") {
        host.appendChild(el("div", { class: "film-row" }, [filmCard(f), filmCard(films[i + 1])]));
        i++;
      } else {
        host.appendChild(filmCard(f.layout === "pair" ? Object.assign({}, f, { layout: "side" }) : f));
      }
    }
    host.addEventListener("click", function (e) {
      var b = e.target.closest("[data-film]");
      if (b) openCinema(b.getAttribute("data-film"), b);
    });
  }

  /* ---------- cinema ---------- */
  var cinema = $("[data-cinema]");
  var cinemaReturn = null;
  function openCinema(id, trigger) {
    var f = (DATA.films || []).filter(function (x) { return x.id === id; })[0];
    if (!f || !cinema) return;
    cinemaReturn = trigger || document.activeElement;
    $("[data-cinema-title]", cinema).textContent = f.title + (f.subtitle ? ", " + f.subtitle : "");
    $("[data-cinema-yt]", cinema).href = YT + id;
    var frame = $("[data-cinema-frame]", cinema);
    frame.textContent = "";
    // The player only exists while the cinema is open.
    frame.appendChild(el("iframe", {
      src: "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0&modestbranding=1&playsinline=1",
      title: f.title,
      allow: "autoplay; encrypted-media; picture-in-picture; fullscreen",
      allowfullscreen: true,
      referrerpolicy: "strict-origin-when-cross-origin",
    }));
    cinema.showModal();
    document.body.style.overflow = "hidden";
    $("[data-close]", cinema).focus();
  }
  if (cinema) {
    cinema.addEventListener("close", function () {
      $("[data-cinema-frame]", cinema).textContent = "";
      document.body.style.overflow = "";
      if (cinemaReturn) cinemaReturn.focus({ preventScroll: true });
    });
    $("[data-close]", cinema).addEventListener("click", function () { cinema.close(); });
  }

  /* ---------- still frames ---------- */
  var frames = [];
  // A quiet gallery grid: rows of two, then three, repeating (see .exhibition in the CSS).
  function frameFigure(s) {
    var index = frames.length;
    frames.push(s);
    var sizes = "(max-width: 700px) 100vw, (max-width: 1024px) 50vw, 800px";
    return el("figure", { class: "frame reveal-image" }, [
      el("button", { class: "frame-open", type: "button", "data-frame": index, "aria-label": "View larger: " + s.alt }, [picture("stills/" + s.slug, s.alt, { sizes: sizes })]),
    ]);
  }
  function renderStills() {
    var host = $("[data-stills]");
    if (!host) return;
    (DATA.stills || []).forEach(function (s) { host.appendChild(frameFigure(s)); });
    host.addEventListener("click", function (e) {
      var b = e.target.closest("[data-frame]");
      if (b) openViewer(+b.getAttribute("data-frame"), b);
    });
  }

  /* ---------- viewer ---------- */
  var viewer = $("[data-viewer]");
  var vIndex = 0, vReturn = null, vLayer = 0;
  function viewerSrc(i) {
    return bestSrc("stills/" + frames[(i + frames.length) % frames.length].slug, Math.min(2560, window.innerWidth * (window.devicePixelRatio || 1)));
  }
  function showFrame(i, instant) {
    vIndex = (i + frames.length) % frames.length;
    var s = frames[vIndex];
    var a = $("[data-viewer-a]", viewer), b = $("[data-viewer-b]", viewer);
    var next = vLayer === 0 ? b : a, cur = vLayer === 0 ? a : b;
    vLayer = 1 - vLayer;
    next.alt = s.alt;
    cur.alt = "";
    if (instant) {
      // Opening: no crossfade, the frame is simply there.
      next.onload = null;
      next.src = viewerSrc(vIndex);
      next.classList.add("is-current");
      cur.classList.remove("is-current", "is-leaving");
    } else {
      // Crossfade: the new frame fades in over the old one once decoded.
      next.onload = function () {
        next.classList.remove("is-leaving");
        cur.classList.add("is-leaving");
        cur.classList.remove("is-current");
        next.classList.add("is-current");
        clearTimeout(cur._leave);
        cur._leave = setTimeout(function () { cur.classList.remove("is-leaving"); }, 950);
      };
      next.src = viewerSrc(vIndex);
      if (next.complete && next.naturalWidth) next.onload();
    }
    $("[data-viewer-count]", viewer).textContent = (vIndex + 1) + " of " + frames.length;
    // Warm the neighbours so arrowing through feels immediate.
    new Image().src = viewerSrc(vIndex + 1);
    new Image().src = viewerSrc(vIndex - 1);
    return next;
  }
  function openViewer(i, trigger) {
    if (!viewer) return;
    vReturn = trigger;
    var thumb = trigger && trigger.querySelector("img");
    var open = function () {
      var shown = showFrame(i, true);
      viewer.showModal();
      document.body.style.overflow = "hidden";
      return shown;
    };
    if (!(document.startViewTransition && thumb)) { open(); return; }
    // The clicked photograph grows into the viewer, once the large file is ready.
    var pre = new Image();
    pre.src = viewerSrc(i);
    var ready = pre.decode ? pre.decode().catch(function () {}) : Promise.resolve();
    Promise.race([ready, new Promise(function (r) { setTimeout(r, 600); })]).then(function () {
      thumb.style.viewTransitionName = "still";
      var t = document.startViewTransition(function () {
        thumb.style.viewTransitionName = "";
        open().style.viewTransitionName = "still";
      });
      t.finished.finally(function () { $$(".viewer-img", viewer).forEach(function (n) { n.style.viewTransitionName = ""; }); });
    });
  }
  if (viewer) {
    $("[data-prev]", viewer).addEventListener("click", function () { showFrame(vIndex - 1); });
    $("[data-next]", viewer).addEventListener("click", function () { showFrame(vIndex + 1); });
    $("[data-close]", viewer).addEventListener("click", function () { viewer.close(); });
    viewer.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); showFrame(vIndex + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); showFrame(vIndex - 1); }
    });
    viewer.addEventListener("close", function () {
      document.body.style.overflow = "";
      if (vReturn) vReturn.focus({ preventScroll: true });
    });
    // Click on the dark area around the photo closes it.
    $("[data-viewer-stage]", viewer).addEventListener("click", function (e) {
      if (e.target === e.currentTarget) viewer.close();
    });
    var sx = null, sy = 0;
    var stage = $("[data-viewer-stage]", viewer);
    stage.addEventListener("pointerdown", function (e) { sx = e.clientX; sy = e.clientY; });
    stage.addEventListener("pointerup", function (e) {
      if (sx == null) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      sx = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) showFrame(vIndex + (dx < 0 ? 1 : -1));
    });
  }

  /* ---------- colour & light ---------- */
  function renderGrades() {
    var grades = (DATA.grades || []).filter(function (g) { return MEDIA["grades/" + g.slug + ".before"] && MEDIA["grades/" + g.slug + ".after"]; });
    var section = $("[data-colour]");
    if (!section || !grades.length) return;
    section.hidden = false;
    var host = $("[data-compare]", section);
    grades.forEach(function (g) {
      var label = (g.camera ? g.camera : "Camera original") + (g.profile ? ", " + g.profile : "");
      var range = el("input", { class: "compare-range", type: "range", min: 0, max: 100, step: 0.5, value: 50, "aria-label": "Compare the camera original with the final grade" });
      var fig = el("figure", { class: "compare reveal-image", style: "--pos:50%" }, [
        el("div", { class: "compare-stage" }, [
          el("div", { class: "compare-layer compare-layer--after" }, [picture("grades/" + g.slug + ".after", "Final grade of a frame from " + filmName(g.film) + ".")]),
          el("div", { class: "compare-layer compare-layer--before", "aria-hidden": "true" }, [picture("grades/" + g.slug + ".before", "")]),
          range,
          el("span", { class: "compare-handle", "aria-hidden": "true" }),
          el("span", { class: "compare-tag compare-tag--before", "aria-hidden": "true", text: label }),
          el("span", { class: "compare-tag compare-tag--after", "aria-hidden": "true", text: "Final grade" }),
        ]),
        el("figcaption", null, [sourceLink(g.film, g.t)]),
      ]);
      range.addEventListener("input", function () { fig.style.setProperty("--pos", range.value + "%"); });
      host.appendChild(fig);
    });
  }

  /* ---------- the sound of places ---------- */
  var current = null; // { audio, row, draw }
  function stopCurrent() {
    if (!current) return;
    current.audio.pause();
    current.row.classList.remove("is-playing");
    current.button.setAttribute("aria-pressed", "false");
    current = null;
    var s = $("[data-sound]");
    if (s) s.classList.remove("is-listening");
    var hero = $("[data-hero-sound]");
    if (hero) hero.setAttribute("aria-pressed", "false");
  }
  function play(entry) {
    if (current && current.audio === entry.audio) { stopCurrent(); return; }
    stopCurrent();
    entry.audio.play().then(function () {
      current = entry;
      entry.row && entry.row.classList.add("is-playing");
      entry.button.setAttribute("aria-pressed", "true");
      if (entry.row && entry.row.closest("[data-sound]")) entry.row.closest("[data-sound]").classList.add("is-listening");
    }).catch(function () {});
  }
  function drawWave(canvas, peaks, progress) {
    var dpr = window.devicePixelRatio || 1;
    var w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w) return;
    canvas.width = w * dpr; canvas.height = h * dpr;
    var c = canvas.getContext("2d");
    c.scale(dpr, dpr);
    var n = peaks.length, gap = 2, bw = Math.max(1, (w - gap * (n - 1)) / n);
    for (var i = 0; i < n; i++) {
      var bh = Math.max(2, peaks[i] * h * 0.9);
      c.fillStyle = i / n < progress ? "#d0913f" : "rgba(228,226,218,0.35)";
      c.fillRect(i * (bw + gap), (h - bh) / 2, bw, bh);
    }
  }
  function renderSounds() {
    var sounds = (DATA.sounds || []).filter(function (s) { return MEDIA["sounds/" + s.slug]; });
    var section = $("[data-sound]");
    if (!section || !sounds.length) return;
    section.hidden = false;
    var backdrop = $("[data-sound-backdrop]", section);
    var list = $("[data-recordings]", section);
    sounds.forEach(function (s, i) {
      var meta = MEDIA["sounds/" + s.slug];
      var audio = new Audio();
      audio.preload = "none";
      audio.src = "media/sounds/" + s.slug + ".m4a";
      var button = el("button", { class: "rec-toggle", type: "button", "aria-pressed": "false", "aria-label": "Play " + s.title }, [
        s.image ? picture(s.image, "", { cover: true, sizes: "88px" }) : null,
      ]);
      var wave = el("canvas", { class: "rec-wave", "aria-hidden": "true" });
      var time = el("span", { class: "rec-time label", text: timecode(meta.duration) });
      var row = el("li", { class: "rec reveal" }, [
        button,
        el("div", null, [el("p", { class: "rec-title", text: s.title }), s.place ? el("p", { class: "rec-place", text: s.place }) : null]),
        wave, time,
      ]);
      var entry = { audio: audio, row: row, button: button };
      button.addEventListener("click", function () {
        if (backdrop && s.image && MEDIA[s.image]) backdrop.style.backgroundImage = "url(" + bestSrc(s.image, 1280) + ")";
        play(entry);
      });
      audio.addEventListener("timeupdate", function () {
        drawWave(wave, meta.peaks, audio.currentTime / (audio.duration || meta.duration));
        time.textContent = timecode(audio.currentTime) + " / " + timecode(meta.duration);
      });
      audio.addEventListener("ended", function () { stopCurrent(); drawWave(wave, meta.peaks, 0); time.textContent = timecode(meta.duration); });
      wave.addEventListener("click", function (e) {
        var r = wave.getBoundingClientRect();
        audio.currentTime = ((e.clientX - r.left) / r.width) * meta.duration;
        if (!current || current.audio !== audio) play(entry);
      });
      list.appendChild(row);
      requestAnimationFrame(function () { drawWave(wave, meta.peaks, 0); });
      window.addEventListener("resize", function () { drawWave(wave, meta.peaks, audio.currentTime / (meta.duration || 1)); });
      if (i === 0 && backdrop && s.image && MEDIA[s.image]) backdrop.style.backgroundImage = "url(" + bestSrc(s.image, 1280) + ")";
    });

    // Optional ambient sound on the opening screen. Never starts by itself.
    var heroKey = DATA.heroSound && sounds.filter(function (s) { return s.slug === DATA.heroSound; })[0];
    var toggle = $("[data-hero-sound]");
    if (heroKey && toggle) {
      var a = new Audio("media/sounds/" + heroKey.slug + ".m4a");
      a.preload = "none"; a.loop = true;
      var entry = { audio: a, row: null, button: toggle };
      toggle.hidden = false;
      toggle.addEventListener("click", function () { play(entry); });
    }
  }

  /* ---------- beyond the frame ---------- */
  function renderDisciplines() {
    var host = $("[data-disciplines]");
    if (!host) return;
    (DATA.disciplines || []).forEach(function (d) {
      host.appendChild(el("article", { class: "discipline" }, [
        el("figure", { class: "reveal-image" }, [
          picture("stills/" + d.slug, d.alt, { sizes: "(max-width: 700px) 100vw, (max-width: 1024px) 50vw, 540px" }),
        ]),
        el("div", { class: "discipline-text reveal" }, [el("h3", { text: d.name }), el("p", { text: d.text })]),
      ]));
    });
  }

  /* ---------- opening ---------- */
  function opening() {
    var host = $("[data-hero-media]");
    var img = host && host.querySelector("img");
    var go = function () { requestAnimationFrame(function () { root.classList.add("is-ready"); }); };
    if (img && !img.complete) { img.addEventListener("load", go); img.addEventListener("error", go); setTimeout(go, 2500); }
    else go();

    // The muted reeds loop always plays over the still, whatever the OS motion
    // or data-saver settings. The still stays underneath until the first frame
    // is actually moving, so nothing ever flashes.
    if (!host) return;
    var v = el("video", { muted: true, autoplay: true, loop: true, playsinline: true, "webkit-playsinline": true, preload: "auto", disablepictureinpicture: true, "aria-hidden": "true", tabindex: "-1", poster: img ? img.currentSrc || img.src : null }, [
      el("source", { src: "media/hero/reeds.webm", type: "video/webm" }),
      el("source", { src: "media/hero/reeds.mp4", type: "video/mp4" }),
    ]);
    v.muted = true; v.defaultMuted = true;
    v.addEventListener("playing", function () { v.classList.add("is-playing"); });
    var inView = true;
    function tryPlay() {
      if (!inView || !v.paused) return;
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
    }
    // Some browsers (iOS Low Power Mode, strict autoplay settings) refuse to
    // start a video until the visitor touches the page: try again on the first
    // interaction of any kind.
    var nudges = ["pointerdown", "touchstart", "keydown", "wheel", "scroll"];
    function nudge() {
      tryPlay();
      if (!v.paused) nudges.forEach(function (n) { window.removeEventListener(n, nudge); });
    }
    nudges.forEach(function (n) { window.addEventListener(n, nudge, { passive: true }); });
    host.appendChild(v);
    v.addEventListener("canplay", tryPlay);
    tryPlay();
    // Pause the loop once it is scrolled away, resume when it comes back,
    // and pick up again when the tab becomes visible.
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { inView = e.isIntersecting; inView ? tryPlay() : v.pause(); });
    }).observe($("[data-opening]"));
    document.addEventListener("visibilitychange", function () { if (!document.hidden) tryPlay(); });
  }

  /* ---------- reveals, parallax, top bar ---------- */
  function motion() {
    var targets = $$(".reveal, .reveal-image");
    var pending = [];
    var io = null;
    function reveal(t) { t.classList.add("is-in"); if (io) io.unobserve(t); }
    if (!("IntersectionObserver" in window)) {
      targets.forEach(reveal);
    } else {
      io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) reveal(e.target); });
      }, { rootMargin: "0px 0px -6% 0px", threshold: 0.01 });
      targets.forEach(function (t) { io.observe(t); });
      pending = targets.slice();
    }

    var bar = $("[data-topbar]");
    // The top bar takes the ink of whichever section is under it.
    if (bar && "IntersectionObserver" in window) {
      var tone = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) bar.classList.toggle("on-light", e.target.classList.contains("tone-light")); });
      }, { rootMargin: "0px 0px -96% 0px" });
      $$("main > section").forEach(function (s) { tone.observe(s); });
    }
    var lastY = window.scrollY;
    var drifting = $$(".studio-van .ph, .closing-media .ph");
    if (drifting.length) root.classList.add("has-parallax");
    var ticking = false;
    function frame() {
      ticking = false;
      var y = window.scrollY, vh = window.innerHeight;
      if (bar) bar.classList.toggle("is-hidden", y > lastY && y > vh * 0.6);
      lastY = y;
      // Anything jumped over (a fast fling, an anchor link) is shown, not left hidden.
      if (pending.length) pending = pending.filter(function (t) {
        if (t.classList.contains("is-in")) return false;
        if (t.getBoundingClientRect().top < vh) { reveal(t); return false; }
        return true;
      });
      drifting.forEach(function (ph) {
        var r = ph.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        var p = (r.top + r.height / 2 - vh / 2) / (vh + r.height); // about -0.5..0.5
        ph.querySelector("img").style.setProperty("--py", (p * -7).toFixed(2) + "%");
      });
    }
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
    frame();
  }

  /* ---------- smooth scroll ----------
     Wheel, trackpad and keyboard scrolling all become one glide that eases
     into place. Always on, whatever the OS animation setting says; touch
     keeps the device's own momentum (it fires no wheel events). In-page links
     travel with a long ease-out. Paused while a dialog is open.
     Section snap: once a wheel or key scroll comes to rest with the next (or
     previous) section filling at least half the screen, a soft spring carries the page
     the rest of the way, picking up the glide's own speed so it never jolts. */
  var GLIDE = 5.2; // lower = longer, silkier glide
  var SNAP_SPRING = 5; // lower = slower, lazier settle into a section
  var SNAP_IDLE = 140; // ms of quiet input before deciding to snap
  function smoothScroll() {
    var target = window.scrollY, current = target, lastSet = target;
    var running = false, lastT = 0, tween = null, snap = null, vel = 0;
    function maxY() { return document.documentElement.scrollHeight - window.innerHeight; }
    function clamp(y) { return Math.max(0, Math.min(maxY(), y)); }
    // While the script drives the page, native scroll-snap (phones) stands aside.
    function gliding(on) { root.classList.toggle("is-gliding", on); if (!on && root.style.overflow) root.style.overflow = ""; }
    function stop() { running = false; tween = null; snap = null; vel = 0; target = current = window.scrollY; springK = SNAP_SPRING; gliding(false); }
    function tick(now) {
      if (!running) return;
      // Something else moved the page (scrollbar drag, keyboard, find): let it win.
      if (Math.abs(window.scrollY - lastSet) > 3 && now > graceUntil) { stop(); return; }
      var dt = Math.min(64, now - (lastT || now)) / 1000;
      lastT = now;
      if (tween) {
        var p = Math.min(1, (now - tween.start) / tween.dur);
        var e = p === 1 ? 1 : tween.ease ? tween.ease(p) : 1 - Math.pow(2, -10 * p); // default: ease-out expo
        current = tween.from + (tween.to - tween.from) * e;
        if (p === 1) { running = false; tween = null; target = current; }
      } else if (snap != null) {
        // Critically damped spring: starts from the current speed, eases in without overshoot.
        var acc = springK * springK * (snap - current) - 2 * springK * vel;
        vel += acc * dt;
        current += vel * dt;
        if (Math.abs(snap - current) < 1 && Math.abs(vel) < 20) {
          current = target = snap; snap = null; vel = 0; running = false;
        }
      } else {
        var prev = current;
        current += (target - current) * (1 - Math.exp(-dt * GLIDE));
        if (dt > 0) vel = (current - prev) / dt;
        if (Math.abs(target - current) < 0.25) { current = target; running = false; vel = 0; }
      }
      lastSet = Math.round(current);
      window.scrollTo(0, current);
      if (running) requestAnimationFrame(tick); else gliding(false);
    }
    function run() {
      if (running) return;
      running = true; lastT = 0; lastSet = window.scrollY; vel = 0;
      gliding(true);
      requestAnimationFrame(tick);
    }

    function glideBy(dy) {
      if (!running || tween || snap != null) { tween = null; snap = null; springK = SNAP_SPRING; target = current = window.scrollY; }
      target = clamp(target + dy);
      run();
      scheduleSnap(dy);
    }

    // Snap: after input goes quiet, look from where the glide will land. Going
    // down, settle on the next section once it fills at least half the screen;
    // going up, on the section above once it does. The snap only ever carries
    // the page further the way it was already moving (or eases it to a stop a
    // little early on a section edge it would have glided past): it never pulls
    // back against the scroll, so a short scroll is simply a short scroll.
    var snapTimer = 0, snapDir = 0;
    function scheduleSnap(dy) {
      if (!dy) return;
      snapDir = dy > 0 ? 1 : -1;
      clearTimeout(snapTimer);
      snapTimer = setTimeout(trySnap, SNAP_IDLE);
    }
    function trySnap() {
      if (tween || document.querySelector("dialog[open]")) return;
      var vh = window.innerHeight, half = vh / 2, now = window.scrollY;
      var land = running ? target : now, best = null, bestDist = Infinity;
      $$("main > section:not([hidden])").forEach(function (s) {
        var r = s.getBoundingClientRect();
        var top = Math.round(r.top + now), rel = top - land, relBottom = top + r.height - land;
        var ok = false;
        if (snapDir > 0) {
          // Still ahead of where the page is now, and filling at least half the
          // screen at landing (or overshot by less than half a screen).
          ok = top > now + 0.5 && rel <= half && rel >= -half;
        } else {
          // Still above where the page is now; at landing, the section fills at
          // least half the screen (or was passed by less than half a screen).
          ok = top < now - 0.5 && rel > -vh && rel <= half && relBottom >= half;
        }
        if (ok && Math.abs(rel) < bestDist) { best = top; bestDist = Math.abs(rel); }
      });
      if (best == null) return;
      best = clamp(best);
      if (Math.abs(best - land) < 0.5) return;
      if (!running) run();
      snap = best;
    }
    function glideTo(y) { glideBy(clamp(y) - (running && !tween ? target : window.scrollY)); }

    // Wheel and trackpad. Touch screens never send wheel events, so phones keep native momentum.
    window.addEventListener("wheel", function (e) {
      if (e.ctrlKey || e.defaultPrevented || document.querySelector("dialog[open]")) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      var unit = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? window.innerHeight : 1;
      glideBy(e.deltaY * unit);
    }, { passive: false });

    // Keyboard: arrows, Page Up/Down, Space, Home/End glide too.
    window.addEventListener("keydown", function (e) {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || document.querySelector("dialog[open]")) return;
      var t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.key === " " && t && t.closest && t.closest("button, a")) return;
      var page = window.innerHeight * 0.85;
      var dy = { ArrowDown: 120, ArrowUp: -120, PageDown: page, PageUp: -page, " ": e.shiftKey ? -page : page }[e.key];
      if (e.key === "Home") { e.preventDefault(); glideTo(0); return; }
      if (e.key === "End") { e.preventDefault(); glideTo(maxY()); return; }
      if (dy == null) return;
      e.preventDefault();
      glideBy(dy);
    });

    // Anchor links: a long, settling glide to the section.
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
      var dest = a.getAttribute("href") === "#" ? null : document.getElementById(a.getAttribute("href").slice(1));
      if (!dest) return;
      e.preventDefault();
      var to = clamp(dest.getBoundingClientRect().top + window.scrollY);
      var dist = Math.abs(to - window.scrollY);
      tween = { from: window.scrollY, to: to, start: performance.now(), dur: Math.min(1800, 700 + dist * 0.35) };
      current = window.scrollY;
      running = false; run();
      if (history.replaceState) history.replaceState(null, "", a.getAttribute("href"));
      // Keyboard users land where they asked to go.
      if (!dest.hasAttribute("tabindex")) dest.setAttribute("tabindex", "-1");
      dest.focus({ preventScroll: true });
    });

    // Touch (phones, tablets): the moment the finger lifts, read how fast the
    // page was moving and predict where the swipe's momentum would come to rest.
    // If that is close to a section edge in the swipe's direction (the next
    // screen at least half in view), the page carries on from the finger's own
    // speed and settles onto the edge in one continuous, damped motion: no stop,
    // no pause, no second push. Otherwise the native momentum runs untouched.
    // It never pulls back against the swipe, and any new touch takes over.
    var coarse = window.matchMedia && window.matchMedia("(hover: none) and (pointer: coarse)");
    var TOUCH_SPRING = 4.2; // lower = softer, longer settle
    var MOMENTUM = 0.5; // seconds: how far a fling carries, as velocity x this (iOS and Android decay)
    var samples = [], lastDir = 0, graceUntil = 0, springK = SNAP_SPRING;
    function snapPoints() {
      var vh = window.innerHeight, pts = [];
      $$("main > section:not([hidden])").forEach(function (s) {
        var r = s.getBoundingClientRect(), top = r.top + window.scrollY;
        if (r.height <= vh + 2) { pts.push(top - (vh - r.height) / 2); return; } // fits: centred on the screen
        pts.push(top); // taller than the screen: its start at the top...
        pts.push(top + r.height - vh); // ...or its end on the screen's bottom
      });
      return pts.map(clamp);
    }
    function sample() {
      var t = performance.now(), y = window.scrollY, last = samples[samples.length - 1];
      if (last && y !== last.y) lastDir = y > last.y ? 1 : -1;
      samples.push({ t: t, y: y });
      while (samples.length > 2 && t - samples[0].t > 100) samples.shift();
    }
    function release() {
      if (running || document.querySelector("dialog[open]")) return;
      sample();
      var first = samples[0], last = samples[samples.length - 1];
      var v = last && first && last.t - first.t > 8 ? (last.y - first.y) / ((last.t - first.t) / 1000) : 0; // px/s
      var dir = v > 40 ? 1 : v < -40 ? -1 : lastDir;
      if (!dir) return;
      var y = window.scrollY, land = clamp(y + v * MOMENTUM), reach = window.innerHeight * 0.5;
      var best = null, bestD = Infinity;
      snapPoints().forEach(function (p) {
        if ((p - y) * dir <= 1) return; // only ahead, in the swipe's direction
        var d = Math.abs(p - land);
        if (d <= reach && d < bestD) { best = p; bestD = d; }
      });
      if (best == null) return;
      // Start from the finger's speed, capped so the spring can never overshoot.
      var dist = Math.max(1, Math.abs(best - y));
      springK = Math.min(11, Math.max(TOUCH_SPRING, Math.abs(v) / dist));
      var speed = Math.min(Math.abs(v), springK * dist);
      snap = best; current = target = y; tween = null;
      // Stop the browser's own momentum before it starts, so the two never fight
      // (iOS keeps flinging otherwise). Released the moment the settle ends or a finger lands.
      root.style.overflow = "hidden";
      graceUntil = performance.now() + 160; // native momentum may still nudge the first frames
      run();
      vel = dir * speed;
    }
    if (coarse && coarse.matches) {
      window.addEventListener("touchstart", function () { samples = []; if (running) stop(); sample(); }, { passive: true });
      window.addEventListener("touchmove", sample, { passive: true });
      window.addEventListener("scroll", function () { if (!running) sample(); }, { passive: true });
      window.addEventListener("touchend", release, { passive: true });
    }

    // Back to top: appears once the opening is
    // behind you, and carries the page home on the same long, settling glide.
    var toTop = $("[data-to-top]");
    if (toTop) {
      var shown = false;
      var checkTop = function () {
        var on = window.scrollY > window.innerHeight * 0.9;
        if (on === shown) return;
        shown = on;
        toTop.classList.toggle("is-shown", on);
        toTop.setAttribute("aria-hidden", on ? "false" : "true");
        toTop.tabIndex = on ? 0 : -1;
      };
      window.addEventListener("scroll", checkTop, { passive: true });
      checkTop();
      toTop.addEventListener("click", function () {
        var from = window.scrollY;
        if (running) stop();
        tween = { from: from, to: 0, start: performance.now(), dur: Math.min(1800, 800 + from * 0.12) };
        current = from; run();
        var opening = $("[data-opening]");
        if (opening) { if (!opening.hasAttribute("tabindex")) opening.setAttribute("tabindex", "-1"); opening.focus({ preventScroll: true }); }
      });
    }

    root.classList.add("has-smooth-scroll");
  }

  /* ---------- background image warm-up ----------
     Once the opening has fully loaded, quietly fetch and decode every
     lazy image further down the page, top to bottom, a few at a time. The
     reveals still play as before, but the pictures are already there when
     they fade in, instead of arriving mid-scroll. Skipped on Save-Data. */
  function warmImages() {
    var conn = navigator.connection;
    if (conn && conn.saveData) return;
    var queue = $$("img[loading='lazy']");
    var active = 0, MAX = 3;
    function next() {
      while (active < MAX && queue.length) {
        (function (img) {
          active++;
          var done = function () {
            img.removeEventListener("load", onLoad);
            img.removeEventListener("error", done);
            active--; next();
          };
          var onLoad = function () {
            var d = img.decode ? img.decode().catch(function () {}) : Promise.resolve();
            d.then(done);
          };
          if (img.complete && img.naturalWidth) { onLoad(); return; }
          img.addEventListener("load", onLoad);
          img.addEventListener("error", done);
          img.loading = "eager"; // starts the fetch now, with the same srcset choice
        })(queue.shift());
      }
    }
    var idle = window.requestIdleCallback || function (cb) { return setTimeout(cb, 200); };
    function start() { idle(next, { timeout: 1500 }); }
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
  }

  smoothScroll();
  fillSlots();
  renderFilms();
  renderStills();
  renderGrades();
  renderSounds();
  renderDisciplines();
  opening();
  motion();
  warmImages();
})();
