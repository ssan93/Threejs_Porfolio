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

// One stop on the line: logo circle on the line, the role beside it.
const Stop = ({ experience, index, last }) => (
  <motion.li
    variants={fadeIn("up", "tween", index * 0.08, 0.4)}
    className={`relative grid grid-cols-[36px_1fr] md:grid-cols-[170px_56px_1fr] gap-x-3.5 md:gap-x-8 ${last ? "" : "pb-12"}`}
  >
    {/* The line, from this circle down to the next one. */}
    {!last && (
      <span
        aria-hidden="true"
        className="absolute left-[17px] md:left-[229px] top-[36px] md:top-[56px] bottom-0 w-[2px] bg-gradient-to-b from-white/70 to-white/25"
      />
    )}
    {/* Desktop: the date sits across the line, like the original timeline. */}
    <p className="hidden md:block pt-[18px] text-right text-secondary text-[15px] font-medium tabular-nums">
      {experience.date}
    </p>
    <div
      className="relative z-[1] grid place-items-center w-9 h-9 md:w-14 md:h-14 rounded-full border-2 md:border-[3px] border-white shadow-[0_0_0_4px_#050816] md:shadow-[0_0_0_6px_#050816]"
      style={{ background: experience.iconBg }}
    >
      <img src={experience.icon} alt="" className="w-[58%] h-[58%] object-contain" />
    </div>

    <div className="min-w-0 md:pt-1">
      <p className="md:hidden text-secondary text-[14px] tabular-nums">{experience.date}</p>
      <h3 className="mt-1 md:mt-[10px] text-white text-[22px] font-bold leading-tight">
        {experience.title}
      </h3>
      <p className="mt-1 text-[#b79bff] text-[15px] font-semibold">
        <Company name={experience.company_name} website={experience.company_website} />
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
  </motion.li>
);

const Experience = () => (
  <>
    <motion.div variants={textVariant()}>
      <h2 className={styles.sectionHeadText}>Experience.</h2>
    </motion.div>

    <ol className="mt-12 max-w-5xl">
      {experiences.map((experience, index) => (
        <Stop
          key={`${experience.company_name}-${experience.date}`}
          experience={experience}
          index={index}
          last={index === experiences.length - 1}
        />
      ))}
    </ol>
  </>
);

export default SectionWrapper(Experience, "work");
