import React, { useEffect, useState } from "react";

// Terminal-style loading screen in the garden colors.
// Types a command, prints a few boot lines, fills a bar, then fades into the site.
// Plays on every visit and every refresh.

const PROMPT_CMD = "./start.sh";
const LINES = ["loading roses", "starting the S line", "opening portfolio"];

const TYPE_MS = 45; // per letter of the command
const LINE_MS = 260; // between boot lines
const HOLD_MS = 350; // after the bar fills
const FADE_MS = 400;

const PageLoader = ({ children }: { children: React.ReactNode }) => {
  const [show, setShow] = useState(true);
  const [fading, setFading] = useState(false);
  const [typed, setTyped] = useState(0);
  const [lines, setLines] = useState(0);
  const [barFull, setBarFull] = useState(false);

  useEffect(() => {
    if (!show) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timers: number[] = [];
    const at = (ms: number, fn: () => void) =>
      timers.push(window.setTimeout(fn, ms));

    let t = still ? 0 : 150;
    if (still) {
      setTyped(PROMPT_CMD.length);
      setLines(LINES.length);
      setBarFull(true);
      t = 600;
    } else {
      for (let i = 1; i <= PROMPT_CMD.length; i++)
        at((t += TYPE_MS), () => setTyped(i));
      t += 200;
      for (let i = 1; i <= LINES.length; i++)
        at((t += LINE_MS), () => setLines(i));
      at((t += 120), () => setBarFull(true));
      t += 550 + HOLD_MS;
    }

    at(t, () => {
      setFading(true);
      window.dispatchEvent(new Event("tf-loaded")); // tells the portfolio the loading screen is gone, so the avatar can wave
    });
    at(t + FADE_MS, () => {
      setShow(false);
    });

    return () => timers.forEach(clearTimeout);
  }, [show]);

  return (
    <>
      {children}
      {show && (
        <div
          className={`pl${fading ? " out" : ""}`}
          role="status"
          aria-label="Loading Sanila's portfolio"
        >
          <style>{CSS}</style>
          <div className="pl-win">
            <div className="pl-bar">
              <i style={{ background: "#ff5f57" }} />
              <i style={{ background: "#febc2e" }} />
              <i style={{ background: "#28c840" }} />
              <span>~/portfolio — zsh</span>
            </div>
            <div className="pl-body">
              <div className="pl-line">
                <span className="g">guest@sanila</span>{" "}
                <span className="r">~/portfolio</span>{" "}
                <img src="/images/rose-terminal.png" alt="" />{" "}
                {PROMPT_CMD.slice(0, typed)}
                {lines === 0 && <b className="pl-caret" />}
              </div>
              {LINES.slice(0, lines).map((l) => (
                <div className="pl-line pl-out" key={l}>
                  <span className="ok">✓</span> {l}…
                </div>
              ))}
              <div className="pl-track">
                <div
                  className="pl-fill"
                  style={{ width: barFull ? "100%" : "0%" }}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

const CSS = `
.pl{position:fixed;inset:0;z-index:100;display:grid;place-items:center;padding:16px;
  background:radial-gradient(ellipse 70% 60% at 80% 100%,#e4cdbf 0%,transparent 70%),#e9dccb;
  font:15px/1.7 "JetBrains Mono",ui-monospace,Menlo,monospace;color:#2a1712;
  transition:opacity ${FADE_MS}ms ease}
.pl.out{opacity:0;pointer-events:none}
.pl-win{width:min(620px,100%);background:#f7f0e6;border:1px solid rgba(140,74,56,.36);border-radius:14px;
  overflow:hidden;box-shadow:0 40px 90px -40px rgba(168,23,63,.45)}
.pl-bar{display:flex;align-items:center;gap:8px;padding:10px 14px;background:#ece0d0}
.pl-bar i{width:11px;height:11px;border-radius:50%}
.pl-bar span{flex:1;text-align:center;color:#7d6256;font-size:12.5px;margin-right:46px}
.pl-body{padding:20px 22px 22px;min-height:150px}
.pl-line{overflow-wrap:anywhere}
@media (max-width:480px){.pl{font-size:13.5px}.pl-line .r{display:none}}
.pl-line .g{color:#3f6a3f}.pl-line .r{color:#a8173f}
.pl-line img{width:14px;height:17px;vertical-align:-3px;object-fit:contain}
.pl-out{color:#7d6256;animation:pl-in .25s ease}
.pl-out .ok{color:#3f6a3f}
.pl-caret{display:inline-block;width:.55em;height:1.05em;margin-left:2px;vertical-align:-3px;background:#a8173f;animation:pl-blink 1s steps(1) infinite}
.pl-track{margin-top:16px;height:6px;border-radius:999px;background:rgba(140,74,56,.15);overflow:hidden}
.pl-fill{height:100%;border-radius:999px;background:#a8173f;transition:width .55s ease}
@keyframes pl-blink{50%{opacity:0}}
@keyframes pl-in{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.pl-caret,.pl-out{animation:none}.pl-fill{transition:none}}
`;

export default PageLoader;
