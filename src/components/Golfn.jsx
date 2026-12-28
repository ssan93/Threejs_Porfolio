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
    text: "Brands sponsor partner spots on the Daily Grind map. Golfers check in, snap a receipt and earn points: receipt checks, a 21+ gate, payouts and limits set per campaign.",
    screen: s5,
  },
  {
    title: "Posting scores to USGA",
    tags: ["Front-end", "Back-end"],
    text: "Golfers post scores to their official handicap, even for rounds not played in GolfN, on any GHIN course. Handicaps follow the USGA's own review, down to the nine-hole ratings.",
    screen: s4,
  },
  {
    title: "Referrals and memberships",
    tags: ["Back-end"],
    text: "The referrer is paid on the friend's first real charge, free month included, under a lock so a purchase fired twice can never pay twice. Regional bonus offers on top.",
    screen: s6,
  },
  {
    title: "Onboarding and the bag",
    tags: ["Front-end", "Design"],
    text: "New onboarding slides, and a checklist that shows exactly what is missing from a profile and a golf bag, with points for finishing it.",
    screen: s1,
  },
  {
    title: "Product analytics",
    tags: ["Front-end", "Back-end"],
    text: "Events across the app and the API, so the team can see which features golfers use and where they drop off.",
    screen: s2,
  },
  {
    title: "Korean and Chinese",
    tags: ["Front-end"],
    text: "The app, its offers and its emails translated, with the copy kept in one place so new features ship in every language.",
    screen: s0,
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

const Phone = ({ children }) => (
  <div className="golfn-phone">
    <div className="golfn-phone-screen">{children}</div>
  </div>
);

const Golfn = () => {
  const glowRef = useRef(null);
  const inSection = useInView(glowRef, { amount: 0.15 });
  const [active, setActive] = useState(0);
  const cards = useRef([]);

  // The phone shows the screen of the card in the middle of the viewport.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number(e.target.dataset.i));
        });
      },
      { rootMargin: "-45% 0px -45% 0px" }
    );
    cards.current.forEach((c) => c && io.observe(c));
    return () => io.disconnect();
  }, []);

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

      <div className="relative mt-16 md:mt-24 grid gap-10 md:grid-cols-[1fr_minmax(260px,340px)] md:gap-16">
        <ol className="flex flex-col gap-6 md:gap-[38vh] md:py-[18vh]">
          {features.map((f, i) => (
            <li
              key={f.title}
              ref={(el) => (cards.current[i] = el)}
              data-i={i}
              className={`golfn-card ${active === i ? "is-active" : ""}`}
            >
              <div className="md:hidden mb-5 mx-auto w-[60%] max-w-[220px]">
                <Phone>
                  <img src={f.screen} alt="" loading="lazy" />
                </Phone>
              </div>
              <ul className="flex flex-wrap gap-1.5">
                {f.tags.map((t) => (
                  <li key={t} className="text-[12px] font-semibold rounded-full px-2.5 py-1" style={{ color: GREEN, background: "rgba(108,192,112,0.12)" }}>
                    {t}
                  </li>
                ))}
              </ul>
              <h3 className="mt-3 text-white font-bold text-[24px] sm:text-[28px] leading-tight">
                {f.title}
              </h3>
              <p className="mt-3 text-[16px] leading-[26px]" style={{ color: "#c3d6c7" }}>
                {f.text}
              </p>
            </li>
          ))}
        </ol>

        {/* Desktop: one phone that stays put and changes screen with the cards. */}
        <div className="hidden md:block">
          <div className="sticky top-[14vh]">
            <Phone>
              {features.map((f, i) => (
                <img
                  key={f.title}
                  src={f.screen}
                  alt={i === active ? `GolfN app: ${f.title}` : ""}
                  className={`golfn-screen ${i === active ? "is-on" : ""}`}
                />
              ))}
            </Phone>
            <p className="mt-4 text-center text-[13px]" style={{ color: "#8fae96" }}>
              {String(active + 1).padStart(2, "0")} / {String(features.length).padStart(2, "0")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SectionWrapper(Golfn, "golfn");
