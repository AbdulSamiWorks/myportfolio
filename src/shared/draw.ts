/** What everything drawn on a canvas shares: the page's own colours, and a few shapes. */
export interface Look {
  page: string;
  surface: string;
  ink: string;
  soft: string;
  line: string;
  accent: string;
  tint: string;
  sand: string;
  warn: string;
  snow: string;
  "snow-edge": string;
  flake: string;
  "eye-skin": string;
  "eye-white": string;
  "eye-iris": string;
  "eye-pupil": string;
}

const NAMES: (keyof Look)[] = [
  "page",
  "surface",
  "ink",
  "soft",
  "line",
  "accent",
  "tint",
  "sand",
  "warn",
  "snow",
  "snow-edge",
  "flake",
  "eye-skin",
  "eye-white",
  "eye-iris",
  "eye-pupil",
];

/** The colours in src/index.css, as a canvas wants them. */
export function readLook(): Look {
  const styles = getComputedStyle(document.documentElement);
  return Object.fromEntries(
    NAMES.map((name) => [name, `rgb(${styles.getPropertyValue(`--${name}`).trim().split(/\s+/).join(", ")})`]),
  ) as unknown as Look;
}

const darkMode = () => window.matchMedia("(prefers-color-scheme: dark)");

export function isDarkMode(): boolean {
  return darkMode().matches;
}

/** Runs when the visitor's device switches between light and dark. */
export function whenLookChanges(run: () => void): () => void {
  const dark = darkMode();
  dark.addEventListener("change", run);
  return () => dark.removeEventListener("change", run);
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
