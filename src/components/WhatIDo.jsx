import { motion } from "framer-motion";

import { styles } from "../styles";
import { services } from "../constants";
import { SectionWrapper } from "../hoc";
import { fadeIn, textVariant } from "../utils/motion";
import { Chip } from "./ui";

const ServiceCard = ({ index, title, text, chips }) => (
  <motion.div
    variants={fadeIn("up", "spring", index * 0.15, 0.6)}
    className="bg-tertiary rounded-2xl p-7 flex flex-col border border-white/5"
  >
    <h3 className="text-white text-[26px] font-bold leading-tight">
      {title}
    </h3>
    <p className="mt-3 text-secondary text-[15px] leading-[24px] flex-1">
      {text}
    </p>
    <ul className="mt-6 flex flex-wrap gap-2">
      {chips.map((chip) => (
        <Chip key={chip}>{chip}</Chip>
      ))}
    </ul>
  </motion.div>
);

const WhatIDo = () => (
  <>
    <motion.div variants={textVariant()}>
      <h2 className={styles.sectionHeadText}>What I do.</h2>
      <p className={styles.sectionIntro}>
        Whole products, one person: the interface, the API, the data and the
        deploy.
      </p>
    </motion.div>

    <div className="mt-12 grid gap-5 md:grid-cols-3">
      {services.map((service, index) => (
        <ServiceCard key={service.title} index={index} {...service} />
      ))}
    </div>
  </>
);

export default SectionWrapper(WhatIDo, "do");
