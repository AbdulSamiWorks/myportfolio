/** What everything drawn on a canvas shares: the page's own colours, and a few shapes. */
const NAMES = [
  "page",
  "surface",
  "ink",
  "soft",
  "line",
  "accent",
  "mid",
  "tint",
  "two",
  "three",
  "good",
  "warn",
  "snow",
  "snow-edge",
  "flake",
  "eye-skin",
  "eye-white",
  "eye-iris",
  "eye-pupil",
] as const;

export type Look = Record<(typeof NAMES)[number], string>;

/** The colours on the page right now, as a canvas wants them. */
export function readLook(): Look {
  const styles = getComputedStyle(document.documentElement);
  return Object.fromEntries(
    NAMES.map((name) => [name, `rgb(${styles.getPropertyValue(`--${name}`).trim().split(/\s+/).join(", ")})`]),
  ) as Look;
}

/** The red, green and blue of a colour written like rgb(1, 2, 3) or #010203. */
function partsOf(color: string): number[] {
  if (color.startsWith("#")) return [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16));
  return color.match(/[\d.]+/g)!.slice(0, 3).map(Number);
}

/** A colour between two others, `t` of the way. */
export function blend(from: string, to: string, t: number): string {
  const [a, b] = [partsOf(from), partsOf(to)];
  return `rgb(${a.map((value, index) => Math.round(value + (b[index] - value) * t)).join(", ")})`;
}

/** Runs when the day's colours change. */
export function whenLookChanges(run: () => void): () => void {
  const watcher = new MutationObserver(run);
  watcher.observe(document.documentElement, { attributeFilter: ["data-scene"] });
  return () => watcher.disconnect();
}

export interface Point {
  x: number;
  y: number;
}

export interface Box extends Point {
  width: number;
  height: number;
}

export function centre(box: Box): Point {
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

export function mix(from: Point, to: Point, t: number): Point {
  return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t };
}

/** Starts and stops gently. */
export function smooth(t: number): number {
  const clamped = Math.min(1, Math.max(0, t));
  return clamped * clamped * (3 - 2 * clamped);
}

/** One message on its way. */
export function drawDot(c: CanvasRenderingContext2D, at: Point, color: string, radius = 3.5): void {
  c.beginPath();
  c.arc(at.x, at.y, radius, 0, Math.PI * 2);
  c.fillStyle = color;
  c.fill();
}

/** A box with a thin line around it. */
export function drawBox(c: CanvasRenderingContext2D, box: Box, radius: number, fill: string, stroke: string): void {
  c.beginPath();
  c.roundRect(box.x + 0.5, box.y + 0.5, box.width - 1, box.height - 1, radius);
  c.fillStyle = fill;
  c.fill();
  c.lineWidth = 1;
  c.strokeStyle = stroke;
  c.stroke();
}

export function font(size: number, weight = 500): string {
  return `${weight} ${size}px "Schibsted Grotesk Variable", system-ui, sans-serif`;
}
