import { useSyncExternalStore } from "react";
import { saveOn, savedOn } from "./saved.ts";
import { SCENES, sceneFor, type Scene, type SceneId } from "./scenes.ts";
import { loadSky, type Sky } from "./sky.ts";

/** Which scene is on, what the weather is, and whether the visitor wants any of it. */
export interface Season {
  /** False only in the page as it was built: it can't know the visitor's day. */
  known: boolean;
  /** What today calls for. */
  live: Scene;
  /** A scene the visitor is trying on, or null. */
  trying: Scene | null;
  on: boolean;
  sky: Sky | null;
}

const inBrowser = typeof window !== "undefined";

/** `?scene=eid-al-fitr` opens the site dressed for Eid, to show someone. */
function sceneFromAddress(): Scene | null {
  if (!inBrowser) return null;
  const id = new URLSearchParams(window.location.search).get("scene");
  return id && id in SCENES ? SCENES[id as SceneId] : null;
}

const NOT_KNOWN: Season = { known: false, live: SCENES.winter, trying: null, on: false, sky: null };

let season: Season = {
  known: true,
  live: SCENES[sceneFor(new Date(), null)],
  trying: sceneFromAddress(),
  on: savedOn(),
  sky: null,
};

/**
 * The day's colours hang on one attribute (see colours.css). They stay when the
 * effects are off: they are how the site looks today, not something moving.
 * On Android the browser's own bar takes the colour of the sky too.
 */
function dress(): void {
  const root = document.documentElement;
  root.dataset.scene = (season.trying ?? season.live).id;
  root.toggleAttribute("data-still", !season.on);
  const sky = getComputedStyle(root).getPropertyValue("--sky").trim().split(/\s+/).join(", ");
  document.head.querySelector('meta[name="theme-color"]')?.setAttribute("content", `rgb(${sky})`);
}

// first-paint.ts has already set the colours. This also colours the browser's bar.
if (inBrowser) dress();

const listeners = new Set<() => void>();

function update(change: Partial<Season>): void {
  const before = season.trying ?? season.live;
  season = { ...season, ...change };
  const apply = () => {
    dress();
    for (const listener of listeners) listener();
  };
  if ((season.trying ?? season.live) === before) apply();
  else fade(apply);
}

/** One set of colours melts into the next, where the browser can do that. */
function fade(change: () => void): void {
  if (wantsStill() || document.hidden || !("startViewTransition" in document)) change();
  else document.startViewTransition(change);
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useSeason(): Season {
  return useSyncExternalStore(
    subscribe,
    () => season,
    () => NOT_KNOWN,
  );
}

/** Nothing should move: the visitor's device asks for that, or they turned it off here. */
export function wantsStill(): boolean {
  return !season.on || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** The scene on screen right now, or null when effects are off. */
export function shownScene({ on, trying, live }: Season): Scene | null {
  return on ? (trying ?? live) : null;
}

export function tryScene(id: SceneId | null): void {
  const scene = id ? SCENES[id] : null;
  update({ trying: scene, ...(scene ? { on: true } : {}) });
}

export function setSeasonOn(on: boolean): void {
  saveOn(on);
  update({ on });
}

let started = false;

/** Asks for the weather once. The calendar alone decides until it arrives. */
export async function startSeason(): Promise<void> {
  if (started) return;
  started = true;
  const sky = await loadSky();
  if (sky) update({ sky, live: SCENES[sceneFor(new Date(), sky)] });
}
