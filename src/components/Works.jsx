import { motion } from "framer-motion";

import { styles } from "../styles";
import { SectionWrapper } from "../hoc";
import { projects } from "../constants";
import { fadeIn, textVariant } from "../utils/motion";
import { ArrowUpRight, Chip } from "./ui";

const ProjectCard = ({
  index,
  name,
  description,
  tags,
  image,
  project_link,
  status,
}) => {
  const Root = project_link ? "a" : "div";
  const linkProps = project_link
    ? { href: project_link, target: "_blank", rel: "noreferrer" }
    : {};

  return (
    <motion.li
      variants={fadeIn("up", "spring", index * 0.1, 0.5)}
      className="list-none"
    >
      <Root
        {...linkProps}
        className={`group h-full flex flex-col bg-tertiary rounded-2xl p-4 border border-white/5
          transition-[border-color,transform] duration-300 ease-out
          ${project_link ? "hover:border-[#915EFF]/50 hover:-translate-y-1" : ""}`}
      >
        <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-black-200">
          <img
            src={image}
            alt={`${name} screenshot`}
            loading="lazy"
            className={`w-full h-full object-cover transition-transform duration-500 ease-out
              ${project_link ? "group-hover:scale-[1.03]" : ""}`}
          />
        </div>

        <div className="mt-5 px-1 flex-1 flex flex-col">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-white font-bold text-[22px] leading-tight">
              {name}
            </h3>
            {project_link ? (
              <span className="mt-1 shrink-0 inline-flex items-center gap-1 text-[13px] font-medium text-[#b79bff] group-hover:text-white transition-colors">
                Live
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            ) : (
              status && (
                <span className="mt-1 shrink-0 text-[13px] text-secondary">
                  {status}
                </span>
              )
            )}
          </div>
          <p className="mt-2 text-secondary text-[15px] leading-[23px] flex-1">
            {description}
          </p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {tags.map((tag) => (
              <Chip key={tag}>{tag}</Chip>
            ))}
          </ul>
        </div>
      </Root>
    </motion.li>
  );
};

const Works = () => (
  <>
    <motion.div variants={textVariant()}>
      <h2 className={styles.sectionHeadText}>Projects.</h2>
      <p className={styles.sectionIntro}>
        Products I designed, built and shipped, end to end.
      </p>
    </motion.div>

    <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((project, index) => (
        <ProjectCard key={project.name} index={index} {...project} />
      ))}
    </ul>

    <a
      href="https://www.github.steven-san.com#projects"
      target="_blank"
      rel="noreferrer"
      className="mt-8 inline-flex items-center gap-1.5 text-[15px] font-medium text-[#b79bff] hover:text-white transition-colors underline-offset-4 hover:underline"
    >
      More projects on GitHub
      <ArrowUpRight />
    </a>
  </>
);

export default SectionWrapper(Works, "projects");
