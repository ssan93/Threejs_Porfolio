import { useCallback, useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

// Replacement characters are picked to match each letter's shape, so a
// scrambled letter never spills into its neighbours.
const POOLS = {
  thin: "il1|!:;.'",
  lower: "abcdeghknopqsuvxyz",
  upper: "ABCDEFGHKNOPRSUXYZ0123456789",
};
const poolFor = (ch, width, size) => {
  if (width < size * 0.36) return POOLS.thin;
  return ch === ch.toUpperCase() && ch !== ch.toLowerCase() ? POOLS.upper : POOLS.lower;
};

// A headline that decodes from scrambled characters, left to right, on load,
// and scrambles again when you hover it. Letter widths are locked first so
// nothing reflows while it scrambles.
// parts: [{ text, className }]
export const DecodeHeadline = ({ parts, className = "" }) => {
  const reduce = useReducedMotion();
  const letters = useRef([]);
  const running = useRef(0);
  const label = parts.map((p) => p.text).join("");

  // Lock widths only while scrambling, measured just before, so the finished
  // headline always lays out naturally (whatever font has loaded by then).
  const decode = useCallback(
    (duration = 900) => {
      if (reduce) return;
      const els = letters.current.filter(Boolean);
      if (!els.length) return;
      cancelAnimationFrame(running.current);
      els.forEach((el) => {
        el.style.width = "";
        el.textContent = el.dataset.ch;
      });
      const widths = els.map((el) => el.getBoundingClientRect().width);
      const size = parseFloat(getComputedStyle(els[0]).fontSize) || 80;
      const pools = els.map((el, i) => poolFor(el.dataset.ch, widths[i], size));
      els.forEach((el, i) => (el.style.width = `${widths[i]}px`));
      const start = performance.now();
      const step = (now) => {
        const t = (now - start) / duration;
        let done = true;
        els.forEach((el, i) => {
          // Each letter settles a little after the one before it.
          const settle = (i / els.length) * 0.7 + 0.3;
          if (t >= settle) {
            el.textContent = el.dataset.ch;
          } else {
            done = false;
            const pool = pools[i];
            el.textContent = pool[(Math.random() * pool.length) | 0];
          }
        });
        if (done) {
          els.forEach((el) => (el.style.width = ""));
          running.current = 0;
        } else {
          running.current = requestAnimationFrame(step);
        }
      };
      running.current = requestAnimationFrame(step);
    },
    [reduce]
  );

  useEffect(() => {
    let alive = true;
    // Wait for the headline's own font before the first decode.
    const font = document.fonts?.load
      ? document.fonts.load('900 80px "Poppins"').catch(() => {})
      : Promise.resolve();
    font.then(() => alive && decode(1100));
    return () => {
      alive = false;
      cancelAnimationFrame(running.current);
    };
  }, [decode]);

  const fine =
    typeof window !== "undefined" &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  let n = 0;
  return (
    <h1
      className={className}
      aria-label={label}
      onPointerEnter={fine ? () => !running.current && decode(600) : undefined}
    >
      {parts.map((part, pi) => (
        <span key={pi} className={part.className} aria-hidden="true">
          {part.text.split(/(\s+)/).map((word, wi) =>
            /^\s+$/.test(word) ? (
              word
            ) : (
              <span key={wi} className="inline-block whitespace-nowrap">
                {[...word].map((ch, ci) => {
                  const i = n++;
                  return (
                    <span
                      key={ci}
                      ref={(el) => (letters.current[i] = el)}
                      data-ch={ch}
                      className="inline-block text-center"
                    >
                      {ch}
                    </span>
                  );
                })}
              </span>
            )
          )}
        </span>
      ))}
    </h1>
  );
};

// Wraps a button or link: on hover, a fill grows from the point where the
// cursor came in. The fill itself is CSS (.sweep in index.css).
export const Sweep = ({ children }) => {
  const set = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--sx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--sy", `${e.clientY - r.top}px`);
  };
  return (
    <span className="sweep" onPointerEnter={set} onPointerLeave={set}>
      {children}
    </span>
  );
};
