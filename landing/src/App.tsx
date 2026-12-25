import { useEffect, useRef, useState, type CSSProperties } from "react";
import { LiveDemo } from "./LiveDemo";
import { LegalPage } from "./LegalPage";

const COACH_APP_URL = (import.meta.env.VITE_COACH_APP_URL ?? (import.meta.env.PROD ? "" : "http://localhost:5173")).replace(/\/+$/, "");
const SIGN_IN_URL = `${COACH_APP_URL}/sign-in`;
const SIGN_UP_URL = `${COACH_APP_URL}/sign-up`;
const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL as string | undefined;

const FIELD_IMAGES = [1, 2, 3, 4, 5].map((n) => `/media/field-${n}.webp`);

function useScrollReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const targets = ".section, .hero__visual, .workflow-card, .demo-chart, .demo-score, .impact__art, .trust__items article, .footer__top";
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) {
        (entry.target as HTMLElement).dataset.reveal = "visible";
        observer.unobserve(entry.target);
      }
    }), { threshold: 0.12, rootMargin: "0px 0px -7% 0px" });
    const scan = (root: ParentNode) => root.querySelectorAll<HTMLElement>(targets).forEach((node) => {
      if (!node.dataset.reveal) {
        node.dataset.reveal = "pending";
        observer.observe(node);
      }
    });
    scan(document);
    const mutation = new MutationObserver((records) => records.forEach((record) => record.addedNodes.forEach((node) => {
      if (node instanceof HTMLElement) {
        if (node.matches(targets)) {
          node.dataset.reveal = "pending";
          observer.observe(node);
        }
        scan(node);
      }
    })));
    mutation.observe(document.body, { childList: true, subtree: true });
    return () => { observer.disconnect(); mutation.disconnect(); };
  }, []);
}

function FieldBackdrop() {
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const progress = Math.min(1, Math.max(0, window.scrollY / max));
        const x = -(progress * (FIELD_IMAGES.length - 1) * 100 / FIELD_IMAGES.length);
        strip.current?.style.setProperty("--scroll-x", x.toFixed(3) + "%");
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, []);
  return <div className="field-backdrop" aria-label="Football field photo slideshow">
    <div className="field-backdrop__strip" ref={strip} style={{ "--n": FIELD_IMAGES.length } as CSSProperties}>
      {FIELD_IMAGES.map((src, index) => <img key={src} src={src} alt="" aria-hidden="true" className="field-backdrop__image" loading={index === 0 ? "eager" : "lazy"} />)}
    </div>
    <div className="field-backdrop__shade" />
  </div>;
}


const SOURCES: { text: string; url: string | null }[] = [
  { text: "van Loggerenberg, C., Ramagole, D. A., Jansen van Rensburg, A., Janse van Rensburg, D. C., & Boer, P. (2025). Sports-related injuries and illnesses amongst adolescent athletes in an urban sports medicine practice setting. South African Journal of Sports Medicine, 37(1).", url: "https://scielo.org.za/scielo.php?script=sci_arttext&pid=S1015-51632025000100021" },
  { text: "Cowley, E. S., Olenick, A. A., McNulty, K. L., & Ross, E. Z. (2021). “Invisible Sportswomen”: The Sex Data Gap in Sport and Exercise Science Research. Women in Sport and Physical Activity Journal, 29(2), 146–151.", url: "https://journals.humankinetics.com/view/journals/wspaj/29/2/article-p146.xml" },
  { text: "Nigerian Journal of Human Movement, Wellness, Leisure, and Sports (2025). Grassroots football development in Nigeria: professional development rated low (weighted mean 1.77); 72.2% of respondents on the age-grade structure.", url: null },
  { text: "2024 Women’s Africa Cup of Nations (played July 2025, Morocco): Nigeria beat Morocco 3–2 in the final in Rabat, a record-extending tenth title.", url: "https://en.wikipedia.org/wiki/2024_Women%27s_Africa_Cup_of_Nations" },
  { text: "Foster, C., et al. (2001). A new approach to monitoring exercise training. Journal of Strength and Conditioning Research, 15(1), 109–114.", url: null },
  { text: "Gabbett, T. J. (2016). The training–injury prevention paradox: should athletes be training smarter and harder? British Journal of Sports Medicine, 50(5), 273–280.", url: "https://bjsm.bmj.com/content/50/5/273" },
  { text: "Impellizzeri, F. M., et al. (2020). Acute:Chronic Workload Ratio: conceptual issues and fundamental pitfalls. International Journal of Sports Physiology and Performance.", url: null },
];

function SiloBall() {
  const ball = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const path = document.querySelector<SVGPathElement>(".journey-thread__path");
    if (!path) return;
    const length = path.getTotalLength();
    path.style.strokeDasharray = String(length);
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const progress = Math.min(1, Math.max(0, window.scrollY / max));
        path.style.strokeDashoffset = String(length * (1 - progress));
        const point = path.getPointAtLength(length * progress);
        const matrix = path.getScreenCTM();
        if (matrix && ball.current) {
          const screen = new DOMPoint(point.x, point.y).matrixTransform(matrix);
          ball.current.style.left = screen.x + "px";
          ball.current.style.top = screen.y + "px";
          ball.current.style.transform = "translate(-50%,-50%)";
        }
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, []);
  return <button ref={ball} type="button" className="silo-ball" aria-label="Silo, Sinopia’s football companion. Back to top" title="I’m Silo. Tap to head back up." onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}>
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <defs><radialGradient id="silo-shell" cx="28%" cy="20%" r="80%"><stop offset="0" stopColor="#fffdf5"/><stop offset=".46" stopColor="#f2e6d4"/><stop offset=".8" stopColor="#d4bca4"/><stop offset="1" stopColor="#9e8069"/></radialGradient></defs>
      <circle cx="50" cy="50" r="45" fill="url(#silo-shell)" stroke="#fff5e7" strokeWidth="2"/>
      <path d="m50 32 13 9-5 15H42l-5-15 13-9Zm0 0-1-17M37 41 22 36M42 56l-8 16M58 56l8 16M63 41l15-5M34 72l-9 8M66 72l9 8" fill="#30231d" stroke="#6f4d38" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round"/>
      <ellipse cx="43" cy="48" rx="3.4" ry="5" fill="#30231d"/><ellipse cx="57" cy="48" rx="3.4" ry="5" fill="#30231d"/><path d="M43 63q7 7 14 0" fill="none" stroke="#9a6048" strokeWidth="2.5" strokeLinecap="round"/>
      <path d="M20 24A39 39 0 0 1 56 12" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".8"/>
    </svg><span className="silo-ball__name">Silo</span>
  </button>;
}

function BallCursor() {
  useEffect(() => {
    if (!window.matchMedia("(hover:hover) and (pointer:fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cursor = document.createElement("img");
    cursor.src = "/media/hex-ball.svg";
    cursor.alt = "";
    cursor.setAttribute("aria-hidden", "true");
    cursor.className = "sinopia-ball-cursor";
    document.body.appendChild(cursor);
    document.body.classList.add("sinopia-cursor-active");
    const move = (event: PointerEvent) => {
      cursor.style.transform = `translate3d(${event.clientX - 16}px,${event.clientY - 16}px,0) rotate(${event.clientX * .3}deg)`;
      cursor.classList.toggle("is-hover", !!(event.target as HTMLElement)?.closest?.("a,button,summary"));
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => { window.removeEventListener("pointermove", move); cursor.remove(); document.body.classList.remove("sinopia-cursor-active"); };
  }, []);
  return null;
}

function PitchMark() {
  return <svg className="pitch-mark" viewBox="0 0 360 250" fill="none" aria-hidden="true">
    <rect x="18" y="18" width="324" height="214" rx="5" />
    <path d="M180 18V232M18 125H342" />
    <circle cx="180" cy="125" r="38" />
    <rect x="18" y="73" width="50" height="104" /><rect x="292" y="73" width="50" height="104" />
    <rect x="18" y="96" width="22" height="58" /><rect x="320" y="96" width="22" height="58" />
    <circle cx="180" cy="125" r="2" fill="currentColor" />
  </svg>;
}

export default function App() {
  const [intro, setIntro] = useState(() => { try { return sessionStorage.getItem("sinopia-pre") !== "1" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch { return true; } });
  const [menuOpen, setMenuOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  useEffect(() => { if (!intro) return; try { sessionStorage.setItem("sinopia-pre", "1"); } catch { /* Preloader still runs this visit. */ } const timer = window.setTimeout(() => setIntro(false), 2400); return () => window.clearTimeout(timer); }, [intro]);
  const playCue = (force = false) => {
    if ((!soundOn && !force) || typeof window === "undefined") return;
    try {
      const Audio = window.AudioContext || (window as any).webkitAudioContext;
      if (!Audio) return;
      const ctx = new Audio();
      const length = Math.floor(ctx.sampleRate * 0.16);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) samples[i] = (Math.random() * 2 - 1) * (1 - i / length);
      const source = ctx.createBufferSource();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      source.buffer = buffer;
      filter.type = "highpass";
      filter.frequency.value = 1500;
      gain.gain.setValueAtTime(0.025, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.16);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start();
      source.onended = () => ctx.close();
    } catch { /* Sound is optional and remains off if unavailable. */ }
  };
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    try {
      const saved = window.localStorage.getItem("sinopia-theme");
      if (saved === "light" || saved === "dark") return saved;
    } catch { /* Use system preference if storage is unavailable. */ }
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { window.localStorage.setItem("sinopia-theme", theme); } catch { /* Theme still works for this visit. */ }
  }, [theme]);

  useEffect(() => {
    const targets = Array.from(document.querySelectorAll<HTMLElement>(".paper-note[data-scrap], .section-heading, .purpose__statement, .workflow-card, .demo, .impact__art, .impact__copy, .trust__items article"));
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    targets.forEach((target) => target.classList.add("reveal-ready"));
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.25 });
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  if (window.location.pathname === "/privacy") return <LegalPage kind="privacy" />;
  if (window.location.pathname === "/terms") return <LegalPage kind="terms" />;
  if (window.location.pathname === "/delete-account") return <LegalPage kind="delete-account" />;

  return (
    <div className="landing">
      <div className={`sinopia-preloader${intro ? " is-active" : " is-gone"}`} aria-hidden={!intro}><div className="preloader-glass"><img src="/sinopia-lockup.svg" alt="Sinopia" /><p>Writing the season...</p></div><div className="preloader-tear" /></div>
      <FieldBackdrop />
      <header className="nav nav--field">
        <a className="nav__wordmark" href="/" aria-label="Sinopia home"><img className="sinopia-logo sinopia-logo--nav" src="/sinopia-lockup.svg" alt="" />Sinopia</a>
        <nav className="nav__actions" aria-label="Main navigation"><a className="nav__cta" href={SIGN_IN_URL}>Coach sign in</a><button type="button" className="btn theme-toggle theme-toggle--field" aria-label={theme === "light" ? "Switch to dark theme" : "Switch to light theme"} title={theme === "light" ? "Dark mode" : "Light mode"} onClick={() => setTheme(theme === "light" ? "dark" : "light")}>{theme === "light" ? "Dark mode" : "Light mode"}</button><button type="button" className="btn nav__utility" aria-pressed={soundOn} onClick={() => { if (soundOn) setSoundOn(false); else { setSoundOn(true); playCue(true); } }} aria-label={soundOn ? "Turn sound off" : "Turn sound on"}>{soundOn ? "Sound on" : "Sound off"}</button><button type="button" className="btn nav__utility" aria-expanded={menuOpen} aria-controls="sinopia-menu" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? "Close" : "Menu"}</button></nav><div id="sinopia-menu" className={`nav__menu${menuOpen ? " is-open" : ""}`} hidden={!menuOpen}><a onClick={() => {setMenuOpen(false);playCue();}} href="#purpose-title">Why it matters</a><a onClick={() => {setMenuOpen(false);playCue();}} href="#how">How it works</a><a onClick={() => {setMenuOpen(false);playCue();}} href="#demo-title">Notebook demo</a><a onClick={() => {setMenuOpen(false);playCue();}} href="#impact-title">Who it helps</a><a onClick={() => {setMenuOpen(false);playCue();}} href="#limits">Our limits</a><a onClick={() => {setMenuOpen(false);playCue();}} href="#footer">Contact and legal</a><a onClick={() => {setMenuOpen(false);playCue();}} href={SIGN_IN_URL}>Coach sign in</a><a onClick={() => {setMenuOpen(false);playCue();}} href={SIGN_UP_URL}>Create account</a></div>
      </header>

      <main>
        <section className="hero hero--immersive">
          <div className="hero__wordmark" aria-label="Sinopia"><img className="sinopia-logo sinopia-logo--hero" src="/sinopia-lockup.svg" alt="" /></div>
          <div className="hero__descriptor">intelligence for coaches</div>
          <a className="hero__start" href={SIGN_UP_URL}>Open your team notebook</a>
          <a className="hero__scroll" href="#how" aria-label="Scroll to explore"><span>SCROLL TO EXPLORE</span><i /></a>
        </section>

        <div className="notebook-journey" aria-label="A winding notebook path connecting Sinopia's story">
          <svg className="journey-thread" viewBox="0 0 1000 1900" preserveAspectRatio="none" aria-hidden="true"><path className="journey-thread__path" d="M500 0 C500 100 170 120 180 260 S820 380 810 520 S160 650 180 810 S830 960 810 1120 S160 1260 180 1420 S780 1580 500 1900"/></svg>
          <section className="purpose section paper-note paper-note--01" aria-labelledby="purpose-title" data-scrap="01">
          <div className="section-heading"><p className="eyebrow">The point is the people</p><h2 id="purpose-title">Good coaching needs more than a good eye.</h2></div>
          <p className="purpose__statement">Grassroots coaches often work with limited time, tools and sports-science support. Sinopia helps bring the details they already collect into one clearer picture — so important conversations are easier to start and follow through.</p>
        </section>

        <section id="how" className="section workflow paper-note paper-note--02" aria-labelledby="how-title" data-scrap="02">
          <div className="section-heading"><p className="eyebrow">Simple by design</p><h2 id="how-title">From the session to the next conversation.</h2><p>Less scattered paperwork. More useful context.</p></div>
          <div className="workflow__grid workflow__grid--notebook">
            <article className="workflow-card workflow-card--record"><span className="workflow-card__number">01 / THE NOTEBOOK</span><h3>Record</h3><p>Keep sessions, duration and perceived effort together with the athlete’s training history.</p></article>
            <article className="workflow-card workflow-card--notice"><span className="workflow-card__number">02 / THE PATTERN</span><h3>Notice</h3><p>Bring recorded workload patterns and athlete check-ins into view, without pretending a flag is a diagnosis.</p></article>
            <article className="workflow-card workflow-card--follow"><span className="workflow-card__number">03 / THE CONVERSATION</span><h3>Follow through</h3><p>Use the record as a starting point for a conversation, a closer look or a practical next step.</p></article>
          </div>
        </section>

        <section className="demo-section section demo-section--notebook paper-note paper-note--03" aria-labelledby="demo-title" data-scrap="03">
          <div className="section-heading"><p className="eyebrow">04 / THE DIGITAL NOTEBOOK</p><h2 id="demo-title">The work, kept in one place.</h2><p>Try a small, fictional workload example. No real athlete data is used.</p></div>
          <LiveDemo />
        </section>

        <section className="impact section paper-note paper-note--04" aria-labelledby="impact-title" data-scrap="04">
          <div className="impact__art" aria-hidden="true"><PitchMark /><span className="impact__orbit impact__orbit--one" /><span className="impact__orbit impact__orbit--two" /></div>
          <div className="impact__copy"><p className="eyebrow">05 / THE PEOPLE BEHIND THE TEAM</p><h2 id="impact-title">A clearer picture for every coaching decision.</h2><p>For a community team, better support can begin with a reliable record, a simple check-in and a coach who has time to listen. Sinopia is being built to make that everyday process easier to sustain.</p><a className="text-link" href="#limits">What Sinopia can — and can’t — tell you</a></div>
        </section>

        <section id="limits" className="trust section paper-note paper-note--05" aria-labelledby="limits-title" data-scrap="05">
          <div><p className="eyebrow">Built with care</p><h2 id="limits-title">Useful context. Honest limits.</h2></div>
          <div className="trust__items">
            <article><span>01</span><div><h3>Designed for everyday teams</h3><p>Keep the workflow practical for coaches who may not have dedicated sports-science staff.</p></div></article>
            <article><span>02</span><div><h3>A flag is a prompt, not a verdict</h3><p>Current workload thresholds are provisional and not validated against season outcomes. They do not diagnose injuries or predict an individual athlete’s future.</p></div></article>
            <article><span>03</span><div><h3>Athletes deserve to be heard</h3><p>Check-ins should support a respectful conversation and appropriate follow-up — not replace an athlete’s voice or qualified care.</p></div></article>
          </div>
        </section>
          </div>
      </main>

      <SiloBall />
      <BallCursor />
      <section className="section paper-note paper-note--06" aria-labelledby="free-title" data-scrap="06" id="free-now"><p className="eyebrow">A simple starting point</p><h2 id="free-title">Free for coaches now.</h2><p>Keep the record close to the team. More tools are coming as the season moves forward.</p><a className="btn btn--primary" href={SIGN_UP_URL}>Create a coach account</a></section>
      <footer className="footer" id="footer">
        <div className="footer__top"><a className="brand" href="/" aria-label="Sinopia home"><img className="sinopia-logo sinopia-logo--footer" src="/sinopia-lockup.svg" alt="" />Sinopia</a><div><p>Better records. More informed coaching.</p><a className="btn btn--primary" href={SIGN_UP_URL}>Create a coach account</a></div></div>
        <details className="sources-box"><summary>Research and references</summary><ol className="sources">{SOURCES.map((s, i) => <li key={i}>{s.text}{" "}{s.url && <a href={s.url} target="_blank" rel="noreferrer">Read source</a>}</li>)}</ol></details>
        <nav className="nav__links" aria-label="Legal"><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/delete-account">Delete account</a></nav>
        <div className="footer__bottom"><span>© 2026 Sinopia</span>{CONTACT_EMAIL && <a href={"mailto:" + CONTACT_EMAIL}>{CONTACT_EMAIL}</a>}<span>Built for the long game.</span></div>
      </footer>

    </div>
  );
}
