import { motion } from "framer-motion";

import { styles } from "../styles";
import { experiences } from "../constants";
import { SectionWrapper } from "../hoc";
import { fadeIn, textVariant } from "../utils/motion";

const Company = ({ name, website }) =>
  website ? (
    <a
      href={website}
      target="_blank"
      rel="noreferrer"
      className="hover:text-white underline-offset-4 hover:underline transition-colors"
    >
      {name}
    </a>
  ) : (
    <span>{name}</span>
  );

const ExperienceRow = ({ experience, index }) => (
  <motion.li
    variants={fadeIn("up", "tween", index * 0.08, 0.4)}
    className="grid gap-x-10 gap-y-3 py-8 border-t border-white/10 md:grid-cols-[220px_1fr]"
  >
    <p className="text-secondary text-[15px] tabular-nums md:pt-1">
      {experience.date}
    </p>

    <div className="flex gap-4">
      <div
        className="shrink-0 grid place-items-center w-12 h-12 rounded-xl border border-white/10"
        style={{ background: experience.iconBg }}
      >
        <img
          src={experience.icon}
          alt=""
          className="w-[62%] h-[62%] object-contain"
        />
      </div>
      <div className="min-w-0">
        <h3 className="text-white text-[20px] font-bold leading-tight">
          {experience.title}
        </h3>
        <p className="mt-1 text-[#b79bff] text-[15px] font-medium">
          <Company
            name={experience.company_name}
            website={experience.company_website}
          />
        </p>
        <ul className="mt-4 space-y-2 max-w-[68ch]">
          {experience.points.map((point) => (
            <li
              key={point}
              className="relative pl-5 text-white-100/85 text-[15px] leading-[24px]
                before:absolute before:left-0 before:top-[10px] before:w-1.5 before:h-1.5 before:rounded-full before:bg-[#915EFF]/70"
            >
              {point}
            </li>
          ))}
        </ul>
      </div>
    </div>
  </motion.li>
);

const Experience = () => (
  <>
    <motion.div variants={textVariant()}>
      <h2 className={styles.sectionHeadText}>Experience.</h2>
    </motion.div>

    <ol className="mt-10 border-b border-white/10">
      {experiences.map((experience, index) => (
        <ExperienceRow
          key={`${experience.company_name}-${experience.date}`}
          experience={experience}
          index={index}
        />
      ))}
    </ol>
  </>
);

export default SectionWrapper(Experience, "work");
