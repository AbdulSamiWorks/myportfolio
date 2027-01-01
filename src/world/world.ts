import { SCENES, type SceneId } from "../season/scenes.ts";
import { font, readLook, whenLookChanges, type Look } from "../shared/draw.ts";
import { drawDayThing, drawFireworks } from "./dayThings.ts";
import { drawBlock, frontEdge, tracePlane, View, type Block } from "./iso.ts";
import { paintsFrom, type Paints } from "./paints.ts";
import type { Track } from "./track.ts";
import { drawTree, treesFor, type Spot } from "./trees.ts";

/** How big a world is, in its own units. */
export interface Shape {
  /** The plates everything stands on. */
  plates: Block[];
  wide: number;
  high: number;
  /** From the left and the top of the picture to where x, y and z are 0. */
  left: number;
  top: number;
  /** Free places for the trees of the season. */
  trees: Spot[];
  /** Where the day's own things stand: a lantern in Ramadan, a snowman in winter. */
  own: Spot[];
}

export interface Size {
  width: number;
  height: number;
  /** Small sizes for lines, dots and words. */
  narrow: boolean;
  view: View;
}

/** Below this width a world uses its small sizes. */
const NARROW = 480;

export function sizeFor({ wide, high, left, top }: Shape, width: number): Size {
  const unit = width / wide;
  return {
    width,
    height: Math.round(high * unit),
    narrow: width < NARROW,
    view: new View(unit, left * unit, top * unit),
  };
}

/** Something to draw, and how far to the front it stands. */
export type Thing = [depth: number, draw: () => void];
/** [words, x, y, z, the order it comes up in]. */
export type Name = [words: string, x: number, y: number, z: number, order: number];

export const PLATE_THICK = 0.3;
/** A world builds itself up when it first comes into view. */
export const RISE = 620;
const RISE_GAP = 70;
const LONG_BUILT = 10_000;

/**
 * What the small drawn worlds have in common: the canvas, the day's colours, the
 * plates with their trees, and when to draw. Each world adds what stands on it.
 */
export abstract class World {
  protected readonly c: CanvasRenderingContext2D;
  protected size: Size;
  protected look: Look = readLook();
  protected paints: Paints = paintsFrom(this.look);
  protected snowy = false;
  /** How long it has been on, in milliseconds. */
  protected age = 0;
  /** Everything that never moves is drawn once. */
  private readonly floor = document.createElement("canvas");
  private scene: SceneId = "winter";
  private trees: ReturnType<typeof treesFor> = [];
  private ratio = 1;
  private frame = 0;
  private timer = 0;
  private last = 0;
  private skipped = false;
  private cost = 0;
  private playing = false;
  private readonly forgetLook: () => void;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly shape: Shape,
    /** For people who want less motion: it changes twice a second and nothing travels. */
    protected still: boolean,
  ) {
    this.c = canvas.getContext("2d")!;
    this.size = sizeFor(shape, 600);
    if (still) this.age = Infinity;
    this.dress();
    this.forgetLook = whenLookChanges(() => {
      this.dress();
      this.resize(this.size.width);
    });
    void document.fonts?.ready.then(() => this.resize(this.size.width));
  }

  /** Moves everything on by this much time. */
  protected abstract step(passed: number): void;
  protected abstract things(c: CanvasRenderingContext2D, view: View): Thing[];
  protected abstract readonly names: Name[];
  /** Roads and shadows. */
  protected drawGround?(c: CanvasRenderingContext2D, view: View): void;
  /** Smoke and lines that float above everything. */
  protected drawAbove?(c: CanvasRenderingContext2D, view: View): void;

  destroy(): void {
    this.pause();
    this.forgetLook();
  }

  private dress(): void {
    this.look = readLook();
    this.paints = paintsFrom(this.look);
    this.scene = (document.documentElement.dataset.scene ?? "winter") as SceneId;
    this.trees = treesFor(this.scene, this.shape.trees);
    this.snowy = SCENES[this.scene]?.air === "snow";
  }

  resize(width: number): void {
    this.ratio = Math.min(2, window.devicePixelRatio || 1);
    this.size = sizeFor(this.shape, width);
    for (const surface of [this.canvas, this.floor]) {
      surface.width = Math.round(this.size.width * this.ratio);
      surface.height = Math.round(this.size.height * this.ratio);
    }
    this.drawFloor();
    this.draw();
  }

  /** Someone stopped everything that moves, or let it move again. */
  keepStill(still: boolean): void {
    if (still === this.still) return;
    const { playing } = this;
    this.pause();
    this.still = still;
    this.age = still ? Infinity : LONG_BUILT;
    this.draw();
    if (playing) this.play();
  }

  play(): void {
    this.playing = true;
    if (this.frame !== 0 || this.timer !== 0) return;
    if (this.still) {
      this.timer = window.setInterval(() => {
        for (let part = 0; part < 12; part++) this.step(500 / 12);
        this.draw();
      }, 500);
      return;
    }
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  pause(): void {
    this.playing = false;
    cancelAnimationFrame(this.frame);
    window.clearInterval(this.timer);
    this.frame = 0;
    this.timer = 0;
  }

  private tick = (now: number): void => {
    this.frame = requestAnimationFrame(this.tick);
    // A slow phone draws every second frame and stays smooth enough to read.
    this.skipped = this.cost > 11 && !this.skipped;
    if (this.skipped) return;
    const passed = Math.min(60, now - this.last);
    this.last = now;
    this.age += passed;
    this.step(passed);
    const started = performance.now();
    this.draw();
    this.cost += (performance.now() - started - this.cost) * 0.05;
  };

  /** How far something has risen, when it is number `order` to come up. */
  protected risen(order: number): number {
    const t = Math.min(1, Math.max(0, (this.age - order * RISE_GAP) / RISE));
    // Ends a little too high and settles.
    return t === 1 ? 1 : 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
  }

  private drawFloor(): void {
    const c = this.floor.getContext("2d")!;
    const { width, height, view, narrow } = this.size;
    const { plate, shadow } = this.paints;
    c.setTransform(this.ratio, 0, 0, this.ratio, 0, 0);
    c.clearRect(0, 0, width, height);
    for (const block of this.shape.plates) {
      c.save();
      c.shadowColor = shadow;
      c.shadowBlur = view.unit * 1.2 * this.ratio;
      c.shadowOffsetY = view.unit * 0.6 * this.ratio;
      drawBlock(c, view, { ...block, w: block.w - 0.7, d: block.d - 0.7 }, -PLATE_THICK, -PLATE_THICK + 0.05, plate);
      c.restore();
    }
    for (const block of this.shape.plates) {
      drawBlock(c, view, block, -PLATE_THICK, 0, plate);
      tracePlane(c, view, { ...block, w: block.w - 0.12, d: block.d - 0.12 }, 0);
      c.strokeStyle = this.look.surface;
      c.lineWidth = narrow ? 1 : 1.5;
      c.stroke();
    }
    this.drawGround?.(c, view);
  }

  protected draw(): void {
    const { c, size } = this;
    const { width, height, view } = size;
    c.setTransform(this.ratio, 0, 0, this.ratio, 0, 0);
    c.clearRect(0, 0, width, height);
    c.drawImage(this.floor, 0, 0, width, height);
    const time = this.still ? 0 : this.age;
    const trees = this.trees.map((tree, index): Thing => [
      tree.x + tree.y,
      () => drawTree(c, view, tree, this.risen(8 + index), this.look, time),
    ]);
    const own = this.shape.own.map((spot, index): Thing => [
      spot[0] + spot[1],
      () => drawDayThing(c, view, this.scene, spot, this.risen(10 + index), this.look, time),
    ]);
    [...this.things(c, view), ...trees, ...own].sort(([a], [b]) => a - b).forEach(([, draw]) => draw());
    this.drawAbove?.(c, view);
    if (this.scene === "new-year") drawFireworks(c, width, height, this.look, time);
    this.drawNames(c, view);
  }

  private drawNames(c: CanvasRenderingContext2D, view: View): void {
    const size = this.size.narrow ? 11 : 13;
    c.font = font(size, 600);
    c.textBaseline = "middle";
    c.textAlign = "center";
    for (const [words, x, y, z, order] of this.names) {
      const rise = this.risen(order + 3);
      if (rise <= 0) continue;
      const at = view.at(x, y, z);
      const wide = c.measureText(words).width + size * 1.1;
      const high = size * 1.7;
      c.globalAlpha = Math.min(1, rise);
      c.beginPath();
      c.roundRect(at.x - wide / 2, at.y - high / 2, wide, high, high / 2);
      c.fillStyle = this.look.surface;
      c.fill();
      c.lineWidth = 1;
      c.strokeStyle = this.look.line;
      c.stroke();
      c.fillStyle = this.look.ink;
      c.fillText(words, at.x, at.y + 0.5);
    }
    c.globalAlpha = 1;
  }

  // ---- Things that more than one world needs -------------------------------------

  protected pave(c: CanvasRenderingContext2D, view: View, roads: Track[]): void {
    c.lineCap = "round";
    c.lineJoin = "round";
    for (const [width, color] of [[0.38, this.paints.kerb], [0.3, this.paints.road]] as const) {
      c.lineWidth = width * view.unit;
      c.strokeStyle = color;
      for (const { points } of roads) {
        c.beginPath();
        points.forEach(({ x, y }, index) => {
          const at = view.at(x, y);
          if (index === 0) c.moveTo(at.x, at.y);
          else c.lineTo(at.x, at.y);
        });
        c.stroke();
      }
    }
  }

  /** A soft shadow to the right of everything that stands. */
  protected shade(c: CanvasRenderingContext2D, view: View, blocks: Block[]): void {
    c.globalAlpha = 0.5;
    c.fillStyle = this.paints.ground;
    for (const block of blocks) {
      tracePlane(c, view, { ...block, x: block.x + 0.2, y: block.y - 0.1, w: block.w + 0.18, d: block.d + 0.18 }, 0);
      c.fill();
    }
    c.globalAlpha = 1;
  }

  /** Snow that hangs over the two front edges a little, here more and there less. */
  protected drawSnow(c: CanvasRenderingContext2D, view: View, block: Block, height: number): void {
    const cap = { ...block, w: block.w + 0.06, d: block.d + 0.06, r: Math.max(0.26, block.r) };
    const edge = frontEdge(view, cap, height + 0.03);
    const first = edge[0];
    const final = edge[edge.length - 1];
    c.beginPath();
    c.moveTo(first.x, first.y - view.unit * 0.1);
    for (const { x, y } of edge) {
      const along = (x - first.x) / (final.x - first.x);
      const hangs = Math.sin(Math.min(1, along) * Math.PI) ** 0.5 * (0.05 + 0.1 * Math.sin(along * 9.5 + block.y) ** 2);
      c.lineTo(x, y + (hangs || 0) * view.unit);
    }
    c.lineTo(final.x, final.y - view.unit * 0.1);
    c.closePath();
    c.fillStyle = this.paints.snow.left;
    c.fill();
    tracePlane(c, view, cap, height + 0.1);
    c.fillStyle = this.paints.snow.top;
    c.fill();
  }

  /** The screen of a phone that stands on the floor and looks to the right. */
  protected drawScreen(c: CanvasRenderingContext2D, view: View, phone: Block, height: number, color: string): void {
    // While the phone still rises there is no room for it.
    if (height < 0.35) return;
    const x = phone.x + phone.w / 2;
    const [near, far] = [phone.y + phone.d / 2 - 0.08, phone.y - phone.d / 2 + 0.08];
    const corners = [view.at(x, near, 0.1), view.at(x, far, 0.1), view.at(x, far, height - 0.1), view.at(x, near, height - 0.1)];
    c.beginPath();
    corners.forEach((corner, index) => (index === 0 ? c.moveTo(corner.x, corner.y) : c.lineTo(corner.x, corner.y)));
    c.closePath();
    c.fillStyle = color;
    c.fill();
  }

  /** Lines of writing on a screen or a page that looks to the right. Each is as long as its number. */
  protected drawLines(c: CanvasRenderingContext2D, view: View, page: Block, top: number, lines: number[], color: string, gap = 0.24): void {
    // While the page still rises there is no room for them.
    if (top - (lines.length - 1) * gap < 0.12) return;
    const x = page.x + page.w / 2;
    const near = page.y + page.d / 2 - 0.2;
    c.lineCap = "round";
    c.lineWidth = Math.max(1.4, view.unit * 0.085);
    c.strokeStyle = color;
    lines.forEach((long, line) => {
      if (long <= 0) return;
      const from = view.at(x, near, top - line * gap);
      const to = view.at(x, near - long, top - line * gap);
      c.beginPath();
      c.moveTo(from.x, from.y);
      c.lineTo(to.x, to.y);
      c.stroke();
    });
  }
}
