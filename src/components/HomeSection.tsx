import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";

const roles = [
  "software engineer",
  "data analyst",
  "full-stack developer",
  "tech enthusiast",
  "women in tech",
];

// Sketch avatars in /public/avatars.
// Her expression follows the typing line; clicking her shows another mood for a few seconds.
const ROLE_MOOD: Record<string, string> = {
  "software engineer": "wink",
  "data analyst": "thinking",
  "full-stack developer": "laugh",
  "tech enthusiast": "surprised",
  "women in tech": "love",
};
const MOODS = [
  "smile",
  "wink",
  "love",
  "surprised",
  "thinking",
  "unimpressed",
  "annoyed",
  "dizzy",
  "laugh",
];

const HomeSection = () => {
  const [clicked, setClicked] = useState<number | null>(null);

  // load every mood up front so switching never flickers
  useEffect(() => {
    MOODS.forEach((m) => {
      const img = new Image();
      img.src = `/avatars/avatar-${m}.webp`;
    });
  }, []);

  // a clicked mood shows for 3 seconds, then she goes back to matching the typing line
  useEffect(() => {
    if (clicked === null) return;
    const t = setTimeout(() => setClicked(null), 3000);
    return () => clearTimeout(t);
  }, [clicked]);

  const [displayed, setDisplayed] = useState("");
  const [roleIndex, setRoleIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);

  // her expression matches the role being typed (or the mood you clicked)
  const face =
    clicked !== null ? MOODS[clicked] : ROLE_MOOD[roles[roleIndex]] || "smile";

  useEffect(() => {
    const current = roles[roleIndex];
    let timeout: ReturnType<typeof setTimeout>;

    if (!deleting && charIndex < current.length) {
      timeout = setTimeout(() => {
        setDisplayed(current.slice(0, charIndex + 1));
        setCharIndex(charIndex + 1);
      }, 80);
    } else if (!deleting && charIndex === current.length) {
      timeout = setTimeout(() => setDeleting(true), 1500);
    } else if (deleting && charIndex > 0) {
      timeout = setTimeout(() => {
        setDisplayed(current.slice(0, charIndex - 1));
        setCharIndex(charIndex - 1);
      }, 40);
    } else if (deleting && charIndex === 0) {
      setDeleting(false);
      setRoleIndex((roleIndex + 1) % roles.length);
    }

    return () => clearTimeout(timeout);
  }, [charIndex, deleting, roleIndex]);

  return (
    <section
      id="home"
      className="min-h-screen flex items-center justify-center relative overflow-hidden pt-32 md:pt-44 px-0 sm:px-0"
    >
      {/* Same container as the navbar, so the text lines up with your name up top */}
      <div className="container z-10 w-full">
        <div className="max-w-7xl flex flex-col-reverse md:flex-row md:items-center md:justify-between gap-8">
          <div className="animate-fade-in flex flex-col items-start text-left">
            {/* Main Heading */}
            <h1 className="font-serif-display font-semibold mb-6 leading-[0.95]">
              {/* Name */}
              <span
                className="block text-4xl sm:text-5xl md:text-6xl lg:text-7xl"
                style={{
                  color: "var(--wine)",
                }}
              >
                Sanila Chowdhury
              </span>
            </h1>

            {/* Rotating Roles, terminal style */}
            <p className="font-mono-ui text-xl md:text-3xl mb-6 min-h-[1.5em]">
              <span className="mr-3" style={{ color: "var(--live)" }}>
                $
              </span>
              <span style={{ color: "var(--rose-btn)" }}>{displayed}</span>
              <span className="blink-cursor" aria-hidden="true" />
            </p>

            {/* Intro */}
            <p
              className="text-base md:text-lg max-w-2xl font-light leading-relaxed mb-8"
              style={{ color: "var(--ink)" }}
            >
              <span style={{ color: "var(--rose)" }}>
                Building with purpose
              </span>{" "}
              through full-stack apps and data that drives real decisions.
            </p>

            {/* Open to work */}
            <p
              className="flex items-center gap-2.5 text-sm sm:text-base mb-5"
              style={{ color: "var(--wine)" }}
            >
              <span
                className="live-dot w-2.5 h-2.5 rounded-full shrink-0"
                style={{ background: "var(--live)" }}
              />
              Open to new grad SWE and data analyst roles
            </p>

            {/* Right now */}
            <div
              className="mb-8 w-full max-w-xl rounded-2xl px-5 py-4 text-left grid gap-2 backdrop-blur-sm"
              style={{
                background: "var(--card-bg)",
                border: "1px solid var(--line)",
              }}
            >
              <p
                className="text-[12.5px] uppercase tracking-[0.18em] font-medium"
                style={{ color: "var(--muted)" }}
              >
                Right now
              </p>
              <p
                className="text-sm sm:text-base"
                style={{ color: "var(--wine)" }}
              >
                <b className="font-semibold">CS Student</b> at{" "}
                <span style={{ color: "var(--rose)" }}>Hunter College</span>
                <span
                  className="whitespace-nowrap"
                  style={{ color: "var(--muted)" }}
                >
                  {" "}
                  · Expected May 2027
                </span>
              </p>
              <p
                className="text-sm sm:text-base"
                style={{ color: "var(--wine)" }}
              >
                <b className="font-semibold">Software Engineer Intern</b> at{" "}
                <span style={{ color: "var(--rose)" }}>
                  Trance4mation Games
                </span>
              </p>
              <p
                className="text-sm sm:text-base"
                style={{ color: "var(--wine)" }}
              >
                <b className="font-semibold">Data Analyst Intern</b> at{" "}
                <span style={{ color: "var(--rose)" }}>
                  Metropolitan Transportation Authority (MTA)
                </span>
              </p>
            </div>

            {/* Buttons */}
            <div className="flex flex-wrap gap-4">
              {/* View My Work */}
              <Button
                className="text-white px-8 py-6 rounded-full shadow-lg hover:shadow-xl transition-all"
                style={{
                  backgroundColor: "var(--rose-btn)",
                }}
                asChild
              >
                <a href="#projects">View My Work</a>
              </Button>

              {/* About Me */}
              <Button
                variant="outline"
                className="px-8 py-6 rounded-full backdrop-blur-sm transition-all"
                style={{
                  backgroundColor: "var(--glass)",
                  borderColor: "var(--wine)",
                  color: "var(--wine)",
                }}
                asChild
              >
                <a href="#about">About Me</a>
              </Button>
            </div>
          </div>

          {/* Sketch avatar: changes mood with the typing line, click for another mood */}
          <div className="animate-fade-in shrink-0 self-start md:self-center md:-translate-y-12">
            <button
              type="button"
              onClick={() =>
                setClicked(() => {
                  const cur = MOODS.indexOf(face);
                  return (cur + 1) % MOODS.length;
                })
              }
              title="click me ♡"
              aria-label="Sanila's avatar, click to change her expression"
              className="block rounded-3xl overflow-hidden transition-transform duration-300 hover:-rotate-2 hover:scale-[1.03]"
              style={{
                background: "#fdf0f3",
                border: "1px solid var(--line-strong)",
                boxShadow: "0 18px 40px -18px var(--rose-glow)",
              }}
            >
              <img
                src={`/avatars/avatar-${face}.webp`}
                alt=""
                width={384}
                height={384}
                className="w-32 h-32 sm:w-40 sm:h-40 md:w-80 md:h-80 lg:w-[26rem] lg:h-[26rem] max-w-none block"
                draggable={false}
              />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeSection;
