import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

import { styles } from "../styles";
import { stack } from "../constants";
import { SectionWrapper } from "../hoc";
import { textVariant } from "../utils/motion";

const TURN_MS = 850;

// Pages: cover, one per technology, back cover.
const pages = [
  { kind: "cover" },
  ...stack.map((tech, i) => ({ kind: "tech", tech, number: i + 1 })),
  { kind: "end" },
];

const Cover = () => (
  <div className="book-cover">
    <p className="text-[#b79bff] text-[13px] font-semibold tracking-[0.18em] uppercase">
      Steven San
    </p>
    <div>
      <p className="text-white font-black text-[clamp(34px,5vw,52px)] leading-[1.02] tracking-[-0.02em]">
        The
        <br />
        stack.
      </p>
      <p className="mt-4 text-[#cfc9ef] text-[15px] leading-[22px] max-w-[24ch]">
        {stack.length} tools, and where I used each one.
      </p>
    </div>
    <p className="text-[#cfc9ef] text-[13px]">Turn the page →</p>
  </div>
);

const EndPage = () => (
  <div className="book-cover items-start">
    <p className="text-[#b79bff] text-[13px] font-semibold tracking-[0.18em] uppercase">
      The end
    </p>
    <div>
      <p className="text-white font-black text-[clamp(28px,4vw,40px)] leading-[1.05] tracking-[-0.02em]">
        Need these on your team?
      </p>
      <a
        href="#contact"
        data-book-link
        tabIndex={-1}
        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#7c4dff] hover:bg-[#6d3ee6] px-5 py-3 text-white font-semibold text-[15px] transition-colors"
      >
        Let's talk
      </a>
    </div>
    <p className="text-[#cfc9ef] text-[13px]">steven-san.com</p>
  </div>
);

const TechPage = ({ tech, number }) => (
  <div className="book-paper">
    <p className="flex justify-between text-[12px] tracking-[0.14em] uppercase text-[#6b6480]">
      <span>{tech.area}</span>
      <span className="tabular-nums">{String(number).padStart(2, "0")}</span>
    </p>
    <div>
      <h3 className="text-[#14102a] font-black text-[clamp(30px,4.2vw,46px)] leading-[1.02] tracking-[-0.02em] break-words">
        {tech.name}
      </h3>
      <p className="mt-3 text-[#3d3654] text-[15px] leading-[22px] max-w-[26ch]">
        {tech.text}
      </p>
    </div>
    <div>
      <p className="text-[12px] tracking-[0.14em] uppercase text-[#6b6480]">
        Used in
      </p>
      <ul className="mt-2 flex flex-wrap gap-1.5">
        {tech.usedIn.map((project) => (
          <li
            key={project}
            className="text-[13px] leading-none text-[#4b2fb8] bg-[#7c4dff]/10 rounded-full px-2.5 py-[6px]"
          >
            {project}
          </li>
        ))}
      </ul>
    </div>
  </div>
);

const Page = ({ page }) => {
  if (!page) return <div className="book-paper book-blank" />;
  if (page.kind === "cover") return <Cover />;
  if (page.kind === "end") return <EndPage />;
  return <TechPage tech={page.tech} number={page.number} />;
};

const useSpread = () => {
  const query = "(min-width: 720px)";
  const [spread, setSpread] = useState(
    () => typeof window !== "undefined" && window.matchMedia(query).matches
  );
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = (e) => setSpread(e.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);
  return spread;
};

const Stack = () => {
  const spread = useSpread();
  // Two-page spread: each leaf carries two pages (front, back).
  // Single page (phones): each leaf carries one page and a blank back.
  const leaves = spread
    ? Array.from({ length: Math.ceil(pages.length / 2) }, (_, i) => ({
        front: pages[2 * i],
        back: pages[2 * i + 1],
      }))
    : pages.map((page) => ({ front: page, back: null }));

  const [turned, setTurned] = useState(0);
  const [turning, setTurning] = useState(null);
  const timer = useRef();
  const pointer = useRef(null);

  // Keep the reader on the same page when switching layouts.
  const prevSpread = useRef(spread);
  useEffect(() => {
    if (prevSpread.current === spread) return;
    setTurned((t) => (spread ? Math.ceil(t / 2) : Math.max(0, t * 2 - 1)));
    prevSpread.current = spread;
  }, [spread]);

  const lastIndex = leaves.length - (spread ? 0 : 1);

  const go = useCallback(
    (dir) => {
      const next = Math.min(lastIndex, Math.max(0, turned + dir));
      if (next === turned) return;
      // The leaf in motion rides above the others until it lands.
      setTurning(dir > 0 ? turned : next);
      setTurned(next);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setTurning(null), TURN_MS);
    },
    [lastIndex, turned]
  );

  useEffect(() => () => clearTimeout(timer.current), []);

  const atStart = turned === 0;
  const atEnd = turned === lastIndex;

  // Where the reader is, for the counter and screen readers.
  const visible = spread
    ? [pages[2 * turned - 1], pages[2 * turned]].filter(Boolean)
    : [pages[turned]];
  const techsShown = visible.filter((p) => p.kind === "tech");
  const status = techsShown.length
    ? techsShown.map((p) => `${p.tech.name}: ${p.tech.text}`).join(" ")
    : atStart
    ? "Cover"
    : "Back cover";
  const counter = techsShown.length
    ? techsShown.map((p) => p.number).join("–") + ` of ${stack.length}`
    : atStart
    ? "Cover"
    : "The end";

  // Closed book sits centred; open book centres the spread.
  const shift = spread ? (atStart ? "-25%" : atEnd ? "25%" : "0%") : "0%";

  const onPointerDown = (e) => {
    pointer.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e) => {
    const start = pointer.current;
    pointer.current = null;
    if (!start || e.target.closest("[data-book-link]")) return;
    const dx = e.clientX - start.x;
    if (Math.abs(dx) > 40) return go(dx < 0 ? 1 : -1); // swipe
    const rect = e.currentTarget.getBoundingClientRect();
    go(e.clientX - rect.left > rect.width / 2 ? 1 : -1); // tap a side
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(-1);
    }
  };

  return (
    <>
      <motion.div variants={textVariant()}>
        <h2 className={styles.sectionHeadText}>The stack.</h2>
        <p className={styles.sectionIntro}>
          The tools I ship with, and where I used each one. Turn the pages.
        </p>
      </motion.div>

      <div
        className="mt-12 flex flex-col items-center"
        role="group"
        aria-roledescription="book"
        aria-label="The stack"
        onKeyDown={onKeyDown}
      >
        <div className={`book-stage ${spread ? "is-spread" : "is-single"}`}>
          <div
            className="book"
            style={{ transform: `translateX(${shift})` }}
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            aria-hidden="true"
          >
            {leaves.map((leaf, i) => {
              const isTurned = i < turned;
              const z =
                turning === i ? 200 : isTurned ? i + 1 : leaves.length - i;
              return (
                <div
                  key={i}
                  className={`leaf ${isTurned ? "is-turned" : ""} ${
                    turning === i ? "is-turning" : ""
                  }`}
                  style={{ zIndex: z }}
                >
                  <div className="face face-front">
                    <Page page={leaf.front} />
                  </div>
                  <div className="face face-back">
                    <Page page={leaf.back} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-8 flex items-center gap-4">
          <button
            type="button"
            onClick={() => go(-1)}
            disabled={atStart}
            aria-label="Previous page"
            className="book-btn"
          >
            <svg viewBox="0 0 16 16" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M10 3 5 8l5 5" />
            </svg>
          </button>
          <p className="min-w-[96px] text-center text-secondary text-[14px] tabular-nums">
            {counter}
          </p>
          <button
            type="button"
            onClick={() => go(1)}
            disabled={atEnd}
            aria-label="Next page"
            className="book-btn"
          >
            <svg viewBox="0 0 16 16" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m6 3 5 5-5 5" />
            </svg>
          </button>
        </div>
        <p className="sr-only" aria-live="polite">
          {status}
        </p>
      </div>

      {/* The full list, for screen readers and anyone without the book. */}
      <ul className="sr-only">
        {stack.map((tech) => (
          <li key={tech.name}>
            {tech.name}: {tech.text} Used in {tech.usedIn.join(", ")}.
          </li>
        ))}
      </ul>
    </>
  );
};

export default SectionWrapper(Stack, "stack");
