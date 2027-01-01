import { INK } from "./paint.ts";

interface Burst {
  x: number;
  y: number;
  color: string;
  rays: number;
  reach: number;
  age: number;
}

const LIFE = 1.15;
const OPENING_BURSTS = 6;

/** A few at the start, then one now and then, each in the emptiest spot near an edge. */
export class Fireworks {
  private bursts: Burst[] = [];
  private wait = 0.5;
  private fired = 0;

  reset(): void {
    this.bursts = [];
    this.wait = 0.5;
    this.fired = 0;
  }

  paint(
    c: CanvasRenderingContext2D,
    seconds: number,
    width: number,
    height: number,
    colors: string[],
    atTop: boolean,
  ): void {
    this.wait -= seconds;
    if (this.wait <= 0 && atTop) {
      this.fire(width, height, colors);
      this.fired++;
      this.wait = this.fired < OPENING_BURSTS ? 0.5 + Math.random() * 0.5 : 6 + Math.random() * 5;
    }
    this.bursts = this.bursts.filter((burst) => burst.age < LIFE);
    c.lineCap = "round";
    for (const burst of this.bursts) {
      burst.age += seconds;
      const progress = Math.min(1, burst.age / LIFE);
      const outer = burst.reach * (1 - (1 - progress) ** 3);
      const inner = outer * Math.min(1, progress * 1.15) ** 2;
      if (inner >= outer) continue;
      for (const [line, color] of [
        [7, INK],
        [3.5, burst.color],
      ] as const) {
        c.beginPath();
        for (let ray = 0; ray < burst.rays; ray++) {
          const angle = (ray * Math.PI * 2) / burst.rays + burst.x;
          const length = ray % 2 === 0 ? 1 : 0.68;
          c.moveTo(
            burst.x + Math.cos(angle) * inner * length,
            burst.y + Math.sin(angle) * inner * length,
          );
          c.lineTo(
            burst.x + Math.cos(angle) * outer * length,
            burst.y + Math.sin(angle) * outer * length,
          );
        }
        c.lineWidth = line * (1 - progress * 0.55);
        c.strokeStyle = color;
        c.stroke();
      }
    }
  }

  private fire(width: number, height: number, colors: string[]): void {
    const reach = Math.min(78, width * 0.13) * (0.75 + Math.random() * 0.45);
    this.bursts.push({
      ...emptySpot(width, height, reach),
      color: colors[Math.floor(Math.random() * (colors.length - 1))],
      rays: 12,
      reach,
      age: 0,
    });
  }
}

/** Tries a few places near the sides and takes the one that hides the fewest words. */
function emptySpot(width: number, height: number, reach: number): { x: number; y: number } {
  const lines = linesOnScreen(height);
  const margin = Math.max(54, width * 0.09);
  let best = { x: 0, y: 0 };
  let fewest = Infinity;
  for (let attempt = 0; attempt < 16 && fewest > 0; attempt++) {
    const fromSide = 24 + Math.random() * margin;
    const spot = {
      x: Math.random() < 0.5 ? fromSide : width - fromSide,
      y: height * (0.12 + Math.random() * 0.62),
    };
    const hidden = lines.reduce((sum, line) => sum + overlap(line, spot, reach * 0.8), 0);
    if (hidden < fewest) {
      fewest = hidden;
      best = spot;
    }
  }
  return best;
}

function linesOnScreen(height: number): DOMRect[] {
  const range = document.createRange();
  const lines: DOMRect[] = [];
  for (const words of document.querySelectorAll("main :is(h1, h2, h3, p, dt, dd, li, label, img, .btn)")) {
    range.selectNodeContents(words);
    const boxes = words instanceof HTMLImageElement ? [words.getBoundingClientRect()] : range.getClientRects();
    for (const box of boxes) if (box.bottom > 0 && box.top < height) lines.push(box);
  }
  return lines;
}

function overlap(box: DOMRect, spot: { x: number; y: number }, reach: number): number {
  const across = Math.min(box.right, spot.x + reach) - Math.max(box.left, spot.x - reach);
  const down = Math.min(box.bottom, spot.y + reach) - Math.max(box.top, spot.y - reach);
  return Math.max(0, across) * Math.max(0, down);
}
