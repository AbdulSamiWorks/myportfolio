import { useEffect, useId, useRef, useState } from "react";
import {
  CloudRain,
  CloudSnow,
  Flower2,
  Flag,
  Leaf,
  Moon,
  MoonStar,
  Power,
  Snowflake,
  Sparkles,
  Sun,
  TreePine,
  type LucideIcon,
} from "lucide-react";
import { SCENES, type SceneId } from "./scenes.ts";
import { describeWeather } from "./sky.ts";
import { setSeasonOn, tryScene, useSeason } from "./store.ts";

const ICONS: Record<SceneId, LucideIcon> = {
  "new-year": Sparkles,
  christmas: TreePine,
  ramadan: MoonStar,
  "eid-al-fitr": Moon,
  "eid-al-adha": MoonStar,
  "independence-day": Flag,
  snow: CloudSnow,
  rain: CloudRain,
  winter: Snowflake,
  spring: Flower2,
  summer: Sun,
  autumn: Leaf,
};

const ORDER: SceneId[] = [
  "new-year",
  "ramadan",
  "eid-al-fitr",
  "eid-al-adha",
  "independence-day",
  "christmas",
  "winter",
  "spring",
  "summer",
  "autumn",
  "rain",
  "snow",
];

/** Shows what the site is dressed for, and lets the visitor change or stop it. */
export function SeasonButton() {
  const { known, live, trying, on, sky } = useSeason();
  const [open, setOpen] = useState(false);
  const holder = useRef<HTMLDivElement>(null);
  const panel = useId();
  const shown = trying ?? live;
  const Icon = !known ? Sparkles : on ? ICONS[shown.id] : Power;
  const name = `Seasonal look: ${on ? shown.name : "off"}. Change it`;

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!holder.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      holder.current?.querySelector("button")?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={holder} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panel}
        aria-label={!known ? "Seasonal look" : sky?.near ? `${sky.near.temperature}° near you. ${name}` : name}
        onClick={() => setOpen((value) => !value)}
        className="flex h-11 items-center gap-1.5 rounded-xl border border-line px-3 font-medium tabular-nums transition-colors hover:border-ink/40"
      >
        <Icon size={18} className="text-accent" />
        {sky?.near ? (
          <span className="hidden min-[420px]:inline">{sky.near.temperature}°</span>
        ) : (
          known && <span className="hidden sm:inline">{on ? shown.name : "Off"}</span>
        )}
      </button>

      {open && (
        <div
          id={panel}
          className="panel fixed inset-x-3 top-[4.9rem] max-h-[calc(100dvh-6rem)] overflow-y-auto p-5 shadow-[0_24px_60px_-30px_rgb(0_0_0/0.35)] sm:absolute sm:inset-x-auto sm:right-0 sm:top-[calc(100%+0.9rem)] sm:w-[23rem]"
        >
          <p className="title-md">{live.reason}</p>
          <p className="mt-1.5 text-[0.97rem] leading-snug text-soft">
            This site dresses itself for the date, the season and the weather near you.
            {sky?.near &&
              ` Right now it's ${sky.near.temperature}° and ${describeWeather(sky.near)} where you are.`}
          </p>
          <p className="mb-2 mt-4 font-medium">See it on another day</p>
          <div className="flex flex-wrap gap-2">
            {ORDER.map((id) => {
              const SceneIcon = ICONS[id];
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={on && shown.id === id}
                  onClick={() => tryScene(id === live.id ? null : id)}
                  className="chip"
                >
                  <SceneIcon size={16} />
                  {SCENES[id].name}
                </button>
              );
            })}
          </div>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-3">
            {trying && on && (
              <button type="button" className="link" onClick={() => tryScene(null)}>
                Back to today
              </button>
            )}
            <button type="button" className="link" onClick={() => setSeasonOn(!on)}>
              {on ? "Turn off effects and movement" : "Turn them on again"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
