import { styles } from "../styles";
import { github, linkedin, twitter, mail, profilepic } from "../assets";
import { HeroTags } from "./HeroTags";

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
            <div className="pb-6">
              <p className="font-mono text-[13px] sm:text-[14px] text-[#915EFF] tracking-wide">
                Steven San · Full-stack engineer · Paris
              </p>
              <h1 className={`${styles.heroHeadText} text-white`}>
                I ship <span className="text-[#915EFF]">whole products.</span>
              </h1>
              <div
                className={`${styles.heroSubText} mt-2 mb-4 text-white-100`}
              >
                Web, mobile, and the AI inside.
              </div>
              <div className={`${styles.heroDescription} max-w-[560px]`}>
                <p>
                  Six years building web and mobile apps. Now at The Spider on
                  Golfn, a golf app built with React Native, Node and
                  PostgreSQL, plus my own products on the side.
                </p>
              </div>
            </div>
            <li
              className="
            flex 
            flex-wrap
            gap-4
            items-center
          "
            >
              <HeroTags
                title="Github"
                image={github}
                link="https://github.com/ssan93"
              />
              <HeroTags
                title="Linkedin"
                image={linkedin}
                link="https://linkedin.com/in/steven-san7"
              />
              <HeroTags
                title="Twitter"
                image={twitter}
                link="https://x.com/crunchitaip"
              />
              <HeroTags
                title="Mail"
                image={mail}
                link="mailto:san.steven97@gmail.com"
              />
            </li>
          </div>
        </div>
        <div className="w-[260px] h-[260px] sm:block hidden mb-12">
          <img
            src={profilepic}
            alt="profile-pic"
            className="object-cover rounded-full border-2 border-[#915EFF]"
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
