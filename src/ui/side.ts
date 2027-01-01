import { useSyncExternalStore } from "react";
import { SIDES, type Side, type SideContent } from "../content/sides.ts";

/**
 * Which front door the visitor is using. A professor who opens the link in a
 * research CV keeps the research CV button and the research home on every page.
 */
interface Visit {
  side: Side;
  /** Came in through the research door, or chose it. Following a menu link doesn't count. */
  forResearch: boolean;
}

const KEY = "visit";

function load(): Visit {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as Visit | null;
    if (saved && saved.side in SIDES) return saved;
  } catch {
    // Private windows can refuse storage. Then every new page load starts fresh.
  }
  return { side: "software", forResearch: false };
}

function save(next: Visit): void {
  visit = next;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // See above.
  }
  for (const listener of listeners) listener();
}

const listeners = new Set<() => void>();

let visit: Visit = load();
if (isHome("research", window.location.pathname)) save({ side: "research", forResearch: true });

function isHome(side: Side, path: string): boolean {
  return (path.replace(/\/+$/, "") || "/") === SIDES[side].home;
}

/** Call this on every page. Only the two front doors change the side. */
export function arriveAt(path: string): void {
  if (isHome("software", path) && visit.side !== "software") save({ ...visit, side: "software" });
  if (isHome("research", path) && visit.forResearch && visit.side !== "research") {
    save({ ...visit, side: "research" });
  }
}

/** The visitor pressed "See my research side". */
export function chooseResearch(): void {
  save({ side: "research", forResearch: true });
}

export function useSide(): SideContent & { side: Side } {
  const { side } = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => visit,
  );
  return { side, ...SIDES[side] };
}
