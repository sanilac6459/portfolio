import {
  Fragment,
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { useLocation } from "react-router-dom";
import {
  RegExpMatcher,
  englishDataset,
  englishRecommendedTransformers,
} from "obscenity";
import "./terminal.css";
import {
  ABOUT,
  CONTACT,
  FILES,
  GAME_FILE,
  GAME_URL,
  HOBBIES,
  ICONS,
  JOBS,
  MOOD,
  MOODS,
  PROJECTS,
  QUOTE,
  ROLES,
  SKILLS,
  type Mood,
  type SectionId,
} from "./data";

// Company logos (files live in public/images)
const LOGOS: [string, string][] = [
  ["Trance4mation", "/images/trance4mation.jpeg"],
  ["MTA", "/images/mta.jpeg"],
  ["Tech Prep", "/images/ctp.jpeg"],
  ["Computer Science Club", "/images/cs-club.jpeg"],
  ["Permanence", "/images/permanence.jpeg"],
  ["NYCHA", "/images/nycha.png"],
  ["Labor Relations", "/images/nyc-olr.jpeg"],
];
const logoOf = (company: string) =>
  LOGOS.find(([k]) => company.includes(k))?.[1];

// Projects: "01", the file name in "cat cuny-marketplace.md", and the small terminal line
const pad = (n: number) => String(n).padStart(2, "0");
const fileName = (name: string) => {
  const words = name.split(" — ")[0].toLowerCase().split(/\s+/);
  return (words.length > 2 ? words.slice(0, 1) : words).join("-");
};
const ProjCmd = ({ children }: { children: ReactNode }) => (
  <div className="pcmd">
    <span className="pp">~/projects</span> <span className="pa">❯</span>{" "}
    {children}
  </div>
);

// "Aug 2026 – Present" -> "5 mos", "Jul – Aug 2024" -> "2 mos" (counts both months)
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const howLong = (dates: string) => {
  const [a, b = a] = dates.split("–").map((x) => x.trim());
  const year = (x: string) => Number(x.match(/\d{4}/)?.[0]);
  const month = (x: string) => MONTHS.indexOf(x.slice(0, 3));
  const now = new Date();
  const endY = b === "Present" ? now.getFullYear() : year(b);
  const endM = b === "Present" ? now.getMonth() : month(b);
  const startY = year(a) || endY;
  const n = (endY - startY) * 12 + (endM - month(a)) + 1;
  const y = Math.floor(n / 12),
    m = n % 12;
  const part = (v: number, w: string) =>
    v ? `${v} ${w}${v > 1 ? "s" : ""}` : "";
  return [part(y, "yr"), part(m, "mo")].filter(Boolean).join(" ");
};

const SECTIONS = FILES.map((f) => f.id);
// Laptops and desktops show one section at a time (the sidebar works like tabs); phones scroll
const tabMode = () => window.matchMedia("(min-width: 901px)").matches;
const COMMANDS = [...SECTIONS, "ride", "all", "help", "clear", "ls"];
const ROSE = "/images/rose-terminal.png";
const FONTS_URL =
  "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&family=Source+Serif+4:ital,opsz,wght@0,8..60,600;1,8..60,500&display=swap";
const avatarSrc = (m: Mood) => `/avatars-garden/avatar-${m}.webp`;
// "ask me" buttons for visitors who don't want to type commands
const ASK: [string, SectionId | "ride"][] = [
  ["what have you built?", "projects"],
  ["where have you worked?", "experience"],
];

// Typed questions ("what have you built?") go to the matching section
const QUESTION: [RegExp, SectionId | "ride"][] = [
  [/game|play|ride|train/, "ride"],
  [/built|build|project|made/, "projects"],
  [/skill|stack|tech|language|tool|work with/, "skills"],
  [/\bwork|job|experience|intern|company|employ/, "experience"],
  [/reach|contact|email|hire|linkedin|github|resume/, "contact"],
  [/who|about|yourself|story|where.*born|where.*from|grow up/, "about"],
];

// Personal questions get a polite "that's a little personal" popup (not the kick-out popup)
const PERSONAL =
  /\b(single|married|marry|dating|date me|boyfriend|girlfriend|husband|wife|crush|relationship|religio\w*|muslim|christian|hindu|jewish|politic\w*|democrat|republican|vote|(?<!email )address|where do you live|live where|phone|salary|income|how much (do|did|will) you (make|earn|get paid)|pay you|money|family|parents|siblings|sister|brother|how old|old are you|your age|age\b|birthday|when were you born)/;

// Inappropriate input closes the session (see the "kick" popup below)
const BAD_WORDS = new RegExpMatcher({
  ...englishDataset.build(),
  ...englishRecommendedTransformers,
});
const BAD_PHRASES = /\bkys\b|kill (your)?self|\bnudes?\b|send pics/;
const isInappropriate = (text: string) =>
  BAD_WORDS.hasMatch(text) || BAD_PHRASES.test(text.toLowerCase());

// Old links like /projects or /#projects land on the right section
const LINK_TO_SECTION: Record<string, SectionId> = {
  home: "whoami",
  about: "about",
  experience: "experience",
  skills: "skills",
  projects: "projects",
  contact: "contact",
};

const HOBBY_ICONS: Record<(typeof HOBBIES)[number], ReactNode> = {
  "cafes & food spots": (
    <>
      <path d="M6 2v2M10 2v2M14 2v2" />
      <path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h12a3.5 3.5 0 1 1 0 7h-1" />
    </>
  ),
  travel: (
    <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
  ),
  "roller skating": (
    <>
      <path d="M6 3h5v7l5.5 1.6A3.5 3.5 0 0 1 19 15v1H6z" />
      <path d="M6 13h13M9 6h2" />
      <circle cx="8.5" cy="19.5" r="1.8" />
      <circle cx="16.5" cy="19.5" r="1.8" />
    </>
  ),
  badminton: (
    <>
      <path d="M9 14 6 4l3.2 1.6L12 3l2.8 2.6L18 4l-3 10" />
      <path d="M9.5 9.5h5M12 3v11" />
      <path d="M8.5 14h7v1a3.5 3.5 0 0 1-7 0z" />
    </>
  ),
  hiking: (
    <>
      <path d="m3 20 6.5-11 4 6.5L16 12l5 8z" />
      <path d="m7.6 12.2 1.9 1.3 1.9-1.4" />
    </>
  ),
  "rock climbing": (
    <>
      <rect x="4" y="2.5" width="16" height="19" rx="3" />
      <circle cx="9" cy="7" r="1.3" />
      <circle cx="15" cy="9.5" r="1.3" />
      <circle cx="10" cy="13.5" r="1.3" />
      <circle cx="15.5" cy="17" r="1.3" />
    </>
  ),
};

const Prompt = ({ children }: { children: ReactNode }) => (
  <div className="cmdline">
    <span className="p">
      <span>guest@sanila</span> <span className="h">~/portfolio</span>{" "}
      <span className="a">
        <img className="pr" src={ROSE} alt="" />
      </span>
    </span>{" "}
    {children}
  </div>
);

// Tech tags with a small logo, used on project cards
const IconStack = ({ tech }: { tech: string[] }) => (
  <div className="stack istack">
    {tech.map((t) => (
      <span key={t}>
        {ICONS[t] && <img src={ICONS[t]} alt="" loading="lazy" />}
        {t}
      </span>
    ))}
  </div>
);

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

// Loops through ROLES, typing and backspacing each one
function useTypedRole() {
  const [text, setText] = useState("");
  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let r = 0,
      i = 0,
      del = false,
      t = 0;
    const tick = () => {
      const word = ROLES[r];
      if (still) {
        setText(word);
        r = (r + 1) % ROLES.length;
        t = window.setTimeout(tick, 2500);
        return;
      }
      if (!del) {
        i++;
        setText(word.slice(0, i));
        if (i === word.length) {
          del = true;
          t = window.setTimeout(tick, 1700);
          return;
        }
        t = window.setTimeout(tick, 70);
        return;
      }
      i--;
      setText(word.slice(0, i));
      if (i === 0) {
        del = false;
        r = (r + 1) % ROLES.length;
        t = window.setTimeout(tick, 300);
        return;
      }
      t = window.setTimeout(tick, 35);
    };
    tick();
    return () => window.clearTimeout(t);
  }, []);
  return text;
}

type Extra = { id: number; cmd: string };

const TerminalPortfolio = () => {
  const location = useLocation();
  const [face, setFaceRaw] = useState<Mood>("wave");
  // Only the wave is animated: she waves when the page opens and when you click her.
  // "play" goes up every time the avatar is set, so the wave starts over each time.
  const [play, setPlay] = useState(0);
  const setFace = useCallback((m: Mood | ((f: Mood) => Mood)) => {
    setFaceRaw(m);
    setPlay((n) => n + 1);
  }, []);
  const avatarBlobs = useRef(new Map<Mood, Blob>());
  const [avSrc, setAvSrc] = useState(avatarSrc("wave"));
  useEffect(() => {
    // A fresh blob: URL makes the browser start the animation from the top instead of showing the finished one
    let url = "";
    let dead = false;
    const show = (b: Blob) => {
      url = URL.createObjectURL(b);
      setAvSrc(url);
    };
    const cached = avatarBlobs.current.get(face);
    if (cached) show(cached);
    else
      fetch(avatarSrc(face))
        .then((r) => (r.ok ? r.blob() : Promise.reject()))
        .then((b) => {
          avatarBlobs.current.set(face, b);
          if (!dead) show(b);
        })
        .catch(() => {
          if (!dead) setAvSrc(avatarSrc(face));
        });
    return () => {
      dead = true;
      if (url) window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    };
  }, [face, play]);
  // Wave hello once the loading screen has faded (otherwise the wave plays hidden behind it)
  useEffect(() => {
    const hello = () => setFace("wave");
    window.addEventListener("tf-loaded", hello);
    return () => window.removeEventListener("tf-loaded", hello);
  }, [setFace]);
  const [active, setActive] = useState<SectionId | "ride">("whoami");
  const [tab, setTab] = useState<SectionId>("whoami"); // the section shown in tab mode
  const [gameOpen, setGameOpen] = useState(false);

  // Popup for inappropriate input: counts down 3, 2, 1, then the session is closed
  const [kick, setKick] = useState<number | null>(null);
  // Popup for questions the site can't answer (holds the question they asked)
  const [noAnswer, setNoAnswer] = useState<{
    q: string;
    personal: boolean;
  } | null>(null);
  useEffect(() => {
    if (kick === null) return;
    if (kick === 0) {
      // Browsers only let a page close tabs it opened itself, so if closing is blocked,
      // leave the portfolio for a blank page instead (replace = the back button can't return)
      window.close();
      window.location.replace("about:blank");
      return;
    }
    const t = window.setTimeout(() => setKick(kick - 1), 1000);
    return () => window.clearTimeout(t);
  }, [kick]);
  useEffect(() => {
    if (kick === null) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [kick]);
  const [gameLoaded, setGameLoaded] = useState(false);
  const [extras, setExtras] = useState<Extra[]>([]);
  const [input, setInput] = useState("");
  const typed = useTypedRole();

  const bodyRef = useRef<HTMLDivElement>(null);
  const extrasRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const secRefs = useRef<Partial<Record<SectionId, HTMLElement | null>>>({});
  const lastSec = useRef<SectionId>("whoami");
  const lockUntil = useRef(0);
  const history = useRef<string[]>([]);
  const histIdx = useRef(0);
  const nextId = useRef(1);

  const go = useCallback((id: SectionId, fromLink = false) => {
    setActive(id);
    setTab(id);
    lastSec.current = id;
    setFace(MOOD[id]);
    lockUntil.current = Date.now() + 900;
    if (tabMode()) {
      bodyRef.current?.scrollTo({ top: 0 });
      // put the section in the address bar (#projects), so links can be shared and Back goes to the last section
      const hash = id === "whoami" ? "home" : id;
      if (!fromLink && window.location.hash.slice(1) !== hash)
        window.history.pushState(null, "", `#${hash}`);
      return;
    }
    if (id === "whoami") bodyRef.current?.scrollTo({ top: 0 });
    else secRefs.current[id]?.scrollIntoView({ block: "start" });
  }, []);

  const openGame = useCallback(() => {
    setGameLoaded(true);
    setGameOpen(true);
    setActive("ride");
    window.setTimeout(() => frameRef.current?.focus(), 60);
  }, []);

  // When the game closes, she cheers for a moment, then goes back to the section's avatar
  const backTimer = useRef(0);
  const closeGame = useCallback(() => {
    setGameOpen(false);
    setActive(lastSec.current);
    setFace("wave"); // waves hello when they come back from the game
    window.clearTimeout(backTimer.current);
  }, []);
  useEffect(() => () => window.clearTimeout(backTimer.current), []);

  const run = (raw: string) => {
    let c = raw.trim().toLowerCase();
    if (!c) return;
    if (isInappropriate(c)) {
      setFace("unimpressed");
      setKick(3);
      return;
    }
    if (PERSONAL.test(c)) {
      setFace("smile");
      setNoAnswer({ q: raw.trim(), personal: true });
      return;
    }
    const m = c.match(/^(cat|open|cd|\.\/)\s*(.+)$/);
    if (m) {
      const want = m[2].replace(/\/$/, "");
      if (want === GAME_FILE) c = "ride";
      const f = FILES.find(
        (f) => f.file.toLowerCase().replace(/\/$/, "") === want,
      );
      if (f) c = f.id;
    }
    history.current.push(c);
    histIdx.current = history.current.length;

    if (c === "all") return go("whoami");
    if (c === "clear") {
      setExtras([]);
      return go("whoami");
    }
    if ((SECTIONS as string[]).includes(c)) return go(c as SectionId);
    if (c === "ride") {
      setFace(MOOD.ride);
      return openGame();
    } // open in place, no scrolling
    if (c !== "help" && c !== "ls") {
      const q = QUESTION.find(([re]) => re.test(c));
      if (q) {
        if (q[1] === "ride") {
          setFace(MOOD.ride);
          return openGame();
        }
        return go(q[1]);
      }
    }

    // a question (has a space or "?") that nothing above matched gets the "good question" popup
    if (!MOOD[c] && /\s|\?/.test(c)) {
      setFace("dizzy");
      setNoAnswer({ q: raw.trim(), personal: false });
      return;
    }

    if (tabMode() && lastSec.current !== "whoami") go("whoami"); // command replies show on Home
    setExtras((x) => [...x, { id: nextId.current++, cmd: c }]);
    if (MOOD[c]) setFace(MOOD[c]);
    else setFace("dizzy"); // confused "?!" face when a command or question isn't recognized
    if (c === "ride") openGame();
    requestAnimationFrame(() =>
      extrasRef.current?.lastElementChild?.scrollIntoView({ block: "start" }),
    );
  };

  // Highlight the section you're reading and change the avatar to match
  const onScroll = () => {
    const body = bodyRef.current;
    if (!body || tabMode() || Date.now() < lockUntil.current) return;
    let cur: SectionId = "whoami";
    const atBottom =
      body.scrollTop + body.clientHeight >= body.scrollHeight - 4;
    if (atBottom) cur = "contact";
    else {
      for (const id of SECTIONS) {
        const el = secRefs.current[id];
        if (el && el.offsetTop - body.offsetTop <= body.scrollTop + 90)
          cur = id;
      }
    }
    if (!gameOpen) setActive(cur);
    if (cur !== lastSec.current) {
      lastSec.current = cur;
      setFace(MOOD[cur]);
    }
  };

  // Esc closes the game; the game can also ask to close itself
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (gameOpen) closeGame();
      setNoAnswer(null);
    };
    const onMsg = (e: MessageEvent) => {
      if (e.data === "close-game") closeGame();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("message", onMsg);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("message", onMsg);
    };
  }, [gameOpen, closeGame]);

  // Load the fonts once, and preload every avatar so mood changes don't flicker
  useEffect(() => {
    if (!document.getElementById("tf-fonts")) {
      const link = document.createElement("link");
      link.id = "tf-fonts";
      link.rel = "stylesheet";
      link.href = FONTS_URL;
      document.head.appendChild(link);
    }
    MOODS.forEach((m) => {
      const img = new Image();
      img.src = avatarSrc(m);
    });
  }, []);

  // Support old links: /projects, /#experience, etc.
  useEffect(() => {
    const key = (
      location.hash.slice(1) || location.pathname.slice(1)
    ).toLowerCase();
    const id = LINK_TO_SECTION[key];
    if (id) window.setTimeout(() => go(id, true), 50);
    else if (tabMode()) window.setTimeout(() => go("whoami", true), 50);
  }, [location.pathname, location.hash, go]);

  const onKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    const h = history.current;
    if (e.key === "Enter") {
      run(input);
      setInput("");
    } else if (e.key === "ArrowUp" && h.length) {
      e.preventDefault();
      histIdx.current = Math.max(0, histIdx.current - 1);
      setInput(h[histIdx.current]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      histIdx.current = Math.min(h.length, histIdx.current + 1);
      setInput(h[histIdx.current] ?? "");
    } else if (e.key === "Tab") {
      e.preventDefault();
      const match = COMMANDS.filter((x) =>
        x.startsWith(input.trim().toLowerCase()),
      );
      if (match.length === 1) setInput(match[0]);
    }
  };

  const cycleFace = () => setFace("wave"); // clicking her plays the wave again

  const section = (id: SectionId, content: ReactNode) => {
    const file = FILES.find((f) => f.id === id)!.file;
    const label = id === "whoami" ? "whoami" : `cat ${file}`;
    const next = FILES[FILES.findIndex((f) => f.id === id) + 1]; // shown at the bottom of each tab
    return (
      <section
        className={`sec${tab === id ? " show" : ""}`}
        id={`sec-${id}`}
        ref={(el) => {
          secRefs.current[id] = el;
        }}
      >
        {id === "experience" ? (
          <div className="exhead">
            <Prompt>{label}</Prompt>
            <button
              className="scenic"
              type="button"
              onClick={() => run("ride")}
            >
              Prefer the scenic route? <span className="sb">S</span>{" "}
              <u>Take the S train →</u>
            </button>
          </div>
        ) : (
          <Prompt>{label}</Prompt>
        )}
        {id === "whoami" ? (
          content
        ) : (
          <div className="filebox">
            <div className="out">{content}</div>
          </div>
        )}
        {next && (
          <button className="nextbtn" type="button" onClick={() => go(next.id)}>
            next: {next.label} →
          </button>
        )}
      </section>
    );
  };

  const renderExtra = (cmd: string): ReactNode => {
    switch (cmd) {
      case "ride":
        return (
          <div className="out">
            <p>
              <b className="hl">Launching Ride the S Line…</b> a little game I
              built about my journey.
            </p>
            <p>
              <button type="button" className="linkbtn" onClick={openGame}>
                open it again ↗
              </button>
            </p>
          </div>
        );
      case "ls":
        return (
          <div className="out ls">
            {FILES.map((f) => (
              <span
                key={f.id}
                className={f.file.endsWith("/") ? "dir" : undefined}
              >
                {f.file}
              </span>
            ))}
            <span className="exe">{GAME_FILE}</span>
          </div>
        );
      case "help":
        return (
          <div className="out kv">
            {[
              ["ls", "list my files"],
              ["cat <file>", "open a file, e.g. cat about.md"],
              ["whoami", "who I am, the home screen"],
              ["about", "my story and goals"],
              ["experience", "where I've worked"],
              ["skills", "what I work with"],
              ["projects", "what I've built"],
              ["contact", "email, LinkedIn, GitHub"],
              ["ride", "ride the S line game"],
              ["clear", "clear the screen"],
            ].map(([c, d]) => (
              <Fragment key={c}>
                <span className="hl">{c}</span>
                <span>{d}</span>
              </Fragment>
            ))}
          </div>
        );
      default:
        return (
          <p>
            <span className="err">command not found: {cmd}</span> · type{" "}
            <span className="hl">help</span>
          </p>
        );
    }
  };

  return (
    <div className="tf">
      <div className="win">
        <div className="bar">
          <span className="dot" style={{ background: "#ff5f57" }} />
          <span className="dot" style={{ background: "#febc2e" }} />
          <span className="dot" style={{ background: "#28c840" }} />
          <span className="t">~/portfolio — zsh</span>
        </div>

        <div className="main">
          <aside className="side">
            <button
              className="av"
              type="button"
              title="click me ♡"
              aria-label="Sanila's avatar, click to change her expression"
              onClick={cycleFace}
            >
              <img
                key={`${face}-${play}`}
                src={avSrc}
                data-mood={face}
                alt=""
              />
            </button>
            <div className="me">
              <b>Sanila Chowdhury</b>
              <i>{QUOTE}</i>
            </div>
            <button
              className={`f ride${active === "ride" ? " on" : ""}`}
              type="button"
              onClick={() => run("ride")}
              onMouseEnter={() => {
                if (!gameOpen) setFace("excited");
              }}
              onMouseLeave={() => {
                if (!gameOpen) setFace(MOOD[lastSec.current]);
              }}
            >
              <span className="rpic">
                <img
                  src="/images/ride-preview.webp"
                  alt="Ride the S Line game: the HSTAT SEP subway platform"
                />
                <i>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M7 4v16l13-8z" />
                  </svg>
                </i>
              </span>
              <em>▶</em>
              <span>
                <b>Play my game</b>
              </span>
            </button>
            <nav className="tree" aria-label="Sections">
              {FILES.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`f${active === f.id ? " on" : ""}`}
                  onClick={() => go(f.id)}
                >
                  <em>{f.icon}</em>
                  <span>
                    <b>{f.label}</b>
                  </span>
                </button>
              ))}
            </nav>
          </aside>

          <div className="body" ref={bodyRef} onScroll={onScroll}>
            {section(
              "whoami",
              <div className="hero">
                <h1 className="name">Hi, I'm Sanila!</h1>
                <p className="typed">
                  &gt; I'm a <span className="role">{typed}</span>
                  <span className="caret" />
                </p>
                <p className="tag">
                  <b>Building with purpose</b> through full-stack apps and data
                  that drives real decisions.
                </p>
                <p className="roles">
                  SWE Intern <span>@ Trance4mation Games</span> · Data Analyst
                  Intern <span>@ MTA</span> · CS <span>@ Hunter College</span>
                </p>
                <p className="open">
                  <span className="live" />
                  Open to new grad SWE and data analyst roles
                </p>
                <div className="inrow">
                  <span className="p">
                    <span>guest@sanila</span>{" "}
                    <span className="h">~/portfolio</span>{" "}
                    <span className="a">
                      <img className="pr" src={ROSE} alt="" />
                    </span>
                  </span>
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={onKeyDown}
                    autoComplete="off"
                    spellCheck={false}
                    placeholder="ask a question or type help"
                    aria-label="Type a command"
                  />
                </div>
                <div className="ask">
                  <span>ask me something:</span>
                  {ASK.map(([q, id]) => (
                    <button
                      key={id}
                      type="button"
                      className={`askbtn${id === "ride" ? " play" : ""}`}
                      onClick={() => (id === "ride" ? run("ride") : go(id))}
                    >
                      {q}
                    </button>
                  ))}
                </div>
                <div className="extras" ref={extrasRef}>
                  {extras.map((x) => (
                    <div key={x.id}>
                      <Prompt>
                        {x.cmd === "ride" ? `./${GAME_FILE}` : x.cmd}
                      </Prompt>
                      {renderExtra(x.cmd)}
                    </div>
                  ))}
                </div>
              </div>,
            )}

            {section(
              "about",
              <>
                {ABOUT.map((p) => (
                  <p key={p.slice(0, 20)}>{p}</p>
                ))}
                <p className="roles" style={{ marginBottom: 8 }}>
                  When I'm not coding:
                </p>
                <div className="hob">
                  {HOBBIES.map((h) => (
                    <span key={h}>
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        {HOBBY_ICONS[h]}
                      </svg>
                      {h}
                    </span>
                  ))}
                </div>
              </>,
            )}

            {section(
              "experience",
              <>
                {JOBS.map((j) => (
                  <div className="job" key={j.role + j.company}>
                    <img
                      className={`rose${j.current ? " cur" : ""}`}
                      src={ROSE}
                      alt=""
                    />
                    <div className="jh">
                      {logoOf(j.company) && (
                        <img className="lg" src={logoOf(j.company)} alt="" />
                      )}
                      <div>
                        <div>
                          <span className="r">{j.role}</span>
                          {j.current && <span className="now">NOW</span>}
                        </div>
                        <div className="c">
                          {j.company}{" "}
                          <span className="loc">· New York, NY</span>
                        </div>
                        <div className="d">
                          <span className="dt">{j.dates}</span> ·{" "}
                          {howLong(j.dates)}
                        </div>
                      </div>
                    </div>
                    <ul>
                      {j.bullets.map((b) => (
                        <li key={b.slice(0, 30)}>{b}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </>,
            )}

            {section(
              "skills",
              <div className="skg">
                {SKILLS.map(([group, list]) => (
                  <div className="skrow" key={group}>
                    <div className="skh">
                      <span className="pn">"</span>
                      {group}
                      <span className="pn">"</span>{" "}
                      <span className="cnt">{list.length}</span>
                    </div>
                    <div className="skl">
                      {list.map((name) => (
                        <span className="skc" key={name}>
                          {ICONS[name] && (
                            <i>
                              <img src={ICONS[name]} alt="" loading="lazy" />
                            </i>
                          )}
                          {name}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>,
            )}

            {section(
              "projects",
              <>
                <div className="proj">
                  {PROJECTS.map((p, i) => (
                    <div className="pwin" key={p.name}>
                      <div className="pbar">
                        <i />
                        <i />
                        <i />
                        <span>~/sanila/projects</span>
                        <b>
                          {pad(i + 1)} / {pad(PROJECTS.length)}
                        </b>
                      </div>
                      <div className="pbody">
                        <div className="pshot">
                          <img
                            src={p.image}
                            alt={`${p.name} screenshot`}
                            loading="lazy"
                            onError={(e) => {
                              (
                                e.currentTarget.parentElement as HTMLElement
                              ).style.display = "none";
                            }}
                          />
                        </div>
                        <div className="ptext">
                          <ProjCmd>cat {fileName(p.name)}.md</ProjCmd>
                          <h3>{p.name}</h3>
                          <p className="tl">{p.tagline}</p>
                          <p className="pd">{p.blurb}</p>
                          <ProjCmd>ls stack/</ProjCmd>
                          <IconStack tech={p.tech} />
                          <div className="pbtns">
                            {p.live && (
                              <a className="pbtn main" href={p.live} {...ext}>
                                Live preview ↗
                              </a>
                            )}
                            <a className="pbtn" href={p.github} {...ext}>
                              GitHub ↗
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="roles" style={{ marginTop: 22 }}>
                  more on{" "}
                  <a href={CONTACT.github} {...ext}>
                    github.com/sanilac6459 ↗
                  </a>
                </p>
              </>,
            )}

            {section(
              "contact",
              <>
                <p>
                  I'm always open to new opportunities, collaborations, or a
                  friendly chat about tech.
                </p>
                <div className="kv">
                  <span>email</span>
                  <span>
                    <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
                  </span>
                  <span>linkedin</span>
                  <span>
                    <a href={CONTACT.linkedin} {...ext}>
                      linkedin.com/in/sanilachowdhury ↗
                    </a>
                  </span>
                  <span>github</span>
                  <span>
                    <a href={CONTACT.github} {...ext}>
                      github.com/sanilac6459 ↗
                    </a>
                  </span>
                </div>
              </>,
            )}
          </div>
        </div>

        <div
          className={`game${gameOpen ? " on" : ""}`}
          role="dialog"
          aria-label="Ride the S Line game"
          aria-hidden={!gameOpen}
        >
          <div className="gbar">
            <span>./{GAME_FILE}</span>
            <button type="button" onClick={closeGame}>
              ✕ close (esc)
            </button>
          </div>
          {gameLoaded && (
            <iframe
              ref={frameRef}
              src={`${GAME_URL}?theme=garden`}
              title="Ride the S Line"
              allow="autoplay"
            />
          )}
        </div>
      </div>

      {noAnswer !== null && (
        <div
          className="qpop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="qpop-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setNoAnswer(null);
          }}
        >
          <div className="kwin">
            <div className="kbar">
              <i />
              <i />
              <i />
              <span>~/portfolio</span>
              <button
                type="button"
                className="qx"
                aria-label="Close"
                onClick={() => setNoAnswer(null)}
              >
                ×
              </button>
            </div>
            <div className="kbody">
              <p className="kp">
                <span className="g">guest@sanila</span>{" "}
                <span className="r">~/portfolio</span> {noAnswer.q}
              </p>
              {noAnswer.personal ? (
                <p id="qpop-title">
                  That's a little personal! I'd rather keep this space about my
                  work, but feel free to ask about my{" "}
                  <button
                    type="button"
                    className="qlink"
                    onClick={() => {
                      setNoAnswer(null);
                      go("experience");
                    }}
                  >
                    experience
                  </button>{" "}
                  or{" "}
                  <button
                    type="button"
                    className="qlink"
                    onClick={() => {
                      setNoAnswer(null);
                      go("projects");
                    }}
                  >
                    projects
                  </button>
                  .
                </p>
              ) : (
                <p id="qpop-title">
                  Good question! I don't have an answer for that here. Try one
                  of the buttons below the box, or{" "}
                  <button
                    type="button"
                    className="qlink"
                    onClick={() => {
                      setNoAnswer(null);
                      go("contact");
                    }}
                  >
                    contact me
                  </button>
                  .
                </p>
              )}
              <button
                type="button"
                className="qok"
                onClick={() => setNoAnswer(null)}
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}

      {kick !== null && (
        <div
          className="kick"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="kick-title"
        >
          <div className="kwin">
            <div className="kbar">
              <i />
              <i />
              <i />
              <span>~/portfolio — session</span>
            </div>
            <div className="kbody">
              <p className="kp">
                <span className="g">guest@sanila</span>{" "}
                <span className="r">~/portfolio</span> [message hidden]
              </p>
              <p className="kx" id="kick-title">
                ✕ process terminated: inappropriate input
              </p>
              <p>
                This portfolio is a respectful space, so your session has been
                closed.
              </p>
              <p className="kdim">closing in {kick}…</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TerminalPortfolio;
