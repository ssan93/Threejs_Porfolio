import { useRef, useState } from "react";
import { motion } from "framer-motion";

import { styles } from "../styles";
import { stack } from "../constants";
import { SectionWrapper } from "../hoc";
import { textVariant } from "../utils/motion";

// Sleeve colours by area, all from the site palette.
const sleeves = {
  Web: { bg: "#7c4dff", ink: "#ffffff", sub: "#e4daff", label: "#f4f0e8", labelInk: "#4b2fb8" },
  "Web and mobile": { bg: "#f4f0e8", ink: "#14102a", sub: "#5a5370", label: "#7c4dff", labelInk: "#ffffff" },
  Mobile: { bg: "#f4f0e8", ink: "#14102a", sub: "#5a5370", label: "#7c4dff", labelInk: "#ffffff" },
  Backend: { bg: "#1a1438", ink: "#ffffff", sub: "#b9b2dc", label: "#b79bff", labelInk: "#14102a" },
  Data: { bg: "#1a1438", ink: "#ffffff", sub: "#b9b2dc", label: "#b79bff", labelInk: "#14102a" },
  Infra: { bg: "#2c294c", ink: "#ffffff", sub: "#c4bfe0", label: "#f4f0e8", labelInk: "#2c294c" },
  AI: { bg: "#b79bff", ink: "#14102a", sub: "#3d2f73", label: "#14102a", labelInk: "#ffffff" },
};

const longestWord = (name) =>
  Math.max(...name.split(" ").map((w) => w.length));

const Record = ({ tech, index, active, onSelect, onKeyNav, buttonRef }) => {
  const c = sleeves[tech.area] ?? sleeves.Infra;
  return (
    <li className={`crate-slot ${active ? "is-active" : ""}`}>
      <button
        ref={buttonRef}
        type="button"
        className="crate-item"
        aria-pressed={active}
        aria-label={`${tech.name}, ${tech.area}`}
        onClick={() => onSelect(index)}
        onMouseEnter={() => onSelect(index)}
        onFocus={() => onSelect(index)}
        onKeyDown={onKeyNav}
      >
        <span className="vinyl" aria-hidden="true">
          <span className="vinyl-disc">
            <span
              className="vinyl-label"
              style={{ background: c.label, color: c.labelInk }}
            >
              <span className="vinyl-label-text">{tech.name}</span>
            </span>
          </span>
        </span>

        <span
          className="sleeve"
          style={{ background: c.bg, color: c.ink }}
          aria-hidden="true"
        >
          <span
            className="text-[11px] tracking-[0.16em] uppercase"
            style={{ color: c.sub }}
          >
            {tech.area}
          </span>
          <span
            className="sleeve-title"
            style={{ "--chars": longestWord(tech.name) }}
          >
            {tech.name}
          </span>
          <span
            className="text-[11px] tracking-[0.16em] uppercase tabular-nums"
            style={{ color: c.sub }}
          >
            No. {String(index + 1).padStart(2, "0")}
          </span>
        </span>
      </button>
    </li>
  );
};

const Stack = () => {
  const [active, setActive] = useState(0);
  const refs = useRef([]);
  const tech = stack[active];

  const onKeyNav = (e) => {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (active + dir + stack.length) % stack.length;
    refs.current[next]?.focus();
    refs.current[next]?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  };

  return (
    <>
      <motion.div variants={textVariant()}>
        <h2 className={styles.sectionHeadText}>The stack.</h2>
        <p className={styles.sectionIntro}>
          The tools I ship with. Pull a record out to see where I used it.
        </p>
      </motion.div>

      <div className="crate mt-12">
        <ul className="crate-row">
          {stack.map((t, i) => (
            <Record
              key={t.name}
              tech={t}
              index={i}
              active={i === active}
              onSelect={setActive}
              onKeyNav={onKeyNav}
              buttonRef={(el) => (refs.current[i] = el)}
            />
          ))}
        </ul>
      </div>

      <div
        className="mt-8 grid gap-4 md:grid-cols-[auto_1fr] md:items-baseline md:gap-10 border-t border-white/10 pt-6"
        aria-live="polite"
      >
        <p className="text-secondary text-[14px]">
          Now playing{" "}
          <span className="tabular-nums">
            {active + 1}/{stack.length}
          </span>
        </p>
        <div>
          <h3 className="text-white text-[28px] font-bold leading-tight">
            {tech.name}
            <span className="ml-3 align-middle text-[14px] font-medium text-[#b79bff]">
              {tech.area}
            </span>
          </h3>
          <p className="mt-2 text-white-100/85 text-[16px] leading-[26px] max-w-[60ch]">
            {tech.text}
          </p>
          <p className="mt-3 text-secondary text-[15px]">
            Used in{" "}
            <span className="text-white-100">{tech.usedIn.join(", ")}</span>
          </p>
        </div>
      </div>
    </>
  );
};

export default SectionWrapper(Stack, "stack");
