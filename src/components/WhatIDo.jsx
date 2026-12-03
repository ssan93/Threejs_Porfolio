import { motion } from "framer-motion";

import { styles } from "../styles";
import { services } from "../constants";
import { SectionWrapper } from "../hoc";
import { fadeIn, textVariant } from "../utils/motion";

const ServiceCard = ({ index, title, text, chips }) => (
  <motion.div
    variants={fadeIn("up", "spring", index * 0.15, 0.6)}
    className="group bg-tertiary rounded-2xl p-7 flex flex-col border border-white/5
      transition-[border-color,transform] duration-300 ease-out
      hover:border-[#915EFF]/40 hover:-translate-y-1"
  >
    <span className="font-mono text-[13px] text-[#915EFF] tracking-wider">
      {String(index + 1).padStart(2, "0")}
    </span>
    <h3 className="mt-3 text-white text-[28px] font-bold leading-tight">
      {title}
    </h3>
    <p className="mt-3 text-secondary text-[15px] leading-[24px] flex-1">
      {text}
    </p>
    <ul className="mt-6 flex flex-wrap gap-2">
      {chips.map((chip) => (
        <li
          key={chip}
          className="text-[13px] text-white-100 bg-tertiary-lighter/60 border border-white/10 rounded-full px-3 py-1"
        >
          {chip}
        </li>
      ))}
    </ul>
  </motion.div>
);

const WhatIDo = () => (
  <>
    <motion.div variants={textVariant()}>
      <p className={styles.sectionSubText}>What I do</p>
      <h2 className={styles.sectionHeadText}>
        Three things,
        <br />
        done properly.
      </h2>
    </motion.div>

    <div className="mt-14 grid gap-6 md:grid-cols-3">
      {services.map((service, index) => (
        <ServiceCard key={service.title} index={index} {...service} />
      ))}
    </div>
  </>
);

export default SectionWrapper(WhatIDo, "do");
