(function () {
  /* global React */
  // ─────────────────────────────────────────────────────────────
  // Chrome — Sidebar, TopNav, BotanicalAnchor, Footer
  // Persistent across all pages
  // ─────────────────────────────────────────────────────────────

  const { useEffect, useState } = React;

  // ###### THEME (LIGHT / DARK) ######
  // Drives [data-theme="dark"] on <html>. theme-dark.css picks it up.
  // Persisted in localStorage so the choice sticks across reloads.
  const THEME_KEY = "cg.theme";
  function readStoredTheme() {
    try {
      return localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
    } catch (e) {
      return "light";
    }
  }
  function applyTheme(theme) {
    // Instant, seamless swap: suspend every CSS transition for the one frame
    // the theme flips, so all colours change together instead of each element
    // fading at its own speed. (See .theme-switching in styles.css.)
    const html = document.documentElement;
    html.classList.add("theme-switching");
    if (theme === "dark") html.setAttribute("data-theme", "dark");
    else html.removeAttribute("data-theme");
    // Force a style flush while transitions are off, then re-enable them.
    void window.getComputedStyle(html).color;
    void document.body.offsetHeight;
    // The accent observer in app.jsx rewrites --forest/--moss in a microtask
    // right after this; flush again so that lands with transitions still off.
    requestAnimationFrame(() => {
      void window.getComputedStyle(html).color;
      void document.body.offsetHeight;
      html.classList.remove("theme-switching");
    });
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {}
  }

  // Shared theme store, so the sidebar toggle (desktop) and the footer
  // toggle (mobile) always show and set the same theme.
  let currentTheme = readStoredTheme();
  const themeListeners = new Set();
  function setSharedTheme(theme) {
    currentTheme = theme;
    applyTheme(theme);
    themeListeners.forEach((fn) => fn(theme));
  }
  function useTheme() {
    const [theme, setTheme] = useState(currentTheme);
    useEffect(() => {
      themeListeners.add(setTheme);
      return () => themeListeners.delete(setTheme);
    }, []);
    const toggle = () =>
      setSharedTheme(currentTheme === "dark" ? "light" : "dark");
    return [theme, toggle];
  }
  function ThemeToggle({ className }) {
    const [theme, toggleTheme] = useTheme();
    return (
      <button
        className={className}
        onClick={toggleTheme}
        title={theme === "dark" ? "Light mode" : "Dark mode"}
        aria-label="Toggle theme"
      >
        <ThemeIcon theme={theme} />
      </button>
    );
  }

  // ###### SVG ICON SET ######
  // Stroke-based, forest green
  function Ico({ name }) {
    const common = {
      width: 18,
      height: 18,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 1.6,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": true,
      focusable: false,
    };
    if (name === "github")
      return (
        <svg {...common}>
          <path d="M9 19c-4.3 1.4-4.3-2.5-6-3M15 22v-4a3 3 0 0 0-.9-2.4c3-.3 6-1.5 6-6.7A5.2 5.2 0 0 0 18.7 5a4.8 4.8 0 0 0-.1-3.6S17.3 1 15 2.7a13.4 13.4 0 0 0-7 0C5.7 1 4.4 1.4 4.4 1.4A4.8 4.8 0 0 0 4.3 5a5.2 5.2 0 0 0-1.4 3.6c0 5.2 3 6.4 6 6.7A3 3 0 0 0 8 18v4" />
        </svg>
      );
    if (name === "linkedin")
      return (
        <svg {...common}>
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
          <rect x={2} y={9} width={4} height={12} />
          <circle cx={4} cy={4} r={2} />
        </svg>
      );
    if (name === "spotify")
      return (
        <svg {...common}>
          <circle cx={12} cy={12} r={10} />
          <path d="M7 9.6c3.3-1 7.2-.7 10 1M7.6 12.9c2.7-.8 5.8-.5 8.2.9M8.2 16c2.1-.6 4.4-.4 6.2.6" />
        </svg>
      );
    if (name === "pin")
      return (
        <svg {...common}>
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
          <circle cx={12} cy={10} r={3} />
        </svg>
      );
    if (name === "mail")
      return (
        <svg {...common}>
          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
          <path d="M22 6l-10 7L2 6" />
        </svg>
      );
    return null;
  }

  // ###### SIDEBAR ######
  function Sidebar({ onNav }) {
    useEffect(() => {
      applyTheme(currentTheme);
    }, []);
    return (
      <aside className="sidebar">
        <a
          className="brand"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            if (onNav) onNav("home");
          }}
          aria-label="Cristian Gabriel, Home"
          title="Home"
        >
          <span className="brand-mark">
            <svg viewBox="0 0 40 56" width={44} height={60} fill="none">
              <path
                d="M 20 54 C 20 44 18 36 18 28"
                stroke="var(--forest)"
                strokeWidth={1.4}
                strokeLinecap="round"
              />
              <path
                d="M 18 28 C 4 22 2 10 6 2 C 18 4 22 18 18 28 Z"
                fill="var(--forest)"
              />
              <path
                d="M 19 36 C 30 32 34 24 32 16 C 22 18 18 28 19 36 Z"
                stroke="var(--forest)"
                strokeWidth={1.3}
              />
              <circle cx={20} cy={54} r={1.4} fill="var(--forest)" />
            </svg>
          </span>
          <div className="brand-rule" />
          <div className="brand-name">
            <span>Cristian</span>
            <span>Gabriel</span>
          </div>
          <div className="brand-role">Creative Technologist &amp; Design Engineer</div>
        </a>
        <nav className="sidebar-socials" aria-label="Social and contact links">
          <a
            className="social"
            href="https://github.com/cristiangabriel88"
            target="_blank"
            rel="noopener"
          >
            <span className="social-ico">
              <Ico name="github" />
            </span>
            <span className="social-label">GitHub</span>
          </a>
          <a
            className="social"
            href="https://www.linkedin.com/in/cristian-gabriel-constantinescu-781a6b237"
            target="_blank"
            rel="noopener"
          >
            <span className="social-ico">
              <Ico name="linkedin" />
            </span>
            <span className="social-label">LinkedIn</span>
          </a>
          <a
            className="social"
            href="https://open.spotify.com/artist/7x6SEJAzo7JtDTM9dBUyic"
            target="_blank"
            rel="noopener"
          >
            <span className="social-ico">
              <Ico name="spotify" />
            </span>
            <span className="social-label">Spotify</span>
          </a>
          <a
            className="social"
            href="https://www.google.com/maps/search/?api=1&query=Bucharest%2C+Romania"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="social-ico">
              <Ico name="pin" />
            </span>
            <span className="social-label">Bucharest, RO</span>
          </a>
          <a className="social" href="mailto:me@cristiangabriel.dev">
            <span className="social-ico">
              <Ico name="mail" />
            </span>
            <span className="social-label">Email me</span>
          </a>
        </nav>
        <div className="sidebar-footer">
          <span>
            ©{" "}
            <span
              style={{
                fontFamily: "var(--serif)",
                fontStyle: "italic",
                textTransform: "none",
                fontSize: 12,
                letterSpacing: 0,
              }}
            >
              {new Date().getFullYear()}
            </span>
          </span>
          <ThemeToggle className="theme-toggle" />
        </div>
      </aside>
    );
  }

  function ThemeIcon({ theme }) {
    return theme === "dark" ? (
              <svg
                viewBox="0 0 16 16"
                width={13}
                height={13}
                fill="currentColor"
                aria-hidden="true"
              >
                <circle cx={8} cy={8} r={3} />
                <g
                  stroke="currentColor"
                  strokeWidth={1.2}
                  strokeLinecap="round"
                >
                  <line x1={8} y1={1} x2={8} y2={3} />
                  <line x1={8} y1={13} x2={8} y2={15} />
                  <line x1={1} y1={8} x2={3} y2={8} />
                  <line x1={13} y1={8} x2={15} y2={8} />
                  <line x1={3} y1={3} x2={4.4} y2={4.4} />
                  <line x1={11.6} y1={11.6} x2={13} y2={13} />
                  <line x1={3} y1={13} x2={4.4} y2={11.6} />
                  <line x1={11.6} y1={4.4} x2={13} y2={3} />
                </g>
              </svg>
            ) : (
              <svg
                viewBox="0 0 16 16"
                width={13}
                height={13}
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M 8 1 A 7 7 0 1 0 15 8 A 5 5 0 0 1 8 1 Z" />
              </svg>
            );
  }

  // ###### TOP NAV ######
  // On mobile the pill slides out of view while scrolling down and comes back
  // on any scroll up, so content gets the whole screen. Desktop is unchanged.
  function useHideOnScroll() {
    const [hidden, setHidden] = useState(false);
    useEffect(() => {
      const mq = window.matchMedia("(max-width: 720px)");
      let lastY = window.scrollY;
      let raf = 0;
      const update = () => {
        raf = 0;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        // Clamp so iOS rubber-band overscroll at either end isn't read as a scroll.
        const y = Math.min(Math.max(window.scrollY, 0), Math.max(max, 0));
        const dy = y - lastY;
        if (!mq.matches || y < 80) {
          setHidden(false);
          lastY = y;
        } else if (dy > 8) {
          setHidden(true);
          lastY = y;
        } else if (dy < -8) {
          setHidden(false);
          lastY = y;
        }
      };
      const onScroll = () => {
        if (!raf) raf = requestAnimationFrame(update);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      mq.addEventListener("change", onScroll);
      return () => {
        window.removeEventListener("scroll", onScroll);
        mq.removeEventListener("change", onScroll);
        cancelAnimationFrame(raf);
      };
    }, []);
    return [hidden, setHidden];
  }

  function TopNav({ page, onNav }) {
    const [hidden, setHidden] = useHideOnScroll();
    const pages = [
      {
        id: "home",
        label: "Home",
      },
      {
        id: "about",
        label: "About",
      },
      {
        id: "projects",
        label: "Projects",
      },
    ];
    return (
      <nav
        className={"topnav" + (hidden ? " is-hidden" : "")}
        aria-label="Primary"
        onFocus={() => setHidden(false)}
      >
        {pages.map((p) => (
          <button
            key={p.id}
            className={"nav-btn" + (page === p.id ? " active" : "")}
            onClick={() => onNav(p.id)}
            aria-current={page === p.id ? "page" : undefined}
          >
            {p.label}
          </button>
        ))}
      </nav>
    );
  }

  // ###### BOTANICAL ANCHOR ######
  // Decorative plant photo per page. home.png and about.png have black/colored
  // backgrounds and render as-is; the projects anchor is a white-bg PNG that
  // uses mix-blend-multiply (see styles.css) to drop the white cleanly.
  const BOTANICAL_SRC = {
    home: "resources/images/home.webp",
    about: "resources/images/about.webp",
    projects: "resources/images/contact2.webp",
  };
  function BotanicalAnchor({ page }) {
    return (
      <img
        key={page}
        className={`botanical ${page} fade-in`}
        src={BOTANICAL_SRC[page]}
        alt=""
        aria-hidden="true"
        draggable="false"
      />
    );
  }

  // ###### FOOTER ######
  function PageFooter({ page }) {
    return (
      <div className="footer">
        <span
          className="ssh-hint"
          style={{
            color: "var(--forest)",
            letterSpacing: "0.22em",
          }}
        >
          Type <span className="ssh-word">ssh</span> to open a shell
        </span>
        {/* Mobile-only twin of the sidebar toggle (the sidebar is hidden
            under 720px). Sits at the bottom of the page, not fixed. */}
        <ThemeToggle className="theme-toggle theme-toggle-mobile" />
      </div>
    );
  }
  Object.assign(window, {
    Sidebar,
    TopNav,
    BotanicalAnchor,
    PageFooter,
    Ico,
  });
})();
