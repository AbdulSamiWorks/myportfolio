import { savedOn } from "./saved.ts";
import { SCENES, sceneFor, type SceneId } from "./scenes.ts";

/**
 * The pages are finished files, made before anyone opens them, so they can't
 * know what day it is. This small script goes into the top of each page and sets
 * the day's colours before the first thing is drawn. Everything else can wait.
 */
const root = document.documentElement;
const asked = new URLSearchParams(window.location.search).get("scene");
const scene = asked && asked in SCENES ? (asked as SceneId) : sceneFor(new Date(), null);

root.dataset.scene = scene;
if (!savedOn()) root.dataset.still = "";
// Special days have a shelf with drawings above the headline. Keep its place.
else if (SCENES[scene].greeting) root.dataset.shelf = "";
