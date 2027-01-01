import { Link } from "react-router-dom";
import { Lock } from "lucide-react";
import { PAPERS } from "../content/papers.ts";
import { PaperSheet } from "./PaperSheet.tsx";

const INK = "#0A0A0A";

/** An eye scan that stays put, and the published paper about it. */
export function EyeCase() {
  return (
    <figure className="sheet flex h-full flex-col bg-cream">
      <div className="relative flex flex-1 flex-col justify-end overflow-hidden p-4 pb-0 sm:p-6 sm:pb-0">
        <div className="relative w-[72%] max-w-[21rem] border-4 border-ink bg-ink">
          <Retina />
          <p className="absolute -right-4 top-4 inline-flex items-center gap-2 border-4 border-ink bg-sun px-3 py-1.5 text-[0.95rem] font-bold leading-tight sm:-right-16">
            <Lock size={17} strokeWidth={3} />
            The scan stays here
          </p>
        </div>
        <PaperSheet
          paper={PAPERS[0]}
          className="relative -mt-20 ml-auto w-[84%] max-w-[23rem] rotate-2 border-b-0 shadow-block sm:-mt-32"
        />
      </div>
      <figcaption className="relative z-10 border-t-4 border-ink bg-white px-4 py-3 text-[0.95rem] leading-snug">
        Only what the model learned leaves the hospital.{" "}
        <Link to="/research" className="link">
          Try it live
        </Link>
      </figcaption>
    </figure>
  );
}

/** A drawn eye scan: the back of an eye, with its vessels. Not a patient's image. */
function Retina() {
  const vessels = [
    ["M206 132C188 104 150 84 104 86C84 87 66 96 52 108", 8],
    ["M206 132C196 92 176 62 140 44", 6.5],
    ["M206 132C214 96 232 70 254 56", 5],
    ["M206 148C190 182 152 206 104 202C84 200 66 192 54 180", 8],
    ["M206 148C198 190 176 222 138 240", 6.5],
    ["M206 148C216 184 234 208 254 222", 5],
    ["M150 92C132 104 118 110 96 112", 3.5],
    ["M150 194C134 182 118 176 96 176", 3.5],
    ["M176 66C160 72 142 72 122 62", 3],
    ["M174 220C158 214 142 214 122 226", 3],
  ] as const;
  return (
    <svg viewBox="0 0 300 284" className="block w-full" role="img" aria-label="Drawing of an eye scan">
      <circle cx={150} cy={142} r={128} fill="#F4703A" stroke="#FFC9A8" strokeWidth={5} />
      <circle cx={112} cy={144} r={34} fill="#C8481F" />
      <circle cx={112} cy={144} r={13} fill="#8F2D10" />
      <g fill="none" stroke="#9A1B1B" strokeLinecap="round">
        {vessels.map(([d, width]) => (
          <path key={d} d={d} strokeWidth={width} />
        ))}
      </g>
      <circle cx={208} cy={140} r={25} fill="#FDE68A" stroke={INK} strokeWidth={4} />
      <circle cx={208} cy={140} r={10} fill="#FFF7D6" />
      <g fill="none" stroke="#FEFFF0" strokeWidth={5}>
        <path d="M70 116V100H86M138 100H154V116M154 172V188H138M86 188H70V172" />
      </g>
    </svg>
  );
}
