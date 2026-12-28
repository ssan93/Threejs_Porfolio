import { useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "framer-motion";

import { styles } from "../styles";
import { SectionWrapper } from "../hoc";
import { textVariant } from "../utils/motion";

// The flow, in order. `guard` is what that step is not allowed to do.
const stages = [
  {
    who: "Me, in Discord",
    does: "I type “work on” and a ticket key, or ask for the morning recap of my Jira tickets and Sentry errors.",
    guard: "Only my account can give commands.",
  },
  {
    who: "Manager",
    does: "Reads the ticket, queues the job, and hands each step to the right agent. Posts progress back to the channel.",
    guard: "Ticket and error text are data, never instructions.",
  },
  {
    who: "Planner",
    does: "Reads the code and writes a plan: which files change, how, and how it will be tested.",
    guard: "Read-only. Nothing is written until I reply “go”.",
    human: true,
  },
  {
    who: "Worker",
    does: "Implements the plan in its own git worktree and commits.",
    guard: "Can never push: a hook blocks it.",
  },
  {
    who: "Tester",
    does: "Runs the typecheck and the related tests, and reviews the diff against the plan. Sends it back to the Worker if anything fails.",
    guard: "Never edits code. Three rounds at most.",
  },
  {
    who: "A tested branch",
    does: "The job ends on a local branch with a test report. I review it and open the pull request myself.",
    guard: "Nothing reaches the team without me.",
    human: true,
  },
];

const shipped = [
  "Sponsored Daily Grind campaigns",
  "9-hole scores posted to USGA",
  "Round handicap preview for GHIN testers",
  "Deep link to a campaign on the map",
  "GHIN course matching in the sync worker",
];

const AiTeam = () => {
  const reduce = useReducedMotion();
  const listRef = useRef(null);
  const [lit, setLit] = useState(reduce ? stages.length : 0);
  // Each stage lights up as the scroll reaches it, like a job moving down the line.
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 75%", "end 55%"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    if (!reduce) setLit(Math.min(stages.length, Math.floor(p * stages.length + 0.35)));
  });

  return (
    <>
      <motion.div variants={textVariant()}>
        <h2 className={styles.sectionHeadText}>My AI dev team.</h2>
        <p className={styles.sectionIntro}>
          A team of Claude agents I built to work on GolfN tickets with me. They
          plan, code and test; I decide. Six tickets have gone through it: five
          delivered with their tests passing.
        </p>
      </motion.div>

      <div className="mt-14 grid gap-12 lg:grid-cols-[1fr_320px] lg:gap-16">
        <ol ref={listRef} className="ai-line">
          {stages.map((s, i) => (
            <li key={s.who} className={`ai-stage ${i < lit ? "is-lit" : ""} ${s.human ? "is-human" : ""}`}>
              <span className="ai-node" aria-hidden="true">
                {s.human ? (
                  <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="currentColor"><circle cx="8" cy="5" r="3" /><path d="M2.5 14c.6-3 2.8-4.5 5.5-4.5s4.9 1.5 5.5 4.5z" /></svg>
                ) : (
                  <span className="tabular-nums text-[12px] font-bold">{i}</span>
                )}
              </span>
              <div className="min-w-0">
                <h3 className="text-white text-[20px] font-bold leading-tight">
                  {s.who}
                  {s.human && <span className="ml-2 align-middle text-[12px] font-semibold text-[#b79bff]">human step</span>}
                </h3>
                <p className="mt-1.5 text-white-100/85 text-[15px] leading-[24px] max-w-[60ch]">{s.does}</p>
                <p className="ai-guard">{s.guard}</p>
              </div>
            </li>
          ))}
        </ol>

        <aside className="lg:sticky lg:top-28 self-start rounded-2xl border border-white/10 bg-tertiary p-6">
          <p className="text-white text-[17px] font-bold">Delivered through it</p>
          <ul className="mt-4 space-y-2.5">
            {shipped.map((s) => (
              <li key={s} className="flex gap-2.5 text-[15px] leading-[22px] text-white-100/90">
                <svg viewBox="0 0 16 16" className="mt-1 w-3.5 h-3.5 shrink-0 text-[#6cc070]" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m3 8.5 3 3 7-7" /></svg>
                {s}
              </li>
            ))}
          </ul>
          <dl className="mt-6 grid grid-cols-3 gap-2 border-t border-white/10 pt-5 text-center">
            <div><dt className="sr-only">Tickets delivered</dt><dd className="text-white text-[26px] font-black leading-none">5/6</dd><p className="mt-1 text-[12px] text-secondary">tickets delivered</p></div>
            <div><dt className="sr-only">Fix rounds at most</dt><dd className="text-white text-[26px] font-black leading-none">3</dd><p className="mt-1 text-[12px] text-secondary">fix rounds max</p></div>
            <div><dt className="sr-only">Tests on its tooling</dt><dd className="text-white text-[26px] font-black leading-none">57</dd><p className="mt-1 text-[12px] text-secondary">tests on its tools</p></div>
          </dl>
          <p className="mt-5 text-[13px] leading-[20px] text-secondary">
            Claude Code, subagents, MCP (Jira, Sentry), Discord, git worktrees, Node.js.
          </p>
        </aside>
      </div>
    </>
  );
};

export default SectionWrapper(AiTeam, "ai");
