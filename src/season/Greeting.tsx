import { LETTERING } from "./lettering.ts";
import { shownScene, useSeason } from "./store.ts";

/** A printed sticker on special days. Nothing at all on ordinary ones. */
export function Greeting({ className = "" }: { className?: string }) {
  const greeting = shownScene(useSeason())?.greeting;
  if (!greeting) return null;
  const urdu = greeting.urdu ? LETTERING[greeting.urdu] : null;
  const newYear = greeting.urdu === "newYear";
  return (
    <p
      className={`inline-flex -rotate-2 items-center gap-3 border-4 border-ink bg-sun px-3 py-1 text-ink shadow-block-sm ${className}`}
    >
      <span className="font-display text-[1.05rem] leading-none sm:text-[1.2rem]">
        {greeting.text}
        {newYear && ` ${yearToGreet(new Date())}`}
      </span>
      {urdu && (
        <svg viewBox={urdu.box.join(" ")} role="img" aria-label={urdu.text} className="h-8 sm:h-9">
          <path d={urdu.path} />
        </svg>
      )}
    </p>
  );
}

/** On 31 December the year to greet is the next one. */
function yearToGreet(date: Date): number {
  return date.getFullYear() + (date.getMonth() === 11 ? 1 : 0);
}
