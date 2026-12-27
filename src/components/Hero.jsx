import { styles } from "../styles";
import { github, linkedin, twitter, profilepic } from "../assets";
import { buttonPrimary, buttonSecondary } from "./ui";
import { Magnetic, ReactiveHeadline } from "./motion";

const socials = [
  { label: "GitHub", icon: github, href: "https://github.com/ssan93" },
  { label: "LinkedIn", icon: linkedin, href: "https://linkedin.com/in/steven-san7" },
  { label: "X (Twitter)", icon: twitter, href: "https://x.com/crunchitaip" },
];

const Hero = () => {
  return (
    <section className={`relative w-full h-screen mx-auto`}>
      <div
        className={`absolute inset-0 bottom-[50px] items-center max-w-7xl mx-auto ${styles.paddingX} flex flex-row justify-between`}
      >
        <div className="flex gap-5 min-w-0">
          <div className="flex flex-col items-center mt-5">
            <div className="w-5 h-5 rounded-full bg-[#915EFF]" />
            <div className="w-1 sm:h-80 h-40 violet-gradient" />
          </div>

          <div className="min-w-0">
            <div className="pb-8">
              <ReactiveHeadline
                className={`${styles.heroHeadText} text-white`}
                parts={[
                  { text: "I ship ", glow: "#cdb9ff" },
                  { text: "whole products.", className: "text-[#915EFF]", glow: "#e4daff" },
                ]}
              />
              <p className={`${styles.heroSubText} mt-4 mb-4 text-white-100 max-w-[620px] text-balance`}>
                Steven San, full-stack engineer in Paris. Web, mobile, and the
                AI inside.
              </p>
              <p className={`${styles.heroDescription} max-w-[560px]`}>
                Six years building web and mobile apps. Now at The Spider on
                Golfn, a golf app built with React Native, Node and PostgreSQL,
                plus my own products on the side.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Magnetic>
                <a href="mailto:san.steven97@gmail.com" className={buttonPrimary}>
                  Email me
                </a>
              </Magnetic>
              <Magnetic>
                <a href="#projects" className={buttonSecondary}>
                  See projects
                </a>
              </Magnetic>
              <ul className="flex items-center gap-1 -ml-2.5 sm:ml-2">
                {socials.map(({ label, icon, href }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={label}
                      className="grid place-items-center w-11 h-11 rounded-xl opacity-70 hover:opacity-100 hover:bg-white/5 transition-[opacity,background-color] duration-200"
                    >
                      <img src={icon} alt="" className="w-6 h-6 object-contain" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <div className="w-[260px] h-[260px] sm:block hidden mb-12">
          <img
            src={profilepic}
            alt="Steven San"
            className="w-full h-full object-cover rounded-full border-2 border-[#915EFF] shadow-[0_24px_60px_-20px_rgba(145,94,255,0.45)]"
          />
        </div>
      </div>

      {/* <ComputersCanvas /> */}

      {/* <div className="absolute xs:bottom-10 bottom-32 w-full flex justify-center items-center">
        <a href="#about">
          <div className="w-[35px] h-[64px] rounded-3xl border-4 border-secondary flex justify-center items-start p-2">
            <motion.div
              animate={{
                y: [0, 24, 0],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                repeatType: "loop",
              }}
              className="w-3 h-3 rounded-full bg-secondary mb-1"
            />
          </div>
        </a>
      </div> */}
    </section>
  );
};

export default Hero;
