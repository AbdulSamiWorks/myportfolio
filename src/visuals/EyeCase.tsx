import { Link } from "react-router-dom";
import { Lock } from "lucide-react";
import { PAPERS } from "../content/papers.ts";
import { PaperSheet } from "./PaperSheet.tsx";

/** An eye scan that stays put, and the published paper about it. */
export function EyeCase() {
  return (
    <figure className="panel overflow-hidden">
      <div className="relative overflow-hidden p-5 pb-0 sm:p-8 sm:pb-0">
        <div className="relative w-[68%] max-w-[19rem]">
          <Retina />
          <p className="absolute -right-10 top-4 inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-1.5 text-[0.92rem] font-medium leading-tight sm:-right-20">
            <Lock size={15} className="text-accent" />
            The scan stays here
          </p>
        </div>
        <PaperSheet
          paper={PAPERS[0]}
          className="relative -mt-20 ml-auto w-[86%] max-w-[23rem] !rounded-b-none border-b-0 sm:-mt-32"
        />
      </div>
      <figcaption className="relative border-t border-line bg-surface px-5 py-3.5 text-[0.95rem] leading-snug text-soft">
        Only what the model learned leaves the hospital.{" "}
        <Link to="/research" className="link text-ink">
          Try it live
        </Link>
      </figcaption>
    </figure>
  );
}

/** A drawn eye scan: the back of an eye, with its vessels. Not a patient's image. */
function Retina() {
  const vessels = [
    ["M206 132C188 104 150 84 104 86C84 87 66 96 52 108", 5],
    ["M206 132C196 92 176 62 140 44", 4],
    ["M206 132C214 96 232 70 254 56", 3.5],
    ["M206 148C190 182 152 206 104 202C84 200 66 192 54 180", 5],
    ["M206 148C198 190 176 222 138 240", 4],
    ["M206 148C216 184 234 208 254 222", 3.5],
    ["M150 92C132 104 118 110 96 112", 2.2],
    ["M150 194C134 182 118 176 96 176", 2.2],
    ["M176 66C160 72 142 72 122 62", 2],
    ["M174 220C158 214 142 214 122 226", 2],
  ] as const;
  return (
    <svg viewBox="14 6 272 272" className="block w-full" role="img" aria-label="Drawing of an eye scan">
      <circle cx={150} cy={142} r={130} fill="#E3A07C" />
      <circle cx={112} cy={144} r={34} fill="#CC7F5B" />
      <circle cx={112} cy={144} r={13} fill="#A85F41" />
      <g fill="none" stroke="#A8523D" strokeLinecap="round" opacity={0.8}>
        {vessels.map(([d, width]) => (
          <path key={d} d={d} strokeWidth={width} />
        ))}
      </g>
      <circle cx={208} cy={140} r={24} fill="#F6DDB0" />
      <circle cx={208} cy={140} r={10} fill="#FFF4DB" />
    </svg>
  );
}
