import { useRef } from "react";
import {
  motion,
  useReducedMotion,
} from "framer-motion";

import { styles } from "../styles";
import { SectionWrapper } from "../hoc";
import { projects } from "../constants";
import { textVariant } from "../utils/motion";
import { ArrowUpRight, Chip } from "./ui";

const EASE = [0.16, 1, 0.3, 1];

// The screenshot opens with an upward wipe the first time it scrolls in.
// The outer box is what's watched: a fully clipped element never counts as
// "in view", so the clip lives on the inner one.
const wipe = {
  hidden: { clipPath: "inset(100% 0% 0% 0%)" },
  show: { clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 1, ease: EASE } },
};
const settle = {
  hidden: { scale: 1.15 },
  show: { scale: 1, transition: { duration: 1.3, ease: EASE } },
};

const Reveal = ({ src, alt, hoverZoom }) => {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : "hidden"}
      whileInView="show"
      viewport={{ once: true, amount: 0.3 }}
    >
      <motion.div
        variants={wipe}
        className="relative aspect-[16/10] overflow-hidden rounded-xl bg-black-200"
      >
        <motion.img
          variants={settle}
          src={src}
          alt={alt}
          loading="lazy"
          className={`w-full h-full object-cover transition-transform duration-500 ease-out ${
            hoverZoom ? "group-hover:scale-[1.03]" : ""
          }`}
        />
      </motion.div>
    </motion.div>
  );
};

// One card in the stack. It sticks near the top; the cards after it slide
// over and leave a 14px strip of it showing. Pure CSS while scrolling:
// no script touches the cards, so nothing can make a pinned card jump.
const ProjectCard = ({ project, index, total }) => {
  const { name, description, tags, image, project_link, status } = project;

  const Root = project_link ? "a" : "div";
  const linkProps = project_link
    ? { href: project_link, target: "_blank", rel: "noreferrer" }
    : {};

  return (
    // Every card sticks at the same top, so the browser releases them all at
    // the same moment and the stack leaves as one piece. The stepped strips
    // are a transform, which sticky positioning ignores. Nothing here changes
    // size while scrolling, so pinned cards can never jump.
    <li className="project-slot list-none sticky top-24">
      <div className="project-card relative" style={{ transform: `translateY(${index * 14}px)` }}>
        <Root
          {...linkProps}
          className={`group h-full grid gap-6 md:grid-cols-[1.25fr_1fr] md:items-center bg-tertiary rounded-3xl p-4 md:p-6 border border-white/10
            shadow-[0_-24px_50px_-30px_rgba(0,0,0,0.9)] transition-colors duration-300
            ${project_link ? "hover:border-[#915EFF]/50" : ""}`}
        >
          <Reveal src={image} alt={`${name} screenshot`} hoverZoom={!!project_link} />

          <div className="px-1 md:pr-4 flex flex-col">
            <p className="text-secondary text-[13px] tabular-nums">
              {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
            </p>
            <div className="mt-2 flex items-start justify-between gap-3">
              <h3 className="text-white font-bold text-[24px] md:text-[30px] leading-tight">
                {name}
              </h3>
              {project_link ? (
                <span className="mt-1.5 shrink-0 inline-flex items-center gap-1 text-[13px] font-medium text-[#b79bff] group-hover:text-white transition-colors">
                  Live
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              ) : (
                status && (
                  <span className="mt-1.5 shrink-0 text-[13px] text-secondary">
                    {status}
                  </span>
                )
              )}
            </div>
            <p className="mt-3 text-secondary text-[15px] md:text-[16px] leading-[24px]">
              {description}
            </p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {tags.map((tag) => (
                <Chip key={tag}>{tag}</Chip>
              ))}
            </ul>
          </div>
        </Root>
      </div>
    </li>
  );
};

const Works = () => {
  const stackRef = useRef(null);


  return (
    <>
      <motion.div variants={textVariant()}>
        <h2 className={styles.sectionHeadText}>Projects.</h2>
        <p className={styles.sectionIntro}>
          Products I designed, built and shipped, end to end.
        </p>
      </motion.div>

      <ul ref={stackRef} className="mt-12 flex flex-col gap-8 md:gap-16 pb-48">
        {projects.map((project, index) => (
          <ProjectCard
            key={project.name}
            project={project}
            index={index}
            total={projects.length}
          />
        ))}
      </ul>

      <a
        href="https://www.github.steven-san.com#projects"
        target="_blank"
        rel="noreferrer"
        className="link-draw mt-10 inline-flex items-center gap-1.5 text-[15px] font-medium text-[#b79bff] hover:text-white transition-colors"
      >
        More projects on GitHub
        <ArrowUpRight />
      </a>
    </>
  );
};

export default SectionWrapper(Works, "projects");
