// Small shared pieces so chips, arrows and buttons look the same everywhere.

export const Chip = ({ children }) => (
  <li className="text-[13px] leading-none text-white-100 bg-tertiary-lighter/60 border border-white/10 rounded-full px-3 py-[7px]">
    {children}
  </li>
);

export const ArrowUpRight = ({ className = "w-4 h-4" }) => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M5 11 11 5M6 5h5v5" />
  </svg>
);

const base =
  "inline-flex items-center gap-2 rounded-xl px-6 py-3 font-semibold text-[15px] transition-[background-color,border-color,transform] duration-200 ease-out active:scale-[0.98]";

export const buttonPrimary = `${base} bg-[#7c4dff] text-white hover:bg-[#6d3ee6]`;
export const buttonSecondary = `${base} border border-white/15 text-white hover:border-white/35 hover:bg-white/5`;
