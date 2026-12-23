(function () {
  /* global React, PixelGrid, PixelIcon, PixelDivider, TECH_ICONS, SPRITES */
  // ─────────────────────────────────────────────────────────────
  // Pages — Home, About, Projects
  // ─────────────────────────────────────────────────────────────

  const {
    useState,
    useEffect,
    useRef
  } = React;

  // ###### TYPEWRITER (ref-driven, no React re-renders) ######
  // The previous version stored the in-progress text in useState, so every
  // character ticked a full HomePage re-render (~14–28×/s). That reconciliation
  // work blocked the main thread and made the leaf-trail RAF skip frames in
  // sync with the typing cadence. This version writes textContent directly to
  // a DOM node via a ref — React is at rest during typing.
  function useTypewriter(phrases, {
    speed = 70,
    pauseAfter = 1800,
    deleteSpeed = 35,
    paused = false
  } = {}) {
    const ref = useRef(null);
    const pausedRef = useRef(paused);
    useEffect(() => {
      pausedRef.current = paused;
    }, [paused]);
    useEffect(() => {
      const el = ref.current;
      if (!el) return;
      let text = "";
      let phraseIdx = 0;
      let deleting = false;
      let timer = 0;
      let cancelled = false;
      function paint() {
        // Non-breaking space when empty so the inline baseline stays put and
        // the cursor doesn't shift onto a different line for a frame.
        el.textContent = text === "" ? " " : text;
      }
      paint();
      function step() {
        if (cancelled) return;
        if (pausedRef.current) {
          timer = setTimeout(step, 150);
          return;
        }
        const current = phrases[phraseIdx % phrases.length];
        if (!deleting && text === current) {
          timer = setTimeout(() => {
            deleting = true;
            step();
          }, pauseAfter);
        } else if (deleting && text === "") {
          deleting = false;
          phraseIdx++;
          step();
        } else {
          timer = setTimeout(() => {
            text = deleting ? text.slice(0, -1) : current.slice(0, text.length + 1);
            paint();
            step();
          }, deleting ? deleteSpeed : speed);
        }
      }
      step();
      return () => {
        cancelled = true;
        clearTimeout(timer);
      };
    }, [phrases, speed, pauseAfter, deleteSpeed]);
    return ref;
  }

  // Hero phrases live at module scope so the array reference is stable across
  // renders — keeps the typewriter effect from re-mounting on every parent re-render.
  const HERO_PHRASES = ["Creative Technologist & Design Engineer", "Still learning how to ask better questions.", "Currently debugging my prompts.", "Usually fixing something.", "I make things, then refine them too much.", "Still becoming whoever I’m supposed to be."];

  // ──────────── HOME ────────────
  function HomePage({
    onNav,
    tweaks,
    paused = false
  }) {
    const tagRef = useTypewriter(HERO_PHRASES, {
      paused
    });
    const goToStack = () => {
      onNav("about");
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const el = document.getElementById("tech-stack");
        if (el) el.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }));
    };
    return /*#__PURE__*/React.createElement("section", {
      className: "page-inner hero fade-in"
    }, /*#__PURE__*/React.createElement("div", {
      className: "eyebrow"
    }, /*#__PURE__*/React.createElement("span", {
      className: "rule"
    }), /*#__PURE__*/React.createElement("span", null, "PORTFOLIO \xB7 2026")), /*#__PURE__*/React.createElement("h1", null, "Hey there, ", /*#__PURE__*/React.createElement("br", null), "I\u2019m ", /*#__PURE__*/React.createElement("em", null, "Cristian"), "."), /*#__PURE__*/React.createElement("p", {
      className: "tagline"
    }, /*#__PURE__*/React.createElement("span", {
      ref: tagRef
    }, "\xA0"), /*#__PURE__*/React.createElement("span", {
      className: "cursor"
    })), /*#__PURE__*/React.createElement("p", {
      className: "hero-blurb"
    }, "A creative technologist and design engineer based in Bucharest. I build server-side applications by day and design in my free time. This is my own little plot of the internet. Quiet, green, occasionally pixelated."), /*#__PURE__*/React.createElement("div", {
      className: "cta-row"
    }, /*#__PURE__*/React.createElement("button", {
      className: "btn",
      onClick: () => onNav("projects")
    }, "View projects", /*#__PURE__*/React.createElement("span", {
      className: "arrow"
    }, "\u2192")), /*#__PURE__*/React.createElement("button", {
      className: "btn ghost",
      onClick: () => onNav("about")
    }, "About me")),
    // pixel divider
    tweaks.showPixelArt && /*#__PURE__*/React.createElement(PixelDivider, {
      width: 460
    }), /*#__PURE__*/React.createElement("div", {
      className: "hero-meta"
    }, /*#__PURE__*/React.createElement("div", null, "Based in", /*#__PURE__*/React.createElement("strong", null, "Bucharest, Romania")), /*#__PURE__*/React.createElement("div", {
      className: "meta-link",
      role: "button",
      tabIndex: 0,
      onClick: goToStack,
      onKeyDown: e => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          goToStack();
        }
      },
      title: "See full tech stack"
    }, "Practice", /*#__PURE__*/React.createElement("strong", null, "Backend \xB7 Interfaces \xB7 Craft")), /*#__PURE__*/React.createElement("div", null, "Status", /*#__PURE__*/React.createElement("strong", null, /*#__PURE__*/React.createElement("span", {
      className: "status-dot",
      "aria-hidden": "true"
    }), "Open to collaboration"))));
  }

  // ──────────── ABOUT ────────────
  function AboutPage({
    tweaks
  }) {
    const techStack = ["Java", "Spring Boot", "JPA", "Thymeleaf", "Python", "Flask", "PostgreSQL", "MySQL", "SQL", "Docker", "Postman", "REST APIs", "HTML", "CSS", "JavaScript", "Alpine.js", "Bootstrap", "Git", "GitHub", "Linux", "Prompting", "Claude Code", "DaVinci Resolve", "Ableton Live"];
    const timeline = [{
      year: "2025",
      title: "Systems, workflows & LLMs",
      body: "Exploring AI-assisted workflows, prompting, automation, and quieter ways to build useful things."
    }, {
      year: "2024",
      title: "Server-side & data work",
      body: "Application logic, PostgreSQL, PDF generation, registry systems in Java / Spring Boot."
    }, {
      year: "2023",
      title: "Freelance projects",
      body: "Small client sites, landing pages, and odd commissions. First taste of real briefs, real deadlines, and real feedback."
    }, {
      year: "2022",
      title: "Deeper into the JVM",
      body: "Picked up Spring Boot + Thymeleaf, started shipping passion projects."
    }, {
      year: "2021",
      title: "First serious front-end work",
      body: "HTML, CSS, JavaScript, Bootstrap. Started building interfaces from scratch."
    }, {
      year: "2015",
      title: "Recording & sound exploration",
      body: "Focused on recording, mixing, sound design, and home studio experimentation. Learned patience, repetition, and attention to detail."
    }, {
      year: "2010",
      title: "Music & instrument years",
      body: "Spent years learning instruments, music theory, practice discipline, and creative expression."
    }, {
      year: "2006",
      title: "First Turbo Pascal game",
      body: "Built a tiny text-based game in Turbo Pascal. Realized code could create worlds."
    }];
    return /*#__PURE__*/React.createElement("section", {
      className: "page-inner about-wrap fade-in"
    }, /*#__PURE__*/React.createElement("div", {
      className: "about-kicker"
    }, "About me"), /*#__PURE__*/React.createElement("div", {
      className: "about-hero"
    }, /*#__PURE__*/React.createElement("div", {
      className: "about-hero-text"
    }, /*#__PURE__*/React.createElement("h1", null, "Creative technologist & design engineer,", /*#__PURE__*/React.createElement("br", null), "always improving and ", /*#__PURE__*/React.createElement("em", null, "refining"), ".")), /*#__PURE__*/React.createElement("div", {
      className: "about-portrait"
    }, /*#__PURE__*/React.createElement("img", {
      src: "resources/images/me.webp",
      alt: "Cristian Gabriel",
      loading: "lazy",
      decoding: "async"
    }))), /*#__PURE__*/React.createElement("div", {
      className: "about-body",
      style: {
        marginTop: 28
      }
    }, /*#__PURE__*/React.createElement("p", null, "My name is Cristian Gabriel. I\u2019m a creative technologist and design engineer focused on building practical, well-structured solutions, with a strong foundation in ", /*#__PURE__*/React.createElement("strong", null, "HTML"), ", ", /*#__PURE__*/React.createElement("strong", null, "CSS"), ",", " ", /*#__PURE__*/React.createElement("strong", null, "JavaScript"), ", and ", /*#__PURE__*/React.createElement("strong", null, "Bootstrap"), "."), /*#__PURE__*/React.createElement("p", null, "This website is a personal portfolio showcasing my private passion projects, built independently outside of client or commercial work. I primarily work with ", /*#__PURE__*/React.createElement("strong", null, "Java"), " and", " ", /*#__PURE__*/React.createElement("strong", null, "Spring Boot"), ", building server-side applications using ", /*#__PURE__*/React.createElement("strong", null, "Thymeleaf"), " and working with relational databases through ", /*#__PURE__*/React.createElement("strong", null, "SQL"), ", ", /*#__PURE__*/React.createElement("strong", null, "PostgreSQL"), ", and ", /*#__PURE__*/React.createElement("strong", null, "MySQL"), ". My work involves implementing application logic, handling data from the database, and generating documents such as ", /*#__PURE__*/React.createElement("strong", null, "PDF reports"), "."), /*#__PURE__*/React.createElement("p", null, "I develop mainly on ", /*#__PURE__*/React.createElement("strong", null, "Linux-based systems"), ", use", " ", /*#__PURE__*/React.createElement("strong", null, "Git"), " and ", /*#__PURE__*/React.createElement("strong", null, "GitHub"), " for version control, and follow clean, maintainable development practices. I also use ", /*#__PURE__*/React.createElement("strong", null, "LLM prompting"), " as a practical tool to support development and analysis tasks.")), tweaks.showPixelArt && /*#__PURE__*/React.createElement(PixelDivider, {
      width: 480
    }), /*#__PURE__*/React.createElement("div", {
      id: "tech-stack",
      className: "section-label"
    }, /*#__PURE__*/React.createElement("h2", null, "Tech ", /*#__PURE__*/React.createElement("em", null, "stack"))), /*#__PURE__*/React.createElement("div", {
      className: "tech-grid"
    }, techStack.map(name => /*#__PURE__*/React.createElement("div", {
      key: name,
      className: "tech-cell"
    }, tweaks.showPixelArt ? /*#__PURE__*/React.createElement(PixelIcon, {
      name: name,
      scale: 2
    }) : /*#__PURE__*/React.createElement("div", {
      style: {
        width: 16,
        height: 16,
        background: "var(--moss-soft)",
        borderRadius: 3
      }
    }), /*#__PURE__*/React.createElement("span", {
      className: "label"
    }, name)))), /*#__PURE__*/React.createElement("div", {
      className: "section-label"
    }, /*#__PURE__*/React.createElement("h2", null, "A short ", /*#__PURE__*/React.createElement("em", null, "timeline"))), /*#__PURE__*/React.createElement("div", {
      className: "timeline"
    }, timeline.map(t => {
      const yearEl = t.year === "2023" ? /*#__PURE__*/React.createElement("a", {
        className: "timeline-year",
        href: "archive/old%20design/index.html",
        target: "_blank",
        rel: "noopener"
      }, t.year) : /*#__PURE__*/React.createElement("div", {
        className: "timeline-year"
      }, t.year);
      return /*#__PURE__*/React.createElement("div", {
        key: t.year,
        className: "timeline-row"
      }, yearEl, /*#__PURE__*/React.createElement("div", {
        className: "timeline-body"
      }, /*#__PURE__*/React.createElement("strong", null, t.title), /*#__PURE__*/React.createElement("span", null, t.body)));
    })));
  }

  // ──────────── PROJECTS ────────────
  // Brand marks (Simple Icons, CC0), drawn in the card's own ink colour.
  const STREAM_ICONS = {
    spotify: "M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z",
    appleMusic: "M23.994 6.124a9.23 9.23 0 00-.24-2.19c-.317-1.31-1.062-2.31-2.18-3.043a5.022 5.022 0 00-1.877-.726 10.496 10.496 0 00-1.564-.15c-.04-.003-.083-.01-.124-.013H5.986c-.152.01-.303.017-.455.026-.747.043-1.49.123-2.193.4-1.336.53-2.3 1.452-2.865 2.78-.192.448-.292.925-.363 1.408-.056.392-.088.785-.1 1.18 0 .032-.007.062-.01.093v12.223c.01.14.017.283.027.424.05.815.154 1.624.497 2.373.65 1.42 1.738 2.353 3.234 2.801.42.127.856.187 1.293.228.555.053 1.11.06 1.667.06h11.03a12.5 12.5 0 001.57-.1c.822-.106 1.596-.35 2.295-.81a5.046 5.046 0 001.88-2.207c.186-.42.293-.87.37-1.324.113-.675.138-1.358.137-2.04-.002-3.8 0-7.595-.003-11.393zm-6.423 3.99v5.712c0 .417-.058.827-.244 1.206-.29.59-.76.962-1.388 1.14-.35.1-.706.157-1.07.173-.95.045-1.773-.6-1.943-1.536a1.88 1.88 0 011.038-2.022c.323-.16.67-.25 1.018-.324.378-.082.758-.153 1.134-.24.274-.063.457-.23.51-.516a.904.904 0 00.02-.193c0-1.815 0-3.63-.002-5.443a.725.725 0 00-.026-.185c-.04-.15-.15-.243-.304-.234-.16.01-.318.035-.475.066-.76.15-1.52.303-2.28.456l-2.325.47-1.374.278c-.016.003-.032.01-.048.013-.277.077-.377.203-.39.49-.002.042 0 .086 0 .13-.002 2.602 0 5.204-.003 7.805 0 .42-.047.836-.215 1.227-.278.64-.77 1.04-1.434 1.233-.35.1-.71.16-1.075.172-.96.036-1.755-.6-1.92-1.544-.14-.812.23-1.685 1.154-2.075.357-.15.73-.232 1.108-.31.287-.06.575-.116.86-.177.383-.083.583-.323.6-.714v-.15c0-2.96 0-5.922.002-8.882 0-.123.013-.25.042-.37.07-.285.273-.448.546-.518.255-.066.515-.112.774-.165.733-.15 1.466-.296 2.2-.444l2.27-.46c.67-.134 1.34-.27 2.01-.403.22-.043.442-.088.663-.106.31-.025.523.17.554.482.008.073.012.148.012.223.002 1.91.002 3.822 0 5.732z",
    youtubeMusic: "M12 0C5.376 0 0 5.376 0 12s5.376 12 12 12 12-5.376 12-12S18.624 0 12 0zm0 19.104c-3.924 0-7.104-3.18-7.104-7.104S8.076 4.896 12 4.896s7.104 3.18 7.104 7.104-3.18 7.104-7.104 7.104zm0-13.332c-3.432 0-6.228 2.796-6.228 6.228S8.568 18.228 12 18.228s6.228-2.796 6.228-6.228S15.432 5.772 12 5.772zM9.684 15.54V8.46L15.816 12l-6.132 3.54z",
    amazonMusic: "M.045 18.02c.072-.116.187-.124.348-.022 3.636 2.11 7.594 3.166 11.87 3.166 2.852 0 5.668-.533 8.447-1.595l.315-.14c.138-.06.234-.1.293-.13.226-.088.39-.046.525.13.12.174.09.336-.12.48-.256.19-.6.41-1.006.654-1.244.743-2.64 1.316-4.185 1.726a17.617 17.617 0 01-10.951-.577 17.88 17.88 0 01-5.43-3.35c-.1-.074-.151-.15-.151-.22 0-.047.021-.09.051-.13zm6.565-6.218c0-1.005.247-1.863.743-2.577.495-.71 1.17-1.25 2.04-1.615.796-.335 1.756-.575 2.912-.72.39-.046 1.033-.103 1.92-.174v-.37c0-.93-.105-1.558-.3-1.875-.302-.43-.78-.65-1.44-.65h-.182c-.48.046-.896.196-1.246.46-.35.27-.575.63-.675 1.096-.06.3-.206.465-.435.51l-2.52-.315c-.248-.06-.372-.18-.372-.39 0-.046.007-.09.022-.15.247-1.29.855-2.25 1.82-2.88.976-.616 2.1-.975 3.39-1.05h.54c1.65 0 2.957.434 3.888 1.29.135.15.27.3.405.48.12.165.224.314.283.45.075.134.15.33.195.57.06.254.105.42.135.51.03.104.062.3.076.615.01.313.02.493.02.553v5.28c0 .376.06.72.165 1.036.105.313.21.54.315.674l.51.674c.09.136.136.256.136.36 0 .12-.06.226-.18.314-1.2 1.05-1.86 1.62-1.963 1.71-.165.135-.375.15-.63.045a6.062 6.062 0 01-.526-.496l-.31-.347a9.391 9.391 0 01-.317-.42l-.3-.435c-.81.886-1.603 1.44-2.4 1.665-.494.15-1.093.227-1.83.227-1.11 0-2.04-.343-2.76-1.034-.72-.69-1.08-1.665-1.08-2.94l-.05-.076zm3.753-.438c0 .566.14 1.02.425 1.364.285.34.675.512 1.155.512.045 0 .106-.007.195-.02.09-.016.134-.023.166-.023.614-.16 1.08-.553 1.424-1.178.165-.28.285-.58.36-.91.09-.32.12-.59.135-.8.015-.195.015-.54.015-1.005v-.54c-.84 0-1.484.06-1.92.18-1.275.36-1.92 1.17-1.92 2.43l-.035-.02zm9.162 7.027c.03-.06.075-.11.132-.17.362-.243.714-.41 1.05-.5a8.094 8.094 0 011.612-.24c.14-.012.28 0 .41.03.65.06 1.05.168 1.172.33.063.09.099.228.099.39v.15c0 .51-.149 1.11-.424 1.8-.278.69-.664 1.248-1.156 1.68-.073.06-.14.09-.197.09-.03 0-.06 0-.09-.012-.09-.044-.107-.12-.064-.24.54-1.26.806-2.143.806-2.64 0-.15-.03-.27-.087-.344-.145-.166-.55-.257-1.224-.257-.243 0-.533.016-.87.046-.363.045-.7.09-1 .135-.09 0-.148-.014-.18-.044-.03-.03-.036-.047-.02-.077 0-.017.006-.03.02-.063v-.06z",
    tidal: "M12.012 3.992L8.008 7.996 4.004 3.992 0 7.996 4.004 12l4.004-4.004L12.012 12l-4.004 4.004 4.004 4.004 4.004-4.004L12.012 12l4.004-4.004-4.004-4.004zM16.042 7.996l3.979-3.979L24 7.996l-3.979 3.979z",
    deezer: "M.693 10.024c.381 0 .693-1.256.693-2.807 0-1.55-.312-2.807-.693-2.807C.312 4.41 0 5.666 0 7.217s.312 2.808.693 2.808ZM21.038 1.56c-.364 0-.684.805-.91 2.096C19.765 1.446 19.184 0 18.526 0c-.78 0-1.464 2.036-1.784 5-.312-2.158-.788-3.536-1.325-3.536-.745 0-1.386 2.704-1.62 6.472-.442-1.932-1.083-3.145-1.793-3.145s-1.35 1.213-1.793 3.145c-.242-3.76-.874-6.463-1.628-6.463-.537 0-1.013 1.378-1.325 3.535C6.938 2.036 6.262 0 5.474 0c-.658 0-1.247 1.447-1.602 3.665-.217-1.291-.546-2.105-.91-2.105-.675 0-1.221 2.807-1.221 6.272 0 3.466.546 6.273 1.221 6.273.277 0 .537-.476.736-1.273.32 2.928.996 4.938 1.776 4.938.606 0 1.143-1.204 1.507-3.11.251 3.622.875 6.195 1.602 6.195.46 0 .875-1.023 1.187-2.677C10.142 21.6 11 24 12.004 24c1.005 0 1.863-2.4 2.235-5.822.312 1.654.727 2.677 1.186 2.677.728 0 1.352-2.573 1.603-6.195.364 1.906.9 3.11 1.507 3.11.78 0 1.455-2.01 1.775-4.938.208.797.46 1.273.737 1.273.675 0 1.22-2.807 1.22-6.273-.008-3.457-.553-6.272-1.23-6.272ZM23.307 10.024c.381 0 .693-1.256.693-2.807 0-1.55-.312-2.807-.693-2.807-.381 0-.693 1.256-.693 2.807s.312 2.808.693 2.808Z"
  };
  function ProjectsPage({
    tweaks
  }) {
    const projects = [{
      name: "Vatra: The Listening Woods",
      tagline: "A text-based survival story set in a cold cabin in the Carpathian woods. Keep the fire burning, find the others, and mind what is listening.",
      tech: ["HTML", "CSS", "JavaScript"],
      url: "https://playvatra.com/",
      cta: "Play the game",
      thumb: "resources/images/Projects/vatra.webp",
      thumbLabel: "VATRA · LIVE"
    }, {
      name: "Light & Matter",
      tagline: "A single-page portfolio for the handmade lamps I build from driftwood, walnut and salvaged engine parts.",
      tech: ["HTML", "CSS", "JavaScript"],
      url: "light-and-matter/",
      cta: "See the project",
      thumb: "resources/images/Projects/light-and-matter.webp",
      thumbLabel: "LIGHT & MATTER"
    }, {
      name: "QuickPaste",
      tagline: "Save text clips from any website as notes in a tidy collection. A Chrome extension that lives in your toolbar.",
      tech: ["Chrome API", "JavaScript"],
      url: "Quickpaste/quickpaste.html",
      cta: "See the project",
      thumb: "resources/images/Projects/quickpaste.webp",
      thumbLabel: "QUICKPASTE"
    }, {
      name: "Impostor",
      tagline: "A mobile-first social game where players try to spot the hidden impostor among friends.",
      tech: ["HTML", "CSS", "JavaScript"],
      url: "https://impostorgame.top/",
      cta: "Play the game",
      thumb: "resources/images/Projects/impostorGame.webp",
      thumbLabel: "IMPOSTOR · LIVE"
    }, {
      name: "tapedeck.local",
      tagline: "A local-first web audio extractor. Pulls audio as MP3, M4A, Opus, WAV, or FLAC, all on your machine, locally and privately.",
      tech: ["Python", "Flask", "yt-dlp"],
      url: "tapedeck/tapedeck.html",
      cta: "See the project",
      thumb: "resources/images/Projects/02-queue-working.webp",
      thumbLabel: "TAPEDECK.LOCAL",
      thumbFit: "contain"
    }, {
      name: "OFFGRID",
      tagline: "Concept site for a fictional outdoor equipment brand. A scroll-driven product story, a kit configurator, a small journal and a working bag, with hand-drawn product elevations.",
      tech: ["React", "TypeScript", "GSAP", "Lenis"],
      url: "offgrid/",
      cta: "See the concept",
      thumb: "resources/images/Projects/offgrid.webp",
      thumbLabel: "OFFGRID · CONCEPT"
    }, {
      name: "hinata",
      tagline: "Concept site for a fictional Japanese-minimalist coffee bar. Bilingual, with menu, gallery, live opening hours and a scroll-driven story.",
      tech: ["HTML", "CSS", "JavaScript", "GSAP"],
      url: "hinata/",
      cta: "See the concept",
      thumb: "resources/images/Projects/hinata.webp",
      thumbLabel: "HINATA · CONCEPT"
    }, {
      name: "VERS Coffee Roasters",
      tagline: "Concept site for a fictional specialty roastery. Bilingual, with a tabbed menu, horizontal gallery, spinning vinyl and live opening hours.",
      tech: ["HTML", "CSS", "JavaScript", "GSAP", "Lenis"],
      url: "vers/",
      cta: "See the concept",
      thumb: "resources/images/Projects/vers.webp",
      thumbLabel: "VERS · CONCEPT"
    }, {
      name: "AETHR",
      tagline: "Concept site for a fictional design house of sculptural objects. Real-time 3D glass in the browser, a material lab, a page for each object and a walk-through gallery.",
      tech: ["TypeScript", "Three.js", "WebGL", "GSAP"],
      url: "aethr/",
      cta: "See the concept",
      thumb: "resources/images/Projects/aethr.webp",
      thumbLabel: "AETHR · CONCEPT"
    }, {
      name: "seperformancearts",
      tagline: "A bilingual site for a fire and flow performer: a cinematic night-sky hero, show list, gallery and a booking form for festivals, weddings and private events.",
      tech: ["HTML", "CSS", "JavaScript", "Lenis"],
      url: "seperformance/",
      cta: "See the project",
      thumb: "resources/images/Projects/seperformance.webp",
      thumbLabel: "SEPERFORMANCEARTS"
    }, {
      name: "RetroRadar",
      tagline: "A self-hosted buying assistant for vintage audio. Scans 18 EU marketplaces for broken or underpriced cassette decks and Walkmans, checks each ad is still live, estimates resale margin, and emails a digest every morning.",
      tech: ["Python", "FastAPI", "Raspberry Pi"],
      url: "https://github.com/cristiangabriel88/tapeDealRadar#readme",
      cta: "View on GitHub",
      thumb: "resources/images/Projects/retroradar.webp",
      thumbLabel: "RETRORADAR"
    }, {
      name: "FourChess",
      tagline: "Chess for four on a 12×12 cross-shaped board. The armies start outside an empty centre, and the last king standing wins. Play friends online, or fill the table with bots on three difficulty levels.",
      tech: ["Node.js", "Socket.io", "JavaScript"],
      url: "https://github.com/cristiangabriel88/fourChess#readme",
      cta: "View on GitHub",
      thumb: "resources/images/Projects/fourchess.webp",
      thumbLabel: "FOURCHESS"
    }, {
      name: "PDF Compressor",
      tagline: "A desktop app that shrinks PDFs without rasterizing text or vector art. Drop in files, press Compress, and get smaller copies next to the originals. In English and Romanian.",
      tech: ["Python", "Tkinter", "PyMuPDF"],
      url: "https://github.com/cristiangabriel88/PDF-Compressor#readme",
      cta: "View on GitHub",
      thumb: "resources/images/Projects/pdf-compressor.webp",
      thumbLabel: "PDF COMPRESSOR",
      thumbFit: "contain"
    }, {
      name: "Loopretto",
      tagline: "A transcription tool for musicians. Loop, slow down, find your notes.",
      tech: ["Python"],
      url: "https://github.com/cristiangabriel88/loopretto#readme",
      cta: "View on GitHub",
      thumb: "resources/images/Projects/loopretto.webp",
      thumbLabel: "LOOPRETTO"
    }, {
      name: "Stanley Van Adventures",
      tagline: "A YouTube channel of wordless, slow-paced van camping in a 1993 VW T4. Rain, fog, forest paths and tea brewed in the van, with nature doing all the talking.",
      tech: ["DaVinci Resolve", "Color grading", "Ableton Live", "Sound design"],
      url: "https://stanleyvanadventures.com/",
      cta: "Visit the site",
      externalLinks: [{
        label: "Watch on YouTube",
        url: "https://www.youtube.com/@stanley_van_adventures"
      }],
      thumb: "resources/images/Projects/stanley-van-adventures.webp",
      thumbLabel: "STANLEY VAN ADVENTURES"
    },
    // {
    //   name: "Trendalizer",
    //   tagline:
    //     "Scrapes a website for its 5 most common keywords and graphs their interest trend over time.",
    //   tech: ["Python", "Trends API"],
    //   url: null,
    //   cta: "View on GitHub",
    //   thumb: "resources/images/Projects/Trendalizer.webp",
    //   thumbLabel: "TRENDALIZER",
    //   thumbFit: "contain",
    // },
    {
      name: "Instrumental Music",
      tagline: "Instrumental pieces I write, play, record and produce myself, on guitar, keyboard, clarinet and saxophone. Released as Cristian Gabriel on all major streaming platforms.",
      tech: ["Guitar", "Keyboard", "Clarinet", "Saxophone", "Production"],
      url: "https://open.spotify.com/artist/7x6SEJAzo7JtDTM9dBUyic",
      ctas: [{
        label: "Listen on Spotify",
        url: "https://open.spotify.com/artist/7x6SEJAzo7JtDTM9dBUyic"
      }, {
        label: "YouTube Music",
        url: "https://music.youtube.com/channel/UCrQwre85V84Dek64ITng0DQ"
      }],
      thumb: "resources/images/Projects/cristian-gabriel-music.webp",
      thumbLabel: "A NEW LIGHT",
      links: [{
        label: "Spotify",
        url: "https://open.spotify.com/artist/7x6SEJAzo7JtDTM9dBUyic",
        icon: STREAM_ICONS.spotify
      }, {
        label: "Apple Music",
        url: "https://music.apple.com/artist/cristian-gabriel/1549343151",
        icon: STREAM_ICONS.appleMusic
      }, {
        label: "YouTube Music",
        url: "https://music.youtube.com/channel/UCrQwre85V84Dek64ITng0DQ",
        icon: STREAM_ICONS.youtubeMusic
      }, {
        label: "Amazon Music",
        url: "https://music.amazon.com/search/Cristian%20Gabriel",
        icon: STREAM_ICONS.amazonMusic
      }, {
        label: "Tidal",
        url: "https://tidal.com/search?q=Cristian%20Gabriel",
        icon: STREAM_ICONS.tidal
      }, {
        label: "Deezer",
        url: "https://www.deezer.com/artist/5479270",
        icon: STREAM_ICONS.deezer
      }]
    }];
    return /*#__PURE__*/React.createElement("section", {
      className: "page-inner projects-wrap fade-in"
    }, /*#__PURE__*/React.createElement("div", {
      className: "about-kicker"
    }, "Projects"), /*#__PURE__*/React.createElement("h1", null, "Things I\u2019ve ", /*#__PURE__*/React.createElement("em", null, "made"), "."), /*#__PURE__*/React.createElement("p", {
      className: "projects-intro"
    }, "A handful of personal projects, built outside of client work, for the joy of it. Each one was a chance to learn something specific, ship something real, and overengineer a little."), tweaks.showPixelArt && /*#__PURE__*/React.createElement(PixelDivider, {
      width: 520
    }), /*#__PURE__*/React.createElement("div", {
      className: "project-grid"
    }, projects.map((p, i) => /*#__PURE__*/React.createElement(ProjectCard, {
      key: p.name,
      project: p,
      index: i
    }))));
  }
  // Inner links live inside the card's own <a>, so they open via script
  // and stop the click from also following the card link.
  const openExternal = url => e => {
    e.preventDefault();
    e.stopPropagation();
    window.open(url, "_blank", "noopener,noreferrer");
  };
  function ProjectCard({
    project,
    index
  }) {
    // Cards with their own outbound links (e.g. "Watch on YouTube") can't be one
    // big <a>: links can't nest. The card becomes a <div> with an invisible link
    // stretched over it, and the outbound links are real <a>s sitting above it,
    // so they open the destination directly (and the app, on phones).
    const stretched = !!(project.url && project.externalLinks);
    // Internal pages open in the same tab so browser back returns here.
    const target = project.url && !project.internal ? "_blank" : undefined;
    const rel = project.url && !project.internal ? "noopener noreferrer" : undefined;
    return React.createElement(project.url && !stretched ? "a" : "div", {
      className: "project-card",
      href: !stretched ? project.url || undefined : undefined,
      target: !stretched ? target : undefined,
      rel: !stretched ? rel : undefined
    }, stretched ? /*#__PURE__*/React.createElement("a", {
      className: "project-card-link",
      href: project.url,
      target: target,
      rel: rel,
      "aria-label": project.name + ": " + project.cta
    }) : null, project.thumb ? /*#__PURE__*/React.createElement("div", {
      className: "project-thumb"
    }, /*#__PURE__*/React.createElement("img", {
      src: project.thumb,
      alt: project.name,
      loading: "lazy",
      decoding: "async",
      style: project.thumbFit ? {
        objectFit: project.thumbFit
      } : undefined
    })) : /*#__PURE__*/React.createElement("div", {
      className: "project-thumb placeholder"
    }, project.thumbLabel), /*#__PURE__*/React.createElement("div", {
      className: "project-body"
    }, /*#__PURE__*/React.createElement("div", {
      className: "project-name"
    }, project.name.split(" ").map((w, i) => i === 0 ? /*#__PURE__*/React.createElement(React.Fragment, {
      key: i
    }, w, " ") : /*#__PURE__*/React.createElement("em", {
      key: i
    }, w + " "))), /*#__PURE__*/React.createElement("div", {
      className: "project-desc"
    }, project.tagline), /*#__PURE__*/React.createElement("div", {
      className: "project-tech"
    }, project.tech.map(t => /*#__PURE__*/React.createElement("span", {
      key: t
    }, t))), project.url && !project.ctas && !project.externalLinks && /*#__PURE__*/React.createElement("div", {
      className: "project-cta"
    }, project.cta, /*#__PURE__*/React.createElement("span", {
      className: "arrow"
    }, "\u2192")), project.externalLinks && /*#__PURE__*/React.createElement("div", {
      className: "project-ctas"
    }, /*#__PURE__*/React.createElement("span", {
      className: "project-cta"
    }, project.cta, /*#__PURE__*/React.createElement("span", {
      className: "arrow"
    }, "\u2192")), project.externalLinks.map(c => /*#__PURE__*/React.createElement("a", {
      key: c.label,
      className: "project-cta project-cta-out",
      href: c.url,
      target: "_blank",
      rel: "noopener noreferrer"
    }, c.label, /*#__PURE__*/React.createElement("span", {
      className: "arrow"
    }, "\u2192")))), project.ctas && /*#__PURE__*/React.createElement("div", {
      className: "project-ctas"
    }, project.ctas.map(c => {
      const open = openExternal(c.url);
      return /*#__PURE__*/React.createElement("span", {
        key: c.label,
        className: "project-cta",
        role: "link",
        tabIndex: 0,
        onClick: open,
        onKeyDown: e => {
          if (e.key === "Enter" || e.key === " ") open(e);
        }
      }, c.label, /*#__PURE__*/React.createElement("span", {
        className: "arrow"
      }, "\u2192"));
    })), project.links && /*#__PURE__*/React.createElement("div", {
      className: "project-links"
    }, project.links.map(l => {
      const open = openExternal(l.url);
      return /*#__PURE__*/React.createElement("span", {
        key: l.label,
        className: "project-link",
        role: "link",
        tabIndex: 0,
        title: l.label,
        "aria-label": l.label,
        onClick: open,
        onKeyDown: e => {
          if (e.key === "Enter" || e.key === " ") open(e);
        }
      }, /*#__PURE__*/React.createElement("svg", {
        viewBox: "0 0 24 24",
        width: "22",
        height: "22",
        "aria-hidden": "true"
      }, /*#__PURE__*/React.createElement("path", {
        d: l.icon,
        fill: "currentColor"
      })));
    }))));
  }
  Object.assign(window, {
    HomePage,
    AboutPage,
    ProjectsPage
  });
})();
