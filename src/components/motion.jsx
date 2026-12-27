import { useEffect, useRef } from "react";
import { motion, useReducedMotion, useSpring } from "framer-motion";

// Only for a real mouse or trackpad, and never with reduced motion.
const useFinePointer = () => {
  const reduce = useReducedMotion();
  const fine =
    typeof window !== "undefined" &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  return fine && !reduce;
};

// A button or link that leans a little towards the cursor.
export const Magnetic = ({ children, strength = 0.28, max = 10 }) => {
  const active = useFinePointer();
  const x = useSpring(0, { stiffness: 260, damping: 18, mass: 0.6 });
  const y = useSpring(0, { stiffness: 260, damping: 18, mass: 0.6 });

  if (!active) return children;

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) * strength;
    const dy = (e.clientY - (r.top + r.height / 2)) * strength;
    x.set(Math.max(-max, Math.min(max, dx)));
    y.set(Math.max(-max, Math.min(max, dy)));
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.span
      className="inline-flex"
      style={{ x, y }}
      onPointerMove={onMove}
      onPointerLeave={reset}
    >
      {children}
    </motion.span>
  );
};

// A headline whose letters rise and brighten near the cursor.
// parts: [{ text, className, glow }] — glow is the colour a letter warms to.
export const ReactiveHeadline = ({ parts, className = "", radius = 150 }) => {
  const active = useFinePointer();
  const letters = useRef([]);
  const label = parts.map((p) => p.text).join("");

  useEffect(() => {
    if (!active) return undefined;
    let mouse = null;
    let frame = 0;
    const level = letters.current.map(() => 0);

    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const onMove = (e) => {
      mouse = { x: e.clientX, y: e.clientY };
      wake();
    };
    const onLeave = () => {
      mouse = null;
      wake();
    };
    const tick = () => {
      let moving = false;
      letters.current.forEach((el, i) => {
        if (!el) return;
        let target = 0;
        if (mouse) {
          const r = el.getBoundingClientRect();
          const d = Math.hypot(mouse.x - (r.left + r.width / 2), mouse.y - (r.top + r.height / 2));
          target = Math.max(0, 1 - d / radius);
        }
        // Ease towards the target so letters settle smoothly.
        level[i] += (target - level[i]) * 0.18;
        if (Math.abs(target - level[i]) > 0.002 || level[i] > 0.002) moving = true;
        const t = level[i];
        el.style.transform = `translateY(${(-t * 14).toFixed(2)}px) scale(${(1 + t * 0.16).toFixed(3)})`;
        el.style.color = t > 0.02 ? `color-mix(in srgb, ${el.dataset.glow} ${Math.round(t * 100)}%, currentColor)` : "";
      });
      // Sleep once every letter has settled and the cursor is away.
      frame = moving ? requestAnimationFrame(tick) : 0;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [active, radius]);

  let n = 0;
  return (
    <h1 className={className} aria-label={label}>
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
                      data-glow={part.glow}
                      className="inline-block will-change-transform origin-bottom"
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
