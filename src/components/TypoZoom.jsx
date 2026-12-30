import { useLayoutEffect, useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

// Typography zoom: a giant word grows with the scroll until one letter fills
// the screen and becomes the background of the next section.
const TypoZoom = () => {
  const ref = useRef(null);
  const wordRef = useRef(null);
  const oRef = useRef(null);
  const reduce = useReducedMotion();

  // Aim the zoom at the left stroke of the "O", so the screen fills with its
  // purple rather than the hole in the middle.
  useLayoutEffect(() => {
    const aim = () => {
      const w = wordRef.current, o = oRef.current;
      if (!w || !o) return;
      const x = o.offsetLeft + o.offsetWidth * 0.1;
      const y = o.offsetTop + o.offsetHeight * 0.55;
      w.style.transformOrigin = `${x}px ${y}px`;
    };
    aim();
    document.fonts?.ready.then(aim);
    window.addEventListener("resize", aim);
    return () => window.removeEventListener("resize", aim);
  }, []);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const scale = useTransform(scrollYProgress, [0, 0.3, 0.55, 0.72, 0.85], [1, 1.6, 4, 14, 60]);
  const fill = useTransform(scrollYProgress, [0.72, 0.9], [0, 1]);

  if (reduce) return null;

  return (
    <div ref={ref} className="typo-zoom" aria-hidden="true">
      <div className="typo-zoom-stage">
        <motion.p ref={wordRef} className="typo-zoom-word" style={{ scale }}>
          PR<span ref={oRef} className="typo-zoom-o">O</span>DUCTS.
        </motion.p>
        {/* The colour of the letter takes over, then hands off to the next section. */}
        <motion.span className="typo-zoom-fill" style={{ opacity: fill }} />
      </div>
    </div>
  );
};

export default TypoZoom;
