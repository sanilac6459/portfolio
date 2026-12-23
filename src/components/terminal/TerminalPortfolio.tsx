import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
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

// Big serif heading under each section's command line (Home has "Hi, I'm Sanila!" instead)
const HEADS: Partial<Record<string, ReactNode>> = {
  about: (
    <>
      How my journey <em>began</em>.
    </>
  ),
  experience: (
    <>
      Where my journey <em>took me</em>.
    </>
  ),
  skills: (
    <>
      What I've <em>picked up along the way</em>.
    </>
  ),
  projects: (
    <>
      What I've <em>built so far</em>.
    </>
  ),
  contact: (
    <>
      Let's build something <em>with purpose</em>.
    </>
  ),
};

// Contact: one box split into three clickable cells (icon + arrow on top, label + handle below)
const CONTACT_ICONS: Record<string, ReactNode> = {
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  linkedin: (
    <>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </>
  ),
  github: (
    <path d="M9 19c-4 1.5-4-2-6-2.5M15 21v-3.5a3 3 0 0 0-.8-2.3c2.7-.3 5.6-1.3 5.6-6a4.7 4.7 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.2s-1-.3-3.3 1.3a11.4 11.4 0 0 0-6 0C6.8 2.5 5.8 2.8 5.8 2.8a4.3 4.3 0 0 0-.1 3.2A4.7 4.7 0 0 0 4.4 9.2c0 4.6 2.8 5.7 5.5 6a3 3 0 0 0-.8 2.3V21" />
  ),
};
const ContactRow = ({
  icon,
  label,
  value,
  href,
  newTab,
}: {
  icon: string;
  label: string;
  value: string;
  href: string;
  newTab?: boolean;
}) => (
  <a
    className="crow"
    href={href}
    {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
  >
    <span className="ctop">
      <svg className="cic" viewBox="0 0 24 24" aria-hidden="true">
        {CONTACT_ICONS[icon]}
      </svg>
      <span className="car" aria-hidden="true">
        ↗
      </span>
    </span>
    <span className="ctx">
      <small>{label}</small>
      <b>{value}</b>
    </span>
  </a>
);

// Email cell: clicking copies the address instead of opening a mail app
const CopyRow = ({ label, value }: { label: string; value: string }) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      window.prompt("Copy my email:", value); // fallback for older browsers
      return;
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };
  return (
    <button
      className={`crow${copied ? " copied" : ""}`}
      type="button"
      onClick={copy}
      aria-label={`Copy my email, ${value}`}
    >
      <span className="ctop">
        <svg className="cic" viewBox="0 0 24 24" aria-hidden="true">
          {CONTACT_ICONS.mail}
        </svg>
        <span className="car ccopy" aria-hidden="true">
          {copied ? "copied ✓" : "copy"}
        </span>
      </span>
      <span className="ctx">
        <small>{label}</small>
        <b>{value}</b>
      </span>
      <span className="sr-live" aria-live="polite">
        {copied ? "Email copied" : ""}
      </span>
    </button>
  );
};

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
const ROSE = "/images/rose-terminal.png";
const FONTS_URL =
  "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&family=Source+Serif+4:ital,opsz,wght@0,8..60,600;1,8..60,500&display=swap";
const avatarSrc = (m: Mood) => `/avatars-garden/avatar-${m}.webp`;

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

// ---------- Chat: scripted replies first, then AI (api/chat.js) for anything else ----------
type ChatGo = SectionId | "ride";
type ChatMsg = { id: number; from: "bot" | "me"; text: string; go?: ChatGo };
const CHAT_NAMES: Record<ChatGo, string> = {
  whoami: "Home",
  about: "About",
  experience: "Experience",
  skills: "Skills",
  projects: "Projects",
  contact: "Contact",
  ride: "▶ Play the game",
};
const CHAT_HELLO =
  "hey!! I'm Sanila. Ask me anything about my projects, experience, or what I'm up to right now.";
const CHAT_QUICK = [
  "what have you built?",
  "where have you worked?",
  "are you open to work?",
  "what do you do for fun?",
];
const HOBBY_REPLY =
  "When I'm not coding, I'm hunting for new cafes and food spots, traveling, roller skating, playing badminton, hiking, or rock climbing.";
// checked top to bottom: the first match wins
// a reply can be fixed text, or built from the question (m = what matched) and your data.ts
type ChatReply = string | ((m: RegExpMatchArray) => string);
const aOrAn = (w: string) => (/^[aeiou]/i.test(w) ? "an" : "a");
const LATEST = PROJECTS[0]; // the first project in data.ts counts as the most recent
const FIRST = PROJECTS[PROJECTS.length - 1]; // the last project in data.ts is the oldest
// "Metropolitan Transportation Authority (MTA)" reads as "the MTA"
const shortCompany = (c: string) => c.replace(/^.*\((.+)\)$/, "the $1");
const NOW_JOBS = JOBS.filter((j) => j.current).map(
  (j) => `${aOrAn(j.role)} ${j.role} at ${shortCompany(j.company)}`,
);
const CHAT_REPLIES: [RegExp, ChatReply, ChatGo?][] = [
  [
    /^(hi+|hey+|hello+|yo|sup|hiya)( there| sanila)?[\s!.?]*$/,
    "hi!! what do you want to know? you can ask about my projects, experience, skills, or school.",
  ],
  [
    /favou?rite food|fav food|food do you like|like to eat|cuisine|hungry|\beat\b/,
    "I love all kinds of food, especially Thai, Japanese, Chinese, Korean, Yemeni, and desi food!",
  ],
  [
    /music|songs?\b|listen|artist|singer|band\b|k-?pop|playlist/,
    "I listen to pretty much everything! I used to be a big K-pop fan.",
  ],
  [
    /tennis/,
    "Yes! I was actually part of the girls' varsity tennis team during my senior year of high school! To see what else I like to do, check out my About section.",
    "about",
  ],
  [
    /piano/,
    "I did a little back in high school, but it's not a hobby of mine. To see my hobbies, check out my About section.",
    "about",
  ],
  [
    /(basketball|soccer|football|volleyball|baseball|softball|hockey|lacrosse|cricket|golf|swimming|track|boxing|wrestling|gymnastics|cheer(leading)?)/,
    (m) =>
      `Nope, not much of ${aOrAn(m[1])} ${m[1]} person! To see what I do play, check out my About section.`,
    "about",
  ],
  [
    /hobb|for fun|free time|not coding|interests?\b|weekend|badminton|hik(e|ing)|skat|climb|travel|cafe|food/,
    HOBBY_REPLY,
    "about",
  ],
  [
    /\bgames?\b|play (your|the|it)|\bride\b|\btrain\b|s line|subway/,
    "I built a little subway game about my journey in tech! Ride the S line through 9 stops, from my first line of code to today.",
    "ride",
  ],
  [
    /why (did|do) you|get into|got into|inspire|passion|goals?\b|future|plans?\b|journey/,
    "It started in high school with a four-year software engineering program. Building my own projects made me see myself as a software engineer, and I love that tech lets me build things with purpose.",
    "about",
  ],
  [
    /open to work|looking for|available|hiring|opportunit|new grad|full.?time|roles?\b|positions?\b|recruit/,
    "Yes! I'm open to new grad SWE and data analyst roles. Email or LinkedIn is the best way to reach me.",
    "contact",
  ],
  [
    /\b(first|earliest|oldest)\b.*\b(project|built|build|made|app)|\b(project|built|made)\b.*\b(first|earliest|oldest)\b/,
    `My first project was ${FIRST.name} (${FIRST.tagline.replace(/\.$/, "")}). To see more, view my Projects section.`,
    "projects",
  ],
  [
    // general "what have you built" questions only; anything more specific goes to the AI
    /what (have|did) you (built|build|made|make|create|work on)|\b(your|any|the) projects\b|what.*projects|show me .*(work|projects)|\b(latest|newest|recent|most recent)\b.*\b(project|built|made|app)/,
    `I recently made ${LATEST.name}, which is ${LATEST.tagline.replace(/\.$/, "")}. To see more, view my Projects section.`,
    "projects",
  ],
  [
    /skill|stack|tech|language|framework|tool|python|javascript|typescript|java\b|react|sql|power bi|good at|strength/,
    "Mostly TypeScript, JavaScript, Python, and SQL. I build with React, Node.js, and Express, and use Power BI for data.",
    "skills",
  ],
  [
    /\bwork|job|experience|intern|company|mta|trance4mation|tech prep|nycha|permanence|currently|right now/,
    `Right now I'm ${NOW_JOBS.join(" and ")}. To view more of my professional experience, view my Experience section.`,
    "experience",
  ],
  [
    /reach|contact|email|hire|linkedin|github|connect|get in touch|talk/,
    `I'd love to hear from you! Email me at ${CONTACT.email} or find me on LinkedIn.`,
    "contact",
  ],
  [
    /school|college|universit|hunter|major|study|degree|graduat|senior/,
    "I'm a senior at CUNY Hunter College majoring in Computer Science.",
    "about",
  ],
  [
    /\bdo you (play|like|love|enjoy|do)\b|are you into|instrument|piano|guitar|violin|\bsing|\bdanc|\bdraw|\bpaint|\bread|\bbak(e|ing)|\bcook|anime|movies?|shows?\b/,
    HOBBY_REPLY,
    "about",
  ],
  [
    /who|about|yourself|story|where.*from|grow up/,
    "I'm Sanila! A CS senior at Hunter, born and raised in NYC, who loves building full-stack apps and working with data.",
    "about",
  ],
];
const CHAT_PERSONAL =
  "That's a little personal, so I'll keep it to myself! Ask me about my projects, experience, or skills instead.";
// What the AI knows about you, built from data.ts so it stays up to date
const CHAT_PROFILE = [
  `Name: Sanila Chowdhury. Born and raised in NYC.`,
  `About: ${ABOUT.join(" ")}`,
  `Roles: ${ROLES.join(", ")}.`,
  `Open to: new grad software engineering and data analyst roles.`,
  `Experience:\n${JOBS.map((j) => `- ${j.role} at ${j.company} (${j.dates}${j.current ? ", current" : ""}). Tech: ${j.tech.join(", ")}. ${j.bullets.join(" ")}`).join("\n")}`,
  `Projects (newest first, so the last one is my first/earliest project):\n${PROJECTS.map((p) => `- ${p.name}: ${p.tagline} ${p.blurb} Tech: ${p.tech.join(", ")}.`).join("\n")}`,
  `Skills:\n${SKILLS.map(([g, list]) => `- ${g}: ${list.join(", ")}`).join("\n")}`,
  `Hobbies: ${HOBBY_REPLY}`,
  `Fun facts: I love Thai, Japanese, Chinese, Korean, Yemeni, and desi food. I listen to pretty much everything and used to be a big K-pop fan. I was on the girls' varsity tennis team senior year of high school. I played a little piano in high school but it's not a hobby.`,
  `Site: I built a subway game, "Ride the S Line", about my journey in tech. Contact: ${CONTACT.email}, LinkedIn ${CONTACT.linkedin}, GitHub ${CONTACT.github}.`,
].join("\n");
// Names of your projects and companies (from data.ts), e.g. "CUNY Marketplace", "MTA", "Phil", "TRILL"
const SPECIFIC = new RegExp(
  `\\b(${[
    "trill",
    ...PROJECTS.map((p) => p.name.split(/\s+[—–-]\s+/)[0]),
    ...JOBS.flatMap((j) => [
      j.company.replace(/\s*\(.*\)$/, ""),
      j.company.match(/\((.+)\)$/)?.[1] ?? "",
      j.company.split(" ")[0].length > 4 ? j.company.split(" ")[0] : "",
    ]),
  ]
    .filter(Boolean)
    .map((n) => n.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|")})\\b`,
);
const AI_PER_VISIT = 15; // after this many AI answers, the chat points people to Contact
const CHAT_UNKNOWN =
  "Good question! I don't have an answer for that here. Try asking about my projects, experience, or skills, or reach out to me directly.";

const ChatPanel = ({
  onGo,
  onKick,
  onFace,
  hidden,
}: {
  onGo: (to: ChatGo) => void;
  onKick: () => void;
  onFace: (m: Mood) => void;
  hidden?: boolean;
}) => {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<ChatMsg[]>([]);
  const [typing, setTyping] = useState(false);
  const [text, setText] = useState("");
  const nextId = useRef(1);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const aiUsed = useRef(0);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [msgs, typing]);
  useEffect(() => {
    if (hidden) setOpen(false);
  }, [hidden]); // the game covers the window, so the chat steps aside
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const botSays = (t: string, go?: ChatGo) => {
    setTyping(true);
    window.setTimeout(() => {
      setTyping(false);
      setMsgs((m) => [
        ...m,
        { id: nextId.current++, from: "bot", text: t, go },
      ]);
    }, 650);
  };

  const openChat = () => {
    setOpen(true);
    if (msgs.length === 0) botSays(CHAT_HELLO);
    window.setTimeout(() => inputRef.current?.focus(), 300);
  };

  const ask = (raw: string) => {
    const q = raw.trim();
    if (!q) return;
    const c = q.toLowerCase();
    if (isInappropriate(c)) {
      onFace("unimpressed");
      setOpen(false);
      onKick();
      return;
    } // same kick-out as before
    setMsgs((m) => [...m, { id: nextId.current++, from: "me", text: q }]);
    if (PERSONAL.test(c)) {
      onFace("smile");
      return botSays(CHAT_PERSONAL);
    }
    // questions about one specific project or job skip the scripted replies and go to the AI
    if (!SPECIFIC.test(c))
      for (const [re, reply, go] of CHAT_REPLIES) {
        const m = c.match(re);
        if (m) return botSays(typeof reply === "string" ? reply : reply(m), go);
      }
    // nothing scripted matched: ask the AI (falls back to the old reply if it's unavailable)
    if (aiUsed.current >= AI_PER_VISIT) {
      onFace("dizzy");
      return botSays(CHAT_UNKNOWN, "contact");
    }
    aiUsed.current++;
    const history = [...msgs, { id: 0, from: "me" as const, text: q }]
      .slice(-8)
      .map(({ from, text }) => ({ from, text }));
    setTyping(true);
    fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history, profile: CHAT_PROFILE }),
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: { text?: string; go?: ChatGo }) => {
        if (!d.text) throw new Error("empty");
        onFace("smile");
        setMsgs((m) => [
          ...m,
          { id: nextId.current++, from: "bot", text: d.text!, go: d.go },
        ]);
      })
      .catch(() => {
        onFace("dizzy");
        setMsgs((m) => [
          ...m,
          {
            id: nextId.current++,
            from: "bot",
            text: CHAT_UNKNOWN,
            go: "contact",
          },
        ]);
      })
      .finally(() => setTyping(false));
  };

  const send = (e: FormEvent) => {
    e.preventDefault();
    ask(text);
    setText("");
  };

  if (hidden) return null; // hidden while the game is open (the conversation is kept)

  return (
    <>
      {!open && (
        <button
          className="chatfab"
          type="button"
          onClick={openChat}
          aria-label="Chat with Sanila"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
          </svg>
          chat with me
        </button>
      )}
      <aside
        className={`chat${open ? " on" : ""}`}
        aria-label="Chat with Sanila"
        aria-hidden={!open}
      >
        <div className="chead2">
          <span className="cav">
            <img src={avatarSrc("smile")} alt="" />
          </span>
          <span>
            <b>Sanila's chat</b>
            <small>
              <i />
              AI replies · may make mistakes
            </small>
          </span>
          <button
            type="button"
            aria-label="Close chat"
            onClick={() => setOpen(false)}
          >
            ×
          </button>
        </div>
        <div className="cmsgs" ref={listRef} aria-live="polite">
          {msgs.map((m) => (
            <div key={m.id} className={`bub ${m.from}`}>
              {m.text}
              {m.go && (
                <>
                  <br />
                  <button
                    type="button"
                    className="go"
                    onClick={() => {
                      onGo(m.go!);
                      if (window.matchMedia("(max-width: 700px)").matches)
                        setOpen(false);
                    }}
                  >
                    {m.go === "ride"
                      ? CHAT_NAMES.ride
                      : `open ${CHAT_NAMES[m.go]} →`}
                  </button>
                </>
              )}
            </div>
          ))}
          {typing && (
            <div className="typing">
              <i />
              <i />
              <i />
            </div>
          )}
        </div>
        {msgs.length <= 1 && (
          <div className="cchips">
            {CHAT_QUICK.map((q) => (
              <button key={q} type="button" onClick={() => ask(q)}>
                {q}
              </button>
            ))}
          </div>
        )}
        <form className="cform" onSubmit={send}>
          <input
            ref={inputRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="ask me anything…"
            aria-label="Message"
          />
          <button type="submit" aria-label="Send">
            ↑
          </button>
        </form>
      </aside>
    </>
  );
};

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
  const typed = useTypedRole();

  const bodyRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const secRefs = useRef<Partial<Record<SectionId, HTMLElement | null>>>({});
  const lastSec = useRef<SectionId>("whoami");
  const lockUntil = useRef(0);

  const go = useCallback((id: SectionId, fromLink = false) => {
    setActive(id);
    setTab(id);
    lastSec.current = id;
    setFace(MOOD[id]);
    lockUntil.current = Date.now() + 900;
    if (tabMode()) {
      bodyRef.current?.scrollTo({ top: 0 });
      // put the section in the address bar (#projects) so links can be shared.
      // replaceState (not pushState) keeps the tab's history at one page, which browsers
      // require before they let the kick-out popup close the tab.
      const hash = id === "whoami" ? "home" : id;
      if (!fromLink && window.location.hash.slice(1) !== hash)
        window.history.replaceState(null, "", `#${hash}`);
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
  const openRide = () => {
    setFace(MOOD.ride);
    openGame();
  };

  // When the game closes, she cheers for a moment, then goes back to the section's avatar
  const backTimer = useRef(0);
  const closeGame = useCallback(() => {
    setGameOpen(false);
    setGameLoaded(false); // unload the game so its voice and sounds stop (it starts fresh next time)
    setActive(lastSec.current);
    setFace("wave"); // waves hello when they come back from the game
    window.clearTimeout(backTimer.current);
  }, []);
  useEffect(() => () => window.clearTimeout(backTimer.current), []);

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
        <Prompt>{label}</Prompt>
        {HEADS[id] && <h2 className="chead">{HEADS[id]}</h2>}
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
              <i>
                {QUOTE.replace(/\s*[\u2661\u2764\u2665]\uFE0F?\s*$/, "")}{" "}
                <svg
                  className="qheart"
                  viewBox="0 0 24 23.63"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M11.82 23.55C11.79 23.51 11.68 23.36 11.59 23.22C11.50 23.08 11.38 22.90 11.32 22.82C11.27 22.74 11.16 22.60 11.09 22.50C11.02 22.41 10.89 22.22 10.79 22.10C10.58 21.81 10.42 21.60 10.23 21.38C10.16 21.28 9.95 21.03 9.78 20.81C9.60 20.59 9.41 20.36 9.36 20.31C9.31 20.25 9.20 20.12 9.11 20.01C8.95 19.82 8.87 19.72 8.47 19.27C8.35 19.13 8.20 18.96 8.14 18.89C7.36 17.99 6.69 17.29 5.57 16.22C4.44 15.13 3.38 14.07 3.05 13.68C2.99 13.61 2.86 13.46 2.76 13.35C2.39 12.92 2.11 12.57 1.90 12.25C1.83 12.16 1.75 12.05 1.71 11.99C1.61 11.85 1.35 11.45 1.30 11.35C1.27 11.30 1.21 11.20 1.16 11.12C1.12 11.04 1.04 10.91 1.00 10.82C0.97 10.73 0.90 10.60 0.85 10.53C0.79 10.42 0.67 10.16 0.67 10.12C0.67 10.11 0.62 10.01 0.56 9.90C0.48 9.73 0.45 9.65 0.40 9.47C0.37 9.35 0.31 9.17 0.28 9.08C0.17 8.81 0.15 8.73 0.10 8.40C0.08 8.23 0.05 8.04 0.03 7.98C-0.02 7.82 -0.02 6.04 0.03 5.85C0.05 5.79 0.08 5.59 0.10 5.42C0.16 5.04 0.19 4.92 0.28 4.69C0.32 4.59 0.37 4.42 0.40 4.31C0.45 4.08 0.47 4.02 0.59 3.79C0.64 3.70 0.70 3.57 0.72 3.50C0.75 3.43 0.81 3.31 0.87 3.22C0.92 3.13 0.98 3.03 1.00 2.99C1.30 2.40 2.13 1.48 2.73 1.08C2.80 1.04 2.90 0.96 2.97 0.92C3.19 0.75 3.60 0.52 3.77 0.47C3.86 0.43 4.01 0.37 4.12 0.32C4.36 0.22 4.35 0.22 4.71 0.16C4.92 0.12 5.06 0.09 5.15 0.06C5.32 -0.00 6.39 -0.03 6.54 0.03C6.65 0.07 6.93 0.13 7.15 0.16C7.56 0.20 7.67 0.23 7.93 0.35C8.00 0.38 8.15 0.43 8.25 0.46C9.20 0.74 10.32 1.62 11.06 2.67C11.25 2.94 11.28 3.00 11.35 3.13C11.39 3.20 11.45 3.31 11.49 3.38C11.54 3.46 11.61 3.59 11.64 3.68C11.84 4.15 12.16 4.15 12.36 3.68C12.39 3.59 12.46 3.46 12.51 3.38C12.55 3.31 12.61 3.20 12.65 3.13C12.72 3.00 12.75 2.94 12.94 2.67C13.68 1.62 14.80 0.74 15.75 0.46C15.85 0.43 16.00 0.38 16.07 0.35C16.33 0.23 16.44 0.20 16.85 0.16C17.07 0.13 17.35 0.07 17.46 0.03C17.61 -0.03 18.68 -0.00 18.85 0.06C18.94 0.09 19.08 0.12 19.29 0.16C19.65 0.22 19.64 0.22 19.88 0.32C19.99 0.37 20.14 0.43 20.23 0.47C20.40 0.52 20.81 0.75 21.03 0.92C21.10 0.96 21.20 1.04 21.27 1.08C21.87 1.48 22.70 2.40 23.00 2.99C23.02 3.03 23.08 3.13 23.13 3.22C23.19 3.31 23.25 3.43 23.28 3.50C23.30 3.57 23.36 3.70 23.41 3.79C23.53 4.02 23.55 4.08 23.60 4.31C23.63 4.42 23.68 4.59 23.72 4.69C23.81 4.92 23.84 5.04 23.90 5.42C23.92 5.59 23.95 5.79 23.97 5.85C24.02 6.04 24.02 7.82 23.97 7.98C23.95 8.04 23.92 8.23 23.90 8.40C23.85 8.73 23.83 8.81 23.72 9.08C23.69 9.17 23.63 9.35 23.60 9.47C23.55 9.65 23.52 9.73 23.44 9.90C23.38 10.01 23.33 10.11 23.33 10.12C23.33 10.16 23.21 10.42 23.15 10.53C23.10 10.60 23.03 10.73 23.00 10.82C22.96 10.91 22.88 11.04 22.84 11.12C22.79 11.20 22.73 11.30 22.70 11.35C22.65 11.45 22.39 11.85 22.29 11.99C22.25 12.05 22.17 12.16 22.10 12.25C21.89 12.57 21.61 12.92 21.24 13.35C21.14 13.46 21.01 13.61 20.95 13.68C20.62 14.07 19.56 15.13 18.43 16.22C17.31 17.29 16.64 17.99 15.86 18.89C15.80 18.96 15.65 19.13 15.53 19.27C15.13 19.72 15.05 19.82 14.89 20.01C14.80 20.12 14.69 20.25 14.64 20.31C14.59 20.36 14.40 20.59 14.22 20.81C14.05 21.03 13.84 21.28 13.77 21.38C13.58 21.60 13.42 21.81 13.21 22.10C13.11 22.22 12.98 22.41 12.91 22.50C12.84 22.60 12.73 22.74 12.68 22.82C12.62 22.90 12.50 23.08 12.41 23.22C12.14 23.63 12.14 23.63 12.00 23.63C11.88 23.63 11.88 23.63 11.82 23.55ZM12.15 21.81C12.25 21.76 12.32 21.67 12.65 21.18C12.74 21.04 12.85 20.89 13.07 20.61C13.33 20.29 13.42 20.16 13.52 20.03C13.63 19.89 13.90 19.55 14.05 19.38C14.36 19.03 14.54 18.83 14.70 18.66C14.80 18.55 14.94 18.40 15.01 18.32C16.04 17.16 17.24 15.92 18.02 15.24C18.27 15.01 19.36 13.92 19.70 13.54C20.40 12.77 21.00 12.04 21.26 11.67C21.33 11.56 21.42 11.43 21.45 11.39C21.56 11.23 21.78 10.89 21.85 10.76C21.89 10.68 21.95 10.56 21.99 10.49C22.04 10.42 22.09 10.31 22.11 10.26C22.13 10.21 22.20 10.06 22.27 9.94C22.33 9.82 22.41 9.65 22.44 9.57C22.46 9.49 22.52 9.36 22.55 9.29C22.65 9.10 22.69 8.98 22.74 8.72C22.77 8.60 22.82 8.40 22.85 8.29C23.09 7.55 23.09 6.04 22.85 5.30C22.81 5.18 22.77 5.01 22.75 4.91C22.69 4.62 22.67 4.57 22.56 4.35C22.51 4.24 22.45 4.10 22.43 4.05C22.38 3.92 22.34 3.84 22.27 3.73C22.24 3.69 22.18 3.58 22.13 3.49C21.79 2.85 20.90 1.92 20.37 1.64C20.30 1.61 20.18 1.54 20.09 1.49C19.97 1.41 19.89 1.38 19.71 1.32C19.59 1.28 19.42 1.22 19.33 1.18C18.79 0.96 17.15 0.95 16.58 1.17C16.50 1.21 16.32 1.27 16.19 1.31C16.06 1.36 15.90 1.42 15.84 1.46C15.77 1.49 15.64 1.56 15.54 1.62C14.93 1.95 14.32 2.50 13.86 3.15C13.82 3.21 13.74 3.32 13.69 3.39C13.64 3.46 13.56 3.59 13.51 3.67C13.46 3.76 13.38 3.88 13.34 3.95C13.30 4.02 13.25 4.12 13.22 4.19C13.20 4.25 13.13 4.38 13.08 4.48C13.03 4.58 12.96 4.73 12.92 4.82C12.89 4.91 12.82 5.06 12.76 5.16C12.71 5.26 12.64 5.38 12.61 5.43C12.33 5.95 11.67 5.95 11.39 5.43C11.36 5.38 11.29 5.26 11.24 5.16C11.18 5.06 11.11 4.91 11.08 4.82C11.04 4.73 10.97 4.58 10.92 4.48C10.87 4.38 10.80 4.25 10.78 4.19C10.75 4.12 10.70 4.02 10.66 3.95C10.62 3.88 10.54 3.76 10.49 3.67C10.44 3.59 10.36 3.46 10.31 3.39C10.26 3.32 10.18 3.21 10.14 3.15C9.68 2.50 9.07 1.95 8.46 1.62C8.36 1.56 8.23 1.49 8.16 1.46C8.10 1.42 7.94 1.36 7.81 1.31C7.68 1.27 7.50 1.21 7.42 1.17C6.85 0.95 5.21 0.96 4.67 1.18C4.58 1.22 4.41 1.28 4.29 1.32C4.11 1.38 4.03 1.41 3.91 1.49C3.82 1.54 3.70 1.61 3.63 1.64C3.10 1.92 2.21 2.85 1.87 3.49C1.82 3.58 1.76 3.69 1.73 3.73C1.66 3.84 1.62 3.92 1.57 4.05C1.55 4.10 1.49 4.24 1.44 4.35C1.33 4.57 1.31 4.62 1.25 4.91C1.23 5.01 1.19 5.18 1.15 5.30C0.91 6.04 0.91 7.55 1.15 8.29C1.18 8.40 1.23 8.60 1.26 8.72C1.31 8.98 1.35 9.10 1.45 9.29C1.48 9.36 1.54 9.49 1.56 9.57C1.59 9.65 1.67 9.82 1.73 9.94C1.80 10.06 1.87 10.21 1.89 10.26C1.91 10.31 1.96 10.42 2.01 10.49C2.05 10.56 2.11 10.68 2.15 10.76C2.22 10.89 2.44 11.23 2.55 11.39C2.58 11.43 2.67 11.56 2.74 11.67C3.00 12.04 3.60 12.77 4.30 13.54C4.64 13.92 5.73 15.01 5.98 15.24C6.76 15.92 7.96 17.16 8.99 18.32C9.06 18.40 9.20 18.55 9.30 18.66C9.46 18.83 9.64 19.03 9.95 19.38C10.10 19.55 10.37 19.89 10.48 20.03C10.58 20.16 10.67 20.29 10.93 20.61C11.15 20.89 11.26 21.04 11.35 21.18C11.72 21.73 11.77 21.79 11.92 21.84C11.97 21.86 12.09 21.84 12.15 21.81Z"
                  />
                </svg>
              </i>
            </div>
            <button
              className={`f ride${active === "ride" ? " on" : ""}`}
              type="button"
              onClick={openRide}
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
              </div>,
            )}
            {tab === "whoami" && (
              <img
                className="lantern"
                src="/images/rose-lantern.webp"
                alt=""
                aria-hidden="true"
              />
            )}

            {section(
              "about",
              <>
                {ABOUT.map((p) => (
                  <p key={p.slice(0, 20)}>{p}</p>
                ))}
                <p>
                  When I'm not coding, you'll find me hunting for new cafes and
                  food spots, traveling, roller skating, playing badminton,
                  hiking, or rock climbing.
                </p>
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
                <p className="csub">
                  I'm always open to new opportunities, collaborations, or a
                  friendly chat about tech.
                </p>
                <p className="open cnow">
                  <span className="live" />
                  Open to new grad SWE and data analyst roles
                </p>
                <div className="clist">
                  <CopyRow label="email" value={CONTACT.email} />
                  <ContactRow
                    icon="linkedin"
                    label="linkedin"
                    value="sanilachowdhury"
                    href={CONTACT.linkedin}
                    newTab
                  />
                  <ContactRow
                    icon="github"
                    label="github"
                    value="sanilac6459"
                    href={CONTACT.github}
                    newTab
                  />
                </div>
                <footer className="cfoot">
                  <span>© {new Date().getFullYear()} Sanila Chowdhury</span>
                </footer>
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

        <ChatPanel
          onGo={(to) => (to === "ride" ? openRide() : go(to))}
          onKick={() => setKick(3)}
          onFace={setFace}
          hidden={gameOpen}
        />
      </div>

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
