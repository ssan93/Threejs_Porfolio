import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";

import { SectionWrapper } from "../hoc";
import { textVariant } from "../utils/motion";
import { ArrowUpRight } from "./ui";
import logo from "../assets/golfn/logo.png";
import s0 from "../assets/golfn/screen-0.jpg";
import s1 from "../assets/golfn/screen-1.jpg";
import s2 from "../assets/golfn/screen-2.jpg";
import s4 from "../assets/golfn/screen-4.jpg";
import s5 from "../assets/golfn/screen-5.jpg";
import s6 from "../assets/golfn/screen-6.jpg";

const GREEN = "#6cc070";
const APP_STORE = "https://apps.apple.com/us/app/golfn-play-golf-earn-rewards/id6504957371";

const stats = [
  { value: 200000, suffix: "", label: "downloads" },
  { value: 100000, suffix: "+", label: "registered users" },
  { value: 10000, suffix: "+", label: "active users" },
  { value: 4.5, suffix: "★", label: "on the App Store, 682 ratings", decimals: 1 },
];

// What I built, each with the App Store screen that shows that part of the app.
const features = [
  {
    title: "Sponsored Daily Grind campaigns",
    tags: ["Front-end", "Back-end"],
    text: "Partner spots on the map: golfers check in, snap a receipt and earn points.",
    screen: s5,
    pos: "50% 62%",
  },
  {
    title: "Posting scores to USGA",
    tags: ["Front-end", "Back-end"],
    text: "Scores posted to the golfer's official handicap, on any GHIN course.",
    screen: s4,
    pos: "50% 60%",
  },
  {
    title: "Referrals and memberships",
    tags: ["Back-end"],
    text: "Referrers paid on the friend's first real charge, never twice.",
    screen: s6,
    pos: "50% 58%",
  },
  {
    title: "Onboarding and the bag",
    tags: ["Front-end", "Design"],
    text: "A checklist that shows what's missing from a profile and a golf bag.",
    screen: s1,
    pos: "50% 68%",
  },
  {
    title: "Product analytics",
    tags: ["Front-end", "Back-end"],
    text: "Events across the app and the API, to see which features golfers use.",
    screen: s2,
    pos: "50% 66%",
  },
  {
    title: "Korean and Chinese",
    tags: ["Front-end"],
    text: "The app, its offers and its emails in Korean and Chinese.",
    screen: s0,
    pos: "50% 96%",
  },
];

// Counts up once when it scrolls into view.
const Count = ({ value, suffix, decimals = 0 }) => {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? value : 0);
  useEffect(() => {
    if (!seen || reduce) return undefined;
    let raf;
    const start = performance.now();
    const tick = (t) => {
      const k = Math.min(1, (t - start) / 1400);
      const eased = 1 - Math.pow(1 - k, 4);
      setN(value * eased);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [seen, reduce, value]);
  const shown = decimals ? n.toFixed(decimals) : Math.round(n).toLocaleString("en-US");
  return (
    <span ref={ref} className="tabular-nums">
      {shown}
      {suffix}
    </span>
  );
};

const Golfn = () => {
  const glowRef = useRef(null);
  const inSection = useInView(glowRef, { amount: 0.15 });

  return (
    <div ref={glowRef} className="relative">
      {/* The page turns GolfN colours while this section is on screen. */}
      <div
        aria-hidden="true"
        className={`golfn-glow ${inSection ? "is-on" : ""}`}
      />

      <motion.div variants={textVariant()} className="relative">
        <img src={logo} alt="GolfN" className="h-9 sm:h-11 w-auto" width={762} height={192} />
        <h2 className="mt-6 text-white font-black text-[40px] sm:text-[56px] md:text-[72px] leading-[1] tracking-[-0.03em] max-w-[14ch]">
          Play golf. <span style={{ color: GREEN }}>Earn real rewards.</span>
        </h2>
        <p className="mt-5 text-secondary text-[17px] leading-[28px] max-w-[60ch]">
          Full-stack engineer at The Spider, building GolfN since February 2025: the
          React Native app, the Node.js and PostgreSQL API and its background
          workers.
        </p>
        <a
          href={APP_STORE}
          target="_blank"
          rel="noreferrer"
          className="link-draw mt-4 inline-flex items-center gap-1.5 text-[15px] font-medium"
          style={{ color: GREEN }}
        >
          GolfN on the App Store
          <ArrowUpRight />
        </a>
      </motion.div>

      <dl className="relative mt-12 grid grid-cols-2 lg:grid-cols-4 gap-px rounded-2xl overflow-hidden bg-white/10">
        {stats.map((s) => (
          <div key={s.label} className="bg-[#07130d] px-5 py-6 sm:px-7 sm:py-8">
            <dt className="sr-only">{s.label}</dt>
            <dd>
              <p className="text-white font-black text-[30px] sm:text-[44px] leading-none tracking-[-0.02em]">
                <Count value={s.value} suffix={s.suffix} decimals={s.decimals} />
              </p>
              <p className="mt-2 text-[14px]" style={{ color: "#a9c9b0" }}>
                {s.label}
              </p>
            </dd>
          </div>
        ))}
      </dl>

      {/* Six tiles, one screen: the App Store art as the picture, one line each. */}
      <ul className="golfn-grid relative mt-12 md:mt-16">
        {features.map((f) => (
          <li key={f.title} className="golfn-tile">
            <div className="golfn-tile-img">
              <img src={f.screen} alt="" loading="lazy" style={{ objectPosition: f.pos }} />
            </div>
            <div className="golfn-tile-text">
              <ul className="flex flex-wrap gap-1.5">
                {f.tags.map((t) => (
                  <li key={t} className="text-[11px] font-semibold rounded-full px-2 py-0.5" style={{ color: GREEN, background: "rgba(108,192,112,0.12)" }}>
                    {t}
                  </li>
                ))}
              </ul>
              <h3 className="mt-2.5 text-white font-bold text-[18px] sm:text-[19px] leading-tight">{f.title}</h3>
              <p className="mt-1.5 text-[14px] leading-[21px]" style={{ color: "#b9cfbe" }}>{f.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default SectionWrapper(Golfn, "golfn");
