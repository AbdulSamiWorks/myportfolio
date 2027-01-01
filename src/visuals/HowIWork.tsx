import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { HABITS } from "../content/about.ts";
import { ACCENT, GOLD, LEAF, MID, ROSE, SURFACE } from "../shared/paints.ts";

const BLOCKS = ["bg-tint", "bg-two", "bg-three"];

const DRAWINGS = { test: <TestedAnswers />, offline: <OfflinePhone />, private: <LockedRecords /> };

/** Three habits, each with a small drawing and the project that proves it. */
export function HowIWork() {
  return (
    <ul className="grid gap-3 sm:gap-4 md:grid-cols-3">
      {HABITS.map(({ id, title, text, to, link }, index) => (
        <li key={id}>
          <Link to={to} className={`group flex h-full flex-col rounded-3xl p-5 sm:p-6 ${BLOCKS[index]}`}>
            <Picture>{DRAWINGS[id]}</Picture>
            <h3 className="title-md mt-3.5">{title}</h3>
            <p className="mb-3.5 mt-1 leading-relaxed text-soft">{text}</p>
            <span className="mt-auto inline-flex items-center gap-1.5 font-medium transition-colors group-hover:text-accent">
              {link}
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Picture({ children }: { children: ReactNode }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 200 100"
      className="h-[5.4rem] w-full sm:h-28"
      preserveAspectRatio="xMinYMax meet"
      fill="none"
      stroke="rgb(var(--ink))"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

/** Answers with ticks, and one that failed, next to a pair of scales. */
function TestedAnswers() {
  return (
    <g>
      <rect x={10} y={16} width={62} height={76} rx={8} fill={MID} transform="rotate(-7 41 54)" />
      <rect x={16} y={12} width={66} height={80} rx={8} fill={SURFACE} />
      {[30, 52, 74].map((y, row) => (
        <g key={y}>
          <circle cx={32} cy={y} r={7.5} fill={row === 1 ? ROSE : LEAF} />
          <path d={row === 1 ? `M29 ${y - 3}l6 6M35 ${y - 3}l-6 6` : `M28.500 ${y + 0.3}l2.700 2.800 4.800 -5.400`} />
          <path d={`M47 ${y - 3}H${row === 1 ? 66 : 72}M47 ${y + 4}H${row === 2 ? 60 : 68}`} strokeWidth={1.3} opacity={0.55} />
        </g>
      ))}
      <path d="M128 92H156M142 92V24M142 24V18" />
      <circle cx={142} cy={18} r={3.6} fill={GOLD} />
      <path d="M114 34L170 26" strokeWidth={2.2} />
      <path d="M114 34L102 62M114 34L126 62M170 26L158 54M170 26L182 54" strokeWidth={1.2} />
      <path d="M99 62H129Q126 73 114 73T99 62ZM155 54H185Q182 65 170 65T155 54Z" fill={GOLD} />
    </g>
  );
}

/** The cloud is gone, and the answers are still on the phone. */
function OfflinePhone() {
  return (
    <g>
      <rect x={18} y={6} width={54} height={88} rx={10} fill={SURFACE} />
      <path d="M38 13H52" strokeWidth={2} opacity={0.5} />
      {[24, 39, 54, 69].map((y, row) => (
        <rect key={y} x={26} y={y} width={38} height={10} rx={4} fill={row === 1 ? ACCENT : MID} stroke="none" opacity={row === 1 ? 1 : 0.55} />
      ))}
      <circle cx={71} cy={82} r={12} fill={LEAF} />
      <path d="M65.500 82.500l4 4 7.500 -8.500" strokeWidth={2} />
      <path d="M84 50H98M104 50H108" strokeDasharray="2 6" strokeWidth={2} />
      <path
        d="M132 62H172Q184 62 184 50.500Q184 40 173 39.500Q171 25 156 25Q145 25 141 34Q127 33 124 46Q121 62 132 62Z"
        fill={SURFACE}
      />
      <path d="M128 70L176 18" stroke={ROSE} strokeWidth={4} />
    </g>
  );
}

/** A hospital with its records locked. Only a few numbers leave, for the shared model. */
function LockedRecords() {
  return (
    <g>
      <path d="M8 92H112" />
      <path d="M18 92V38H88V92Z" fill={SURFACE} />
      <path d="M13 38V29H93V38Z" fill={MID} />
      <path d="M49 8H57V14H63V22H57V28H49V22H43V14H49Z" fill={ROSE} />
      {[30, 62].map((x) => (
        <rect key={x} x={x - 4} y={48} width={14} height={13} rx={2} fill={MID} />
      ))}
      <path d="M36 92V74H52V92" />
      <path d="M76 74V67Q76 57 85.500 57T95 67V74" strokeWidth={2.4} />
      <rect x={70} y={73} width={31} height={23} rx={5} fill={GOLD} />
      <path d="M85.500 82V87" strokeWidth={2.4} />
      <g fill={ACCENT} stroke="none">
        <circle cx={110} cy={48} r={2.6} />
        <circle cx={121} cy={43} r={3.2} />
        <circle cx={133} cy={40} r={3.8} />
      </g>
      <circle cx={166} cy={44} r={24} fill={SURFACE} />
      <path d="M154 52L166 32L179 50M154 52L170 57L179 50M166 32L170 57" strokeWidth={1.3} />
      {[
        [154, 52],
        [166, 32],
        [179, 50],
        [170, 57],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r={3.8} fill={ACCENT} stroke="none" />
      ))}
    </g>
  );
}
