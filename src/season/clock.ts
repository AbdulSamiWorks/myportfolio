import { useSyncExternalStore } from "react";

const EVERY_MS = 20_000;

let now = new Date();

function subscribe(listener: () => void): () => void {
  const tick = () => {
    now = new Date();
    listener();
  };
  tick();
  const timer = window.setInterval(tick, EVERY_MS);
  return () => window.clearInterval(timer);
}

/** Pakistan is five hours ahead of UTC all year. Asking Intl for this takes a slow phone a tenth of a second. */
const AHEAD_MINUTES = 5 * 60;
const DAY_MINUTES = 24 * 60;

function minuteInIslamabad(date: Date): number {
  return (date.getUTCHours() * 60 + date.getUTCMinutes() + AHEAD_MINUTES) % DAY_MINUTES;
}

/** Hours since midnight in Islamabad, for example 14.5 at half past two. */
export function hourInIslamabad(date: Date): number {
  return minuteInIslamabad(date) / 60;
}

/** The time in Islamabad as people write it: "2:30 PM". */
export function clockInIslamabad(date: Date): string {
  const minute = minuteInIslamabad(date);
  const hour = Math.floor(minute / 60);
  return `${hour % 12 || 12}:${String(minute % 60).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`;
}

/** The time, kept fresh. Null in the page as it was built, which can't know it. */
export function useNow(): Date | null {
  return useSyncExternalStore(
    subscribe,
    () => now,
    () => null,
  );
}
