import { useSyncExternalStore } from "react";
import { SCENES, sceneFor, type Scene, type SceneId } from "./scenes.ts";
import { loadSky, type Sky } from "./sky.ts";

/** Which scene is on, what the weather is, and whether the visitor wants any of it. */
export interface Season {
  /** What today calls for. */
  live: Scene;
  /** A scene the visitor is trying on, or null. */
  trying: Scene | null;
  on: boolean;
  sky: Sky | null;
}

const OFF_KEY = "season-off";

function savedOn(): boolean {
  try {
    return localStorage.getItem(OFF_KEY) !== "1";
  } catch {
    return true;
  }
}

/** `?scene=eid-al-fitr` opens the site dressed for Eid, to show someone. */
function sceneFromAddress(): Scene | null {
  const id = new URLSearchParams(window.location.search).get("scene");
  return id && id in SCENES ? SCENES[id as SceneId] : null;
}

let season: Season = {
  live: SCENES[sceneFor(new Date(), null)],
  trying: sceneFromAddress(),
  on: savedOn(),
  sky: null,
};

const listeners = new Set<() => void>();

function update(change: Partial<Season>): void {
  season = { ...season, ...change };
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useSeason(): Season {
  return useSyncExternalStore(subscribe, () => season);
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
  try {
    if (on) localStorage.removeItem(OFF_KEY);
    else localStorage.setItem(OFF_KEY, "1");
  } catch {
    // Private windows can refuse storage. The switch still works for this visit.
  }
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
