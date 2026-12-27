import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";

import { styles } from "../styles";
import { staggerContainer } from "../utils/motion";

// Sections alternate between the page navy and a lifted navy, so each one's
// curved top edge shows as it rises over the section before it.
const RAISED = new Set(["do", "work", "contact"]);

const StarWrapper = (Component, idName) =>
  function HOC() {
    const ref = useRef(null);
    const reduce = useReducedMotion();
    // 0 when the section's top enters the bottom of the screen,
    // 1 when it reaches a little below the top.
    const { scrollYProgress } = useScroll({
      target: ref,
      offset: ["start end", "start 25%"],
    });
    // The top edge starts as a wide dome and flattens as it arrives.
    const curve = useTransform(scrollYProgress, [0, 1], [140, 0]);
    const lift = useTransform(scrollYProgress, [0, 1], [48, 0]);
    const radius = useTransform(curve, (c) => `50% ${c}px`);

    const raised = RAISED.has(idName);

    return (
      <section ref={ref} className="relative isolate -mt-16">
        {/* The panel: full width, behind the content. */}
        <motion.div
          aria-hidden="true"
          className={`absolute inset-0 -z-10 ${raised ? "bg-[#0d0b24]" : "bg-primary"}`}
          style={
            reduce
              ? undefined
              : {
                  borderTopLeftRadius: radius,
                  borderTopRightRadius: radius,
                  y: lift,
                }
          }
        />
        <motion.div
          variants={staggerContainer()}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
          className={`${styles.padding} pt-24 sm:pt-28 max-w-7xl mx-auto relative z-0`}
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
