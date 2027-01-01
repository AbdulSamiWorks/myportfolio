import { useSyncExternalStore } from "react";
import { useLocation } from "react-router-dom";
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
const SOFTWARE: Visit = { side: "software", forResearch: false };
const RESEARCH: Visit = { side: "research", forResearch: true };

function load(): Visit {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as Visit | null;
    if (saved && saved.side in SIDES) return saved;
  } catch {
    // Private windows can refuse storage. Then every new page load starts fresh.
  }
  return SOFTWARE;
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
if (typeof window !== "undefined" && isHome("research", window.location.pathname)) save(RESEARCH);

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
  save(RESEARCH);
}

export function useSide(): SideContent & { side: Side } {
  const { pathname } = useLocation();
  const { side } = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => visit,
    // The page as it was built, before anyone opened it.
    () => (isHome("research", pathname) ? RESEARCH : SOFTWARE),
  );
  return { side, ...SIDES[side] };
}
