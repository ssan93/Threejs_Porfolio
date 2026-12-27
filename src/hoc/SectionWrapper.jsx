import { useRef } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "framer-motion";

import { styles } from "../styles";
import { staggerContainer } from "../utils/motion";

// Sections alternate between the page navy and a lifted navy. Each one's top
// edge is a band of pixels that fill in, block by block, as it scrolls in.
const RAISED = new Set(["do", "work", "contact"]);
const COLS = 24;
const ROWS = 3;

// Fixed pseudo-random thresholds so the pattern is the same on every visit.
// Lower rows fill first; within a row, blocks fill in a scattered order.
const blocks = Array.from({ length: COLS * ROWS }, (_, i) => {
  const row = Math.floor(i / COLS); // 0 = top row
  const seed = Math.sin(i * 12.9898) * 43758.5453;
  const jitter = seed - Math.floor(seed);
  const t = ((ROWS - 1 - row) / ROWS) * 0.55 + jitter * 0.45;
  return { col: i % COLS, row, t: Math.min(0.97, t) };
});

const StarWrapper = (Component, idName) =>
  function HOC() {
    const ref = useRef(null);
    const band = useRef(null);
    const reduce = useReducedMotion();
    const { scrollYProgress } = useScroll({
      target: ref,
      offset: ["start end", "start 30%"],
    });
    useMotionValueEvent(scrollYProgress, "change", (p) => {
      band.current?.style.setProperty("--p", reduce ? 1 : p.toFixed(3));
    });

    const raised = RAISED.has(idName);
    const fill = raised ? "bg-[#0d0b24]" : "bg-primary";

    return (
      <section ref={ref} className="relative isolate -mt-16 overflow-x-clip">
        {/* The panel, below the pixel band. */}
        <div aria-hidden="true" className={`absolute inset-x-0 top-16 bottom-0 -z-10 ${fill}`} />
        {/* The pixel band: the section's top edge, filling in as it arrives. */}
        <div
          ref={band}
          aria-hidden="true"
          className="pixel-band absolute inset-x-0 top-0 h-16 -z-10"
          style={{ "--p": reduce ? 1 : 0 }}
        >
          {blocks.map((b, i) => (
            <span
              key={i}
              className={fill}
              style={{
                left: `${(b.col / COLS) * 100}%`,
                top: `${(b.row / ROWS) * 100}%`,
                "--t": b.t,
              }}
            />
          ))}
        </div>
        <motion.div
          variants={staggerContainer()}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
          className={`${styles.padding} pt-24 sm:pt-28 pb-28 sm:pb-36 max-w-7xl mx-auto relative z-0`}
        >
          <span className="hash-span" id={idName}>
            &nbsp;
          </span>

          <Component />
        </motion.div>
      </section>
    );
  };

export default StarWrapper;
