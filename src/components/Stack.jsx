import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

import { styles } from "../styles";
import { stack } from "../constants";
import { SectionWrapper } from "../hoc";
import { textVariant } from "../utils/motion";
import { createLofi, GENRES, trackFor } from "../utils/lofi";

// Colours by area, all from the site palette. Spines alternate between
// two shades of their area so the shelf reads like a row of real records.
const palette = {
  Web: { short: "Web", accent: "#f4f0e8", accentInk: "#4b2fb8", cover: "#7c4dff", ink: "#ffffff", sub: "#e4daff", label: "#f4f0e8", spines: ["#7c4dff", "#6a3de8"] },
  "Web and mobile": { short: "Web", accent: "#7c4dff", accentInk: "#ffffff", cover: "#f4f0e8", ink: "#14102a", sub: "#5a5370", label: "#7c4dff", spines: ["#efe9dc", "#e2dacb"] },
  Mobile: { short: "App", accent: "#7c4dff", accentInk: "#ffffff", cover: "#f4f0e8", ink: "#14102a", sub: "#5a5370", label: "#7c4dff", spines: ["#e9e2d3", "#f4f0e8"] },
  Backend: { short: "API", accent: "#b79bff", accentInk: "#14102a", cover: "#1a1438", ink: "#ffffff", sub: "#b9b2dc", label: "#b79bff", spines: ["#241c4d", "#1a1438"] },
  Data: { short: "Data", accent: "#b79bff", accentInk: "#14102a", cover: "#1a1438", ink: "#ffffff", sub: "#b9b2dc", label: "#b79bff", spines: ["#2a2160", "#1f1847"] },
  Infra: { short: "Ops", accent: "#f4f0e8", accentInk: "#2c294c", cover: "#2c294c", ink: "#ffffff", sub: "#c4bfe0", label: "#f4f0e8", spines: ["#37335e", "#2c294c"] },
  AI: { short: "AI", accent: "#14102a", accentInk: "#b79bff", cover: "#b79bff", ink: "#14102a", sub: "#3d2f73", label: "#14102a", spines: ["#b79bff", "#a385f5"] },
};
const colours = (tech) => palette[tech.area] ?? palette.Infra;

// Slight, fixed variation in spine size, like a real shelf.
const spineHeights = [100, 94, 98, 90, 100, 96, 92, 100, 95, 99, 91, 97, 100, 93];
const spineWidths = [46, 40, 52, 48, 38, 44, 50, 42, 46, 40, 44, 48, 42, 46];

// Each spine gets one of a few printed designs, like a real shelf.
const ornaments = ["bands", "block", "dot", "frame"];

const longestWord = (name) =>
  Math.max(...name.split(" ").map((w) => w.length));

const Cover = ({ tech, index }) => {
  const c = colours(tech);
  return (
    <div className="wall-cover" style={{ background: c.cover, color: c.ink }}>
      <span className="text-[11px] tracking-[0.16em] uppercase" style={{ color: c.sub }}>
        {tech.area}
      </span>
      <span className="wall-cover-title" style={{ "--chars": longestWord(tech.name) }}>
        {tech.name}
      </span>
      <span
        className="text-[11px] tracking-[0.16em] uppercase tabular-nums"
        style={{ color: c.sub }}
      >
        No. {String(index + 1).padStart(2, "0")}
      </span>
    </div>
  );
};

const Stack = () => {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const refs = useRef([]);
  const player = useRef(null);
  const tech = stack[active];
  const c = colours(tech);
  const track = trackFor(active, tech.area);

  const audio = () => (player.current ??= createLofi());

  // Each record has its own track, styled by its family. While music plays,
  // picking another record crossfades to that record's track.
  const select = useCallback(
    (i) => {
      setActive(i);
      if (playing) audio().play(i, stack[i].area);
    },
    [playing]
  );

  const setMusic = (on) => {
    if (on === playing) return;
    if (on) audio().play(active, stack[active].area);
    else audio().stop();
    setPlaying(on);
  };
  const toggle = () => setMusic(!playing);

  // The tonearm: drag it onto the record to play, off to stop, or click it.
  const REST = -26;
  const [armDrag, setArmDrag] = useState(null); // live angle while dragging
  const drag = useRef(null);

  const pivotOf = (el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width * 0.73, y: r.top + r.height * 0.09 };
  };
  const angleAt = (pivot, e) =>
    (Math.atan2(e.clientY - pivot.y, e.clientX - pivot.x) * 180) / Math.PI;

  const onArmDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pivot = pivotOf(e.currentTarget);
    drag.current = {
      pivot,
      start: angleAt(pivot, e),
      from: playing ? 0 : REST,
      x: e.clientX,
      y: e.clientY,
      moved: false,
    };
  };
  const onArmMove = (e) => {
    const d = drag.current;
    if (!d) return;
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 4) return;
    d.moved = true;
    const delta = angleAt(d.pivot, e) - d.start;
    d.angle = Math.max(REST - 8, Math.min(4, d.from + delta));
    setArmDrag(d.angle);
  };
  const onArmUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (!d.moved) {
      toggle(); // a plain click
    } else {
      // Let go past halfway and the needle drops; otherwise it returns.
      setMusic((d.angle ?? d.from) > REST / 2);
    }
    setArmDrag(null);
  };

  const step = (dir) => select((active + dir + stack.length) % stack.length);

  // Quiet when the tab is in the background, and on leaving the page.
  useEffect(() => {
    const onHide = () => {
      if (document.hidden && player.current) {
        player.current.stop();
        setPlaying(false);
      }
    };
    document.addEventListener("visibilitychange", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      player.current?.close();
    };
  }, []);

  const onKeyDown = (e) => {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (active + dir + stack.length) % stack.length;
    select(next);
    refs.current[next]?.focus();
  };

  return (
    <>
      <motion.div variants={textVariant()}>
        <h2 className={styles.sectionHeadText}>The stack.</h2>
        <p className={styles.sectionIntro}>
          The tools I ship with. Pick a record off the shelf to see where I
          used it.
        </p>
      </motion.div>

      <div className={`record-wall mt-12 ${playing ? "is-playing" : ""}`}>
        {/* The wall: the chosen record, face out, with its vinyl pulled. */}
        <div className="wall">
          <div className="wall-info" aria-live="polite">
            <p className="text-[12px] tracking-[0.16em] uppercase text-[#b79bff]">
              {tech.area}
            </p>
            <h3 className="mt-2 text-white font-black text-[clamp(32px,4vw,48px)] leading-[1] tracking-[-0.02em] uppercase">
              {tech.name}
            </h3>
            <p className="mt-4 text-white-100/85 text-[16px] leading-[25px] max-w-[34ch]">
              {tech.text}
            </p>
            <p className="mt-3 text-secondary text-[15px] leading-[23px]">
              Used in{" "}
              <span className="text-white-100">{tech.usedIn.join(", ")}</span>
            </p>
          </div>

          <div className="wall-record" key={tech.name}>
            <div className="wall-vinyl" aria-hidden="true">
              <div className="wall-disc">
                <span className="wall-label" style={{ background: c.label }} />
              </div>
            </div>
            <div aria-hidden="true">
              <Cover tech={tech} index={active} />
            </div>
            <button
              type="button"
              className={`wall-arm ${armDrag !== null ? "is-dragging" : ""}`}
              style={armDrag !== null ? { transform: `rotate(${armDrag}deg)` } : undefined}
              aria-label={playing ? "Lift the needle (stop music)" : "Drop the needle (play music)"}
              aria-pressed={playing}
              onPointerDown={onArmDown}
              onPointerMove={onArmMove}
              onPointerUp={onArmUp}
              onPointerCancel={() => {
                drag.current = null;
                setArmDrag(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  toggle();
                }
              }}
            >
            <svg viewBox="0 0 60 150" fill="none" aria-hidden="true">
              <circle cx="44" cy="14" r="9" fill="#2c294c" stroke="#aaa6c3" strokeWidth="2" />
              <circle cx="44" cy="14" r="3" fill="#aaa6c3" />
              <path d="M44 14 L40 104 L26 132" stroke="#cfc9ef" strokeWidth="3" strokeLinecap="round" />
              <rect x="18" y="128" width="14" height="10" rx="2" transform="rotate(30 25 133)" fill="#cfc9ef" />
            </svg>
            </button>
          </div>

          <div className="player">
            <div className="flex items-center gap-3">
              <span
                className="player-thumb"
                aria-hidden="true"
              >
                <span className="player-thumb-disc" />
              </span>
              <div className="min-w-0">
                <p className="text-white text-[15px] font-semibold leading-tight truncate">
                  {GENRES[track.genre].label}
                </p>
                <p className="text-secondary text-[13px] leading-tight mt-0.5 whitespace-nowrap">
                  {tech.name} · {track.bpm} BPM
                </p>
              </div>
              <span className={`eq ${playing ? "is-on" : ""}`} aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
              </span>
            </div>
            <div className="mt-4 flex items-center justify-center gap-3">
              <button type="button" className="player-btn" onClick={() => step(-1)} aria-label="Previous record">
                <svg viewBox="0 0 16 16" className="w-4 h-4" fill="currentColor" aria-hidden="true">
                  <path d="M3 3h2v10H3zM14 3v10L6 8z" />
                </svg>
              </button>
              <button
                type="button"
                className="player-btn player-btn--main"
                onClick={toggle}
                aria-label={playing ? "Pause music" : "Play music"}
                aria-pressed={playing}
              >
                {playing ? (
                  <svg viewBox="0 0 16 16" className="w-4 h-4" fill="currentColor" aria-hidden="true">
                    <path d="M4 3h3v10H4zM9 3h3v10H9z" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 16 16" className="w-4 h-4" fill="currentColor" aria-hidden="true">
                    <path d="M4 2.5v11L13.5 8z" />
                  </svg>
                )}
              </button>
              <button type="button" className="player-btn" onClick={() => step(1)} aria-label="Next record">
                <svg viewBox="0 0 16 16" className="w-4 h-4" fill="currentColor" aria-hidden="true">
                  <path d="M11 3h2v10h-2zM2 3v10l8-5z" />
                </svg>
              </button>
            </div>
            <p className="mt-3 text-center text-[12px] text-secondary">
              {playing ? "Pick another record to change the track." : "Drop the arm on the record to play."}
            </p>
          </div>
        </div>

        {/* The shelf: one line of records, spine out, like books. */}
        <div className="shelf">
          <ul className="shelf-row" role="list">
            {stack.map((t, i) => {
              const tc = colours(t);
              const isActive = i === active;
              const bg = tc.spines[i % 2];
              const dark = ["Backend", "Data", "Infra", "Web"].includes(t.area);
              return (
                <li key={t.name} className="shelf-slot">
                  <button
                    ref={(el) => (refs.current[i] = el)}
                    type="button"
                    className={`spine spine--${ornaments[i % ornaments.length]} ${
                      isActive ? "is-active" : ""
                    }`}
                    style={{
                      background: bg,
                      color: dark ? "#ffffff" : "#14102a",
                      height: `${spineHeights[i % spineHeights.length]}%`,
                      "--w": spineWidths[i % spineWidths.length],
                      "--accent": tc.accent,
                      "--accent-ink": tc.accentInk,
                    }}
                    aria-pressed={isActive}
                    aria-label={`${t.name}, ${t.area}`}
                    onClick={() => select(i)}
                    onKeyDown={onKeyDown}
                  >
                    <span className="spine-num tabular-nums">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="spine-band" />
                    <span className={`spine-text ${t.name.length > 9 ? "is-long" : ""}`}>
                      {t.name}
                    </span>
                    <span className="spine-band" />
                    <span className="spine-foot">{tc.short}</span>
                    <span className="spine-tip" aria-hidden="true">
                      {t.name}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="shelf-plank" aria-hidden="true" />
        </div>
      </div>
    </>
  );
};

export default SectionWrapper(Stack, "stack");
