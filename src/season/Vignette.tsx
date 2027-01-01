import type { ReactNode } from "react";
import {
  Attar,
  Bangles,
  Candle,
  Chai,
  Clock,
  DomedMosque,
  EidiEnvelope,
  FaisalMosque,
  Gift,
  Goat,
  HangingBell,
  HangingLantern,
  HangingMoon,
  Hay,
  Jasmine,
  Lamp,
  MinarEPakistan,
  PakistanFlag,
  Pine,
  PlateOfDates,
  PrayerCap,
  SheerKhurma,
  Sherbet,
  SnowyYear,
  Sweets,
  Tasbih,
} from "./drawings.tsx";
import { LETTERING } from "./lettering.ts";
import type { SceneId } from "./scenes.ts";
import { Ledge } from "./SeasonLayer.tsx";
import { shownScene, useSeason } from "./store.ts";

const HEIGHT = 74;
/** Things stand on this line. */
const FLOOR = 72;

/** [x, drawing]. Things that hang say so, and start at the top instead. */
type Placed = [x: number, drawing: ReactNode, hangs?: "hangs"];

const SHELVES: Partial<Record<SceneId, () => Placed[]>> = {
  ramadan: () => [
    [18, <HangingMoon />, "hangs"],
    [68, <DomedMosque />],
    [118, <HangingLantern />, "hangs"],
    [155, <PrayerCap />],
    [202, <Tasbih />],
    [262, <PlateOfDates />],
    [300, <Sherbet />],
  ],
  "eid-al-fitr": () => [
    [18, <HangingMoon young drop={12} />, "hangs"],
    [64, <SheerKhurma />],
    [112, <Bangles />],
    [158, <EidiEnvelope />],
    [204, <Sweets />],
    [246, <Attar />],
    [284, <HangingLantern drop={4} />, "hangs"],
  ],
  "eid-al-adha": () => [
    [36, <FaisalMosque />],
    [88, <HangingMoon drop={6} />, "hangs"],
    [134, <Goat />],
    [190, <Hay />],
    [232, <Sweets />],
    [276, <Attar />],
  ],
  "independence-day": () => [
    [10, <PakistanFlag />],
    [88, <MinarEPakistan />],
    [132, <Jasmine />],
    [192, <FaisalMosque />],
    [248, <Lamp />],
    [282, <Lamp />],
  ],
  "new-year": () => [
    [24, <Clock />],
    [108, <SnowyYear year={yearToGreet(new Date())} />],
    [188, <Chai />],
    [232, <Pine />],
    [272, <g transform="scale(0.7)">{<Pine />}</g>],
  ],
  christmas: () => [
    [24, <Pine star />],
    [66, <g transform="scale(0.72)">{<Pine />}</g>],
    [108, <Gift />],
    [150, <HangingBell />, "hangs"],
    [188, <Candle />],
    [228, <Chai />],
  ],
};

/**
 * A short shelf with that day's own things on it: dates and a tasbih in
 * Ramadan, a goat with a garland on Eid al-Adha. Ordinary days have none.
 */
export function Vignette({ className = "" }: { className?: string }) {
  const season = useSeason();
  const scene = shownScene(season);
  const shelf = scene && SHELVES[scene.id];
  // On a special day this keeps the shelf's place, so the words don't jump when it comes.
  if (!season.known) return <div aria-hidden className={`shelf-space ${className}`} />;
  if (!scene?.greeting || !shelf) return null;
  const { text, urdu } = scene.greeting;
  const lettering = urdu ? LETTERING[urdu] : null;

  return (
    <div className={`shelf ${className}`}>
      <div className="relative border-b border-ink/25">
        <svg
          aria-hidden
          viewBox={`0 0 320 ${HEIGHT}`}
          preserveAspectRatio="xMinYMax meet"
          className="block h-[4.6rem] w-full overflow-visible"
          fill="none"
          stroke="rgb(var(--ink))"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {shelf().map(([x, drawing, hangs]) => (
            <g key={x} transform={`translate(${x} ${hangs ? 0 : FLOOR})`}>
              {drawing}
            </g>
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-0">
          <Ledge border={0} />
        </div>
      </div>
      <p className="mt-2 flex h-[1.6rem] items-center gap-3 text-[0.95rem] font-medium leading-none text-soft">
        {text}
        {urdu === "newYear" && ` ${yearToGreet(new Date())}`}
        {lettering && (
          <svg viewBox={lettering.box.join(" ")} role="img" aria-label={lettering.text} className="h-[1.6rem]">
            <path d={lettering.path} fill="currentColor" />
          </svg>
        )}
      </p>
    </div>
  );
}

/** On 31 December the year to greet is the next one. */
function yearToGreet(date: Date): number {
  return date.getFullYear() + (date.getMonth() === 11 ? 1 : 0);
}
