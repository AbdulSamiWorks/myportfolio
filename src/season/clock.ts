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

/** The time, kept fresh. Null in the page as it was built, which can't know it. */
export function useNow(): Date | null {
  return useSyncExternalStore(
    subscribe,
    () => now,
    () => null,
  );
}
