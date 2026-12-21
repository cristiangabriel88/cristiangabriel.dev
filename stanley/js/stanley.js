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
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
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
      intro.appendChild(picture(DATA.intro.slug ? "stills/" + DATA.intro.slug : "", DATA.intro.alt, { sizes: "(max-width: 700px) 80vw, 40vw" }));
      intro.appendChild(el("figcaption", null, [sourceLink(DATA.intro.film, DATA.intro.t)]));
    }
    var studio = DATA.studio || {};
    var van = $('[data-slot="van"]');
    if (van && studio.van) {
      van.classList.add("reveal-image");
      van.appendChild(picture("stills/" + studio.van.slug, studio.van.alt));
      van.appendChild(el("figcaption", null, [sourceLink(studio.van.film, studio.van.t)]));
    }
    var details = $('[data-slot="details"]');
    if (details && studio.details) studio.details.forEach(function (d) {
      details.appendChild(el("figure", { class: "reveal-image" }, [
        picture("stills/" + d.slug, d.alt, { sizes: "(max-width: 700px) 50vw, 22vw" }),
        el("figcaption", null, [sourceLink(d.film, d.t)]),
      ]));
    });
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
  function frameFigure(s, kind) {
    var index = frames.length;
    frames.push(s);
    var sizes = kind === "full" ? "100vw" : kind === "wide" ? "(max-width: 700px) 100vw, 82vw" : kind === "pair-large" ? "(max-width: 700px) 92vw, 58vw" : "(max-width: 700px) 70vw, 40vw";
    var cls = "frame reveal-image frame--" + (s.layout === "inset" ? "inset-" + (s.side || "right") : s.layout);
    return el("figure", { class: cls }, [
      el("button", { class: "frame-open", type: "button", "data-frame": index, "aria-label": "View larger: " + s.alt }, [picture("stills/" + s.slug, s.alt, { sizes: sizes })]),
      el("figcaption", null, [s.caption ? el("span", { class: "frame-cap", text: s.caption }) : el("span"), sourceLink(s.film, s.t)]),
    ]);
  }
  function renderStills() {
    var host = $("[data-stills]");
    if (!host) return;
    var list = DATA.stills || [];
    var pairs = 0;
    for (var i = 0; i < list.length; i++) {
      var s = list[i];
      if (s.layout === "full") {
        host.appendChild(frameFigure(s, "full"));
      } else if (s.layout === "pair" && list[i + 1] && list[i + 1].layout === "pair") {
        var flipped = pairs++ % 2 === 1;
        host.appendChild(el("div", { class: "frame-row frame-row--pair" + (flipped ? " is-flipped" : "") }, [
          frameFigure(s, flipped ? "pair-small" : "pair-large"),
          frameFigure(list[i + 1], flipped ? "pair-large" : "pair-small"),
        ]));
        i++;
      } else {
        var one = s.layout === "pair" ? Object.assign({}, s, { layout: "wide" }) : s;
        host.appendChild(el("div", { class: "frame-row" }, [frameFigure(one, one.layout === "wide" ? "wide" : "inset")]));
      }
    }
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
    var cap = $("[data-viewer-caption]", viewer);
    cap.textContent = "";
    if (s.caption) cap.appendChild(el("span", { class: "viewer-cap", text: s.caption }));
    cap.appendChild(sourceLink(s.film, s.t));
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
    if (!(document.startViewTransition && thumb && !reduceMotion.matches)) { open(); return; }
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
          picture("stills/" + d.slug, d.alt, { sizes: "(max-width: 700px) 100vw, 58vw" }),
          el("figcaption", null, [sourceLink(d.film, d.t)]),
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

    // The moving version replaces the still only when it can play quietly and cheaply.
    var saveData = navigator.connection && navigator.connection.saveData;
    if (!host || reduceMotion.matches || saveData) return;
    var v = el("video", { muted: true, loop: true, playsinline: true, preload: "auto", "aria-hidden": "true", tabindex: "-1", poster: img ? img.currentSrc || img.src : null }, [
      el("source", { src: "media/hero/reeds.webm", type: "video/webm" }),
      el("source", { src: "media/hero/reeds.mp4", type: "video/mp4" }),
    ]);
    v.muted = true;
    var start = function () {
      host.appendChild(v);
      v.play().then(function () {
        v.addEventListener("playing", function () { v.classList.add("is-playing"); }, { once: true });
        if (!v.paused) v.classList.add("is-playing");
      }).catch(function () { v.remove(); });
    };
    if (document.readyState === "complete") start(); else window.addEventListener("load", start);
    // Pause the loop once it is scrolled away.
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (!v.isConnected) return; e.isIntersecting ? v.play().catch(function () {}) : v.pause(); });
    }).observe($("[data-opening]"));
  }

  /* ---------- reveals, parallax, top bar ---------- */
  function motion() {
    var targets = $$(".reveal, .reveal-image");
    var pending = [];
    var io = null;
    function reveal(t) { t.classList.add("is-in"); if (io) io.unobserve(t); }
    if (!("IntersectionObserver" in window) || reduceMotion.matches) {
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
    var drifting = reduceMotion.matches ? [] : $$(".frame--full .ph, .studio-van .ph, .closing-media .ph");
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

  fillSlots();
  renderFilms();
  renderStills();
  renderGrades();
  renderSounds();
  renderDisciplines();
  opening();
  motion();
})();
