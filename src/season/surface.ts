import { INK, paint, type Piece } from "./paint.ts";

/**
 * A surface things settle on: the bottom of the screen, or the top edge of a
 * card. Snow becomes one smooth drift. Leaves, petals and paper stay as they
 * fell, up to a limit, so the page never fills up.
 */
export type Settle = "snow" | "pieces" | "water" | "nothing";

const COLUMN = 6;

interface Options {
  /** The highest a drift may grow, in pixels. */
  maxHeight: number;
  maxPieces: number;
  /** Cards taper their drift at both ends; the ground doesn't need to. */
  taper: boolean;
}

export class Surface {
  private readonly options: Options;
  private heights = new Float32Array(0);
  private pieces: Piece[] = [];
  private settle: Settle = "nothing";
  private width = 0;
  private water = 0;

  constructor(options: Options) {
    this.options = options;
  }

  /** Clears the surface. `start` is how full it begins, from 0 to 1. */
  reset(settle: Settle, width: number, start: number): void {
    this.settle = settle;
    this.pieces = [];
    this.water = settle === "water" ? 3 : 0;
    this.resize(width);
    if (settle !== "snow") return;
    const { maxHeight } = this.options;
    for (let i = 0; i < this.heights.length; i++) {
      const wave = Math.sin(i * 0.21) * 0.3 + Math.sin(i * 0.083 + 1.3) * 0.45;
      this.heights[i] = Math.max(0, maxHeight * start * (1 + wave * 0.6));
    }
  }

  resize(width: number): void {
    if (Math.abs(width - this.width) < 1 && this.heights.length > 0) return;
    const before = this.heights;
    const columns = Math.max(2, Math.ceil(width / COLUMN) + 1);
    this.heights = new Float32Array(columns);
    for (let i = 0; i < columns && before.length > 0; i++) {
      this.heights[i] = before[Math.floor((i / columns) * before.length)];
    }
    this.width = width;
    this.pieces = this.pieces.filter((piece) => piece.x < width);
  }

  heightAt(x: number): number {
    if (this.settle !== "snow") return this.water;
    const index = Math.round(x / COLUMN);
    return this.heights[Math.min(this.heights.length - 1, Math.max(0, index))] ?? 0;
  }

  /** Something lands at `x`. Returns true when the surface changed. */
  catch(piece: Piece, x: number): boolean {
    if (this.settle === "snow" && (piece.kind === "flake" || piece.kind === "crystal")) {
      this.addSnow(x, piece.size);
      return true;
    }
    if (this.settle === "water") {
      if (this.water < this.options.maxHeight * 0.45) this.water += 0.012;
      return false;
    }
    if (this.settle === "nothing" || this.pieces.length >= this.options.maxPieces) return false;
    const filled = this.pieces.length / this.options.maxPieces;
    const room = this.options.maxHeight * 0.55 * filled;
    this.pieces.push({
      ...piece,
      x,
      y: -(this.heightAt(x) + 3 + Math.random() * room),
      phase: Math.random() * 0.9,
    });
    return true;
  }

  private addSnow(x: number, size: number): void {
    const middle = Math.round(x / COLUMN);
    const { maxHeight } = this.options;
    for (let offset = -3; offset <= 3; offset++) {
      const index = middle + offset;
      if (index < 0 || index >= this.heights.length) continue;
      const share = Math.exp(-(offset * offset) / 3.2);
      const room = 1 - this.heights[index] / maxHeight;
      this.heights[index] += Math.max(0, Math.min(5, size + 1.5) * share * room);
    }
    // Steep sides slide down, which is what makes it look like snow.
    for (let i = Math.max(1, middle - 6); i <= Math.min(this.heights.length - 2, middle + 6); i++) {
      const around = (this.heights[i - 1] + this.heights[i + 1]) / 2;
      this.heights[i] += (around - this.heights[i]) * 0.18;
    }
  }

  /** The pointer brushes through the drift. Returns how much snow was moved. */
  brush(x: number, reach: number): number {
    if (this.settle !== "snow") return 0;
    let moved = 0;
    const middle = x / COLUMN;
    const columns = reach / COLUMN;
    const from = Math.max(0, Math.floor(middle - columns));
    const to = Math.min(this.heights.length - 1, Math.ceil(middle + columns));
    for (let i = from; i <= to; i++) {
      const closeness = 1 - Math.abs(i - middle) / columns;
      if (closeness <= 0) continue;
      const taken = this.heights[i] * 0.16 * closeness;
      this.heights[i] -= taken;
      moved += taken;
    }
    return moved;
  }

  /** Draws with the surface's base line at y = 0, going up from there. */
  paint(c: CanvasRenderingContext2D, time: number): void {
    if (this.settle === "snow") this.paintSnow(c);
    if (this.settle === "water") this.paintWater(c, time);
    for (const piece of this.pieces) paint(c, piece);
  }

  private paintSnow(c: CanvasRenderingContext2D): void {
    const top = (index: number) => {
      let height = this.heights[index];
      if (this.options.taper) {
        const fromEnd = Math.min(index, this.heights.length - 1 - index);
        height *= Math.min(1, fromEnd / 3.5);
      }
      return height;
    };
    const trace = (drop: number) => {
      c.beginPath();
      c.moveTo(0, -Math.max(0, top(0) - drop));
      for (let i = 0; i < this.heights.length - 1; i++) {
        const x = Math.min(this.width, i * COLUMN);
        const next = Math.min(this.width, (i + 1) * COLUMN);
        const here = Math.max(0, top(i) - drop);
        const there = Math.max(0, top(i + 1) - drop);
        c.quadraticCurveTo(x, -here, (x + next) / 2, -(here + there) / 2);
      }
      c.lineTo(this.width, -Math.max(0, top(this.heights.length - 1) - drop));
    };
    const fill = (color: string, drop: number) => {
      trace(drop);
      c.lineTo(this.width, 2);
      c.lineTo(0, 2);
      c.closePath();
      c.fillStyle = color;
      c.fill();
    };
    fill("#FFFFFF", 0);
    fill("#DBEAFE", this.options.taper ? 5 : 9);
    trace(0);
    c.lineWidth = this.options.taper ? 2.5 : 3;
    c.strokeStyle = INK;
    c.lineJoin = "round";
    c.stroke();
  }

  private paintWater(c: CanvasRenderingContext2D, time: number): void {
    if (this.water <= 0) return;
    c.beginPath();
    c.moveTo(0, 0);
    for (let x = 0; x <= this.width; x += 12) {
      c.lineTo(x, -this.water - Math.sin(x * 0.035 + time * 2.1) * 1.6);
    }
    c.lineTo(this.width, 0);
    c.closePath();
    c.fillStyle = "#93C5FD";
    c.fill();
    c.lineWidth = 2.5;
    c.strokeStyle = INK;
    c.stroke();
  }
}
