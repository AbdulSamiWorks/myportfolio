import type { Point } from "../shared/draw.ts";

export type Turns = [x: number, y: number][];

/** A road with soft turns that can say where you are after any part of it. */
export class Track {
  readonly points: Point[] = [];
  private readonly upTo: number[] = [0];

  constructor(corners: Turns, radius = 0.34) {
    const turns = withoutRepeats(corners);
    turns.forEach(([x, y], index) => {
      const before = turns[index - 1];
      const after = turns[index + 1];
      if (!before || !after) {
        this.points.push({ x, y });
        return;
      }
      // A soft turn: from a little before the corner to a little after it.
      const from = towards([x, y], before, radius);
      const to = towards([x, y], after, radius);
      for (let part = 0; part <= 6; part++) {
        const t = part / 6;
        const [a, b, e] = [(1 - t) ** 2, 2 * t * (1 - t), t ** 2];
        this.points.push({ x: a * from.x + b * x + e * to.x, y: a * from.y + b * y + e * to.y });
      }
    });
    for (let index = 1; index < this.points.length; index++) {
      const [a, b] = [this.points[index - 1], this.points[index]];
      this.upTo.push(this.upTo[index - 1] + Math.hypot(b.x - a.x, b.y - a.y));
    }
  }

  /** The point `t` of the way along, from 0 to 1. */
  at(t: number): Point {
    const wanted = Math.min(1, Math.max(0, t)) * this.upTo[this.upTo.length - 1];
    const next = this.upTo.findIndex((length, index) => index > 0 && length >= wanted);
    const [a, b] = [this.points[next - 1], this.points[next]];
    const share = (wanted - this.upTo[next - 1]) / (this.upTo[next] - this.upTo[next - 1] || 1);
    return { x: a.x + (b.x - a.x) * share, y: a.y + (b.y - a.y) * share };
  }
}

/** Two corners in the same place would be a turn without a direction. */
const withoutRepeats = (turns: Turns): Turns =>
  turns.filter(([x, y], index) => index === 0 || Math.hypot(x - turns[index - 1][0], y - turns[index - 1][1]) > 0.01);

function towards([x, y]: [number, number], [otherX, otherY]: [number, number], most: number): Point {
  const length = Math.hypot(otherX - x, otherY - y);
  const share = Math.min(most, length / 2) / length;
  return { x: x + (otherX - x) * share, y: y + (otherY - y) * share };
}
