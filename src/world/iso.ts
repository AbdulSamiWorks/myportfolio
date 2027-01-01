import type { Point } from "../shared/draw.ts";

/**
 * A small kit for drawing blocks with soft corners, seen from above at an angle.
 * In the plan, x runs to the lower right of the screen, y to the lower left and
 * z goes up. Everything is measured in units and scaled once, by the view.
 */

/** One unit forward is this much lower on the screen, in units. */
const TILT = 0.58;
/** One unit up, in units. */
const UP = 1.15;

const QUARTER = Math.PI / 4;

export class View {
  constructor(
    /** How many pixels one unit is. */
    readonly unit: number,
    private readonly left: number,
    private readonly top: number,
  ) {}

  at(x: number, y: number, z = 0): Point {
    return {
      x: this.left + (x - y) * this.unit,
      y: this.top + ((x + y) * TILT - z * UP) * this.unit,
    };
  }
}

/** A block standing on the floor. x and y are its middle, r rounds its corners. */
export interface Block {
  x: number;
  y: number;
  w: number;
  d: number;
  r: number;
}

/** A circle in the plan becomes a flat ellipse. Each corner is a quarter of one. */
function corners(view: View, { x, y, w, d, r }: Block, z: number) {
  const wide = r * Math.SQRT2 * view.unit;
  const at = (sideX: number, sideY: number) => view.at(x + sideX * (w / 2 - r), y + sideY * (d / 2 - r), z);
  return { wide, flat: wide * TILT, front: at(1, 1), left: at(-1, 1), back: at(-1, -1), right: at(1, -1) };
}

/** The top of a block, or any flat shape with soft corners. */
export function tracePlane(c: CanvasRenderingContext2D, view: View, block: Block, z: number): void {
  const { wide, flat, front, left, back, right } = corners(view, block, z);
  c.beginPath();
  c.ellipse(front.x, front.y, wide, flat, 0, QUARTER, 3 * QUARTER);
  c.ellipse(left.x, left.y, wide, flat, 0, 3 * QUARTER, 5 * QUARTER);
  c.ellipse(back.x, back.y, wide, flat, 0, 5 * QUARTER, 7 * QUARTER);
  c.ellipse(right.x, right.y, wide, flat, 0, 7 * QUARTER, 9 * QUARTER);
  c.closePath();
}

/** Points along the two front edges of a plane, from its leftmost point to its rightmost. */
export function frontEdge(view: View, block: Block, z: number, parts = 36): Point[] {
  const { wide, flat, front, left, right } = corners(view, block, z);
  return Array.from({ length: parts + 1 }, (_, part) => {
    const t = part / parts;
    const angle = Math.PI * (1 - t);
    // The turns take an eighth, a quarter and an eighth of the way. Between them it is straight.
    const middle = angle > 3 * QUARTER ? left : angle < QUARTER ? right : front;
    return { x: middle.x + wide * Math.cos(angle), y: middle.y + flat * Math.sin(angle) };
  });
}

/** The same outline for an SVG, so the page can show it before any code runs. */
export function planePath(view: View, block: Block, z: number): string {
  const { wide, flat, front, left, back, right } = corners(view, block, z);
  const on = (at: Point, angle: number) =>
    `${(at.x + wide * Math.cos(angle)).toFixed(1)} ${(at.y + flat * Math.sin(angle)).toFixed(1)}`;
  const arc = `A${wide.toFixed(1)} ${flat.toFixed(1)} 0 0 1 `;
  return [
    `M${on(front, QUARTER)}${arc}${on(front, 3 * QUARTER)}`,
    `L${on(left, 3 * QUARTER)}${arc}${on(left, 5 * QUARTER)}`,
    `L${on(back, 5 * QUARTER)}${arc}${on(back, 7 * QUARTER)}`,
    `L${on(right, 7 * QUARTER)}${arc}${on(right, 9 * QUARTER)}Z`,
  ].join("");
}

export interface Paint {
  top: string;
  left: string;
  right: string;
}

/** A solid block from height `from` up to height `to`. The light comes from the left. */
export function drawBlock(
  c: CanvasRenderingContext2D,
  view: View,
  block: Block,
  from: number,
  to: number,
  paint: Paint,
): void {
  const low = corners(view, block, from);
  const high = corners(view, block, to);
  const { wide, flat } = low;
  const leftmost = low.left.x - wide;
  const rightmost = low.right.x + wide;
  const turn = (x: number) => Math.min(1, Math.max(0, (x - leftmost) / (rightmost - leftmost)));

  const light = c.createLinearGradient(leftmost, 0, rightmost, 0);
  light.addColorStop(turn(low.front.x - wide * 0.72), paint.left);
  light.addColorStop(turn(low.front.x + wide * 0.72), paint.right);

  c.beginPath();
  c.moveTo(leftmost, high.left.y);
  c.ellipse(low.left.x, low.left.y, wide, flat, 0, Math.PI, 3 * QUARTER, true);
  c.ellipse(low.front.x, low.front.y, wide, flat, 0, 3 * QUARTER, QUARTER, true);
  c.ellipse(low.right.x, low.right.y, wide, flat, 0, QUARTER, 0, true);
  c.ellipse(high.right.x, high.right.y, wide, flat, 0, 0, QUARTER);
  c.ellipse(high.front.x, high.front.y, wide, flat, 0, QUARTER, 3 * QUARTER);
  c.ellipse(high.left.x, high.left.y, wide, flat, 0, 3 * QUARTER, Math.PI);
  c.closePath();
  c.fillStyle = light;
  c.fill();

  tracePlane(c, view, block, to);
  c.fillStyle = paint.top;
  c.fill();
}

/** The box on the screen that a block covers, for a button on top of it. */
export function coverOf(view: View, { x, y, w, d }: Block, height: number) {
  const left = view.at(x - w / 2, y + d / 2).x;
  const right = view.at(x + w / 2, y - d / 2).x;
  const top = view.at(x - w / 2, y - d / 2, height).y;
  const bottom = view.at(x + w / 2, y + d / 2).y;
  return { x: left, y: top, width: right - left, height: bottom - top };
}
