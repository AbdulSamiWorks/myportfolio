import { HALF_HEIGHT, HALF_WIDTH } from "./eye.ts";
import { predict, type Weights } from "./network.ts";
import type { Simulation } from "./simulation.ts";
import {
  centre,
  drawBox,
  drawDot,
  font,
  mix,
  readLook,
  smooth,
  whenLookChanges,
  type Box,
  type Look,
} from "../shared/draw.ts";

/** The hospitals are pretend, so they only carry city names. */
export const HOSPITALS = ["Lahore", "Karachi", "Multan", "Quetta", "Peshawar"] as const;

/** The picture is drawn in squares: one prediction of the network per square. */
const COLUMNS = 46;
const ROWS = 30;
/** Once trained, a finer copy lets the eye move smoothly. */
const FINE = 3;

const ENOUGH = 0.945;
const MOST_ROUNDS = { server: 95, ring: 150 } as const;
const ROUNDS_AFTER_A_CHANGE = 45;

export interface Layout {
  width: number;
  height: number;
  eye: Box;
  nodes: Box[];
}

/** Height for each unit of width. Below 440px wide the picture is taller. index.css switches there too. */
const NARROW = 440;
export const SHAPE = { narrow: 1.04, wide: 0.8 } as const;

/** One hospital on top, two beside the eye, two below it. */
const PLACES: [number, number][] = [
  [0.5, 0],
  [1, 0.4],
  [0.79, 1],
  [0.21, 1],
  [0, 0.4],
];

export function layoutFor(width: number): Layout {
  const narrow = width < NARROW;
  const height = Math.round(width * (narrow ? SHAPE.narrow : SHAPE.wide));
  const node = narrow ? { width: 84, height: 68 } : { width: 116, height: 90 };
  const eyeWidth = Math.round(width * 0.44);
  const eyeHeight = Math.round((eyeWidth * HALF_HEIGHT) / HALF_WIDTH);
  return {
    width,
    height,
    eye: {
      x: Math.round((width - eyeWidth) / 2),
      y: Math.round(height * 0.525 - eyeHeight / 2),
      width: eyeWidth,
      height: eyeHeight,
    },
    nodes: PLACES.map(([x, y]) => ({
      x: Math.round((width - node.width) * x),
      y: Math.round((height - node.height) * y),
      ...node,
    })),
  };
}

export interface Progress {
  round: number;
  together: number;
  alone: number;
  done: boolean;
}

export class EyePainter {
  private readonly canvas: HTMLCanvasElement;
  private readonly context: CanvasRenderingContext2D;
  private readonly simulation: Simulation;
  private readonly report: (progress: Progress) => void;
  private still: boolean;
  private playing = false;
  private readonly tiles = document.createElement("canvas");
  private readonly shown = new Uint8Array(COLUMNS * ROWS);
  private readonly target = new Uint8Array(COLUMNS * ROWS);
  private fine: Uint8Array | null = null;

  private layout: Layout = layoutFor(540);
  private frame = 0;
  private timer = 0;
  private last = 0;
  /** How far through the current round, from 0 to 1. */
  private progress = 0;
  private stepped = false;
  private done = false;
  private stopAt = 0;

  private pointer: { x: number; y: number; at: number } | null = null;
  private gaze = { x: 0, y: 0 };
  private glance = { x: 0, y: 0, until: 0 };
  private blinkAt = 0;
  private look: Look = readLook();
  private readonly forgetLook: () => void;

  constructor(
    canvas: HTMLCanvasElement,
    simulation: Simulation,
    still: boolean,
    report: (progress: Progress) => void,
  ) {
    this.canvas = canvas;
    this.context = canvas.getContext("2d")!;
    this.simulation = simulation;
    this.still = still;
    this.report = report;
    this.tiles.width = COLUMNS;
    this.tiles.height = ROWS;
    this.forgetLook = whenLookChanges(() => {
      this.look = readLook();
      this.draw(performance.now());
    });
    this.restart();
  }

  destroy(): void {
    this.pause();
    this.forgetLook();
  }

  resize(width: number): void {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    this.layout = layoutFor(width);
    this.canvas.width = Math.round(this.layout.width * ratio);
    this.canvas.height = Math.round(this.layout.height * ratio);
    this.context.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.draw(performance.now());
  }

  restart(): void {
    this.simulation.restart();
    this.progress = 0;
    this.stepped = false;
    this.done = false;
    this.fine = null;
    this.stopAt = MOST_ROUNDS[this.simulation.topology];
    this.see();
    this.shown.set(this.target);
    this.tell();
  }

  /** A hospital was plugged in or out: train a little more and see what changes. */
  changed(): void {
    if (this.done) this.stopAt = this.simulation.round + ROUNDS_AFTER_A_CHANGE;
    this.done = false;
    this.fine = null;
    this.tell();
  }

  /** Someone stopped everything that moves, or let it move again. */
  keepStill(still: boolean): void {
    if (still === this.still) return;
    const { playing } = this;
    this.pause();
    this.still = still;
    this.draw(performance.now());
    if (playing) this.play();
  }

  play(): void {
    this.playing = true;
    if (this.still) {
      this.playWithoutMotion();
      return;
    }
    if (this.frame !== 0) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
    window.addEventListener("pointermove", this.onPointer, { passive: true });
    window.addEventListener("pointerdown", this.onPointer, { passive: true });
  }

  pause(): void {
    this.playing = false;
    cancelAnimationFrame(this.frame);
    window.clearTimeout(this.timer);
    this.frame = 0;
    this.timer = 0;
    window.removeEventListener("pointermove", this.onPointer);
    window.removeEventListener("pointerdown", this.onPointer);
  }

  private onPointer = (event: PointerEvent): void => {
    this.pointer = { x: event.clientX, y: event.clientY, at: performance.now() };
  };

  // ---- Training -------------------------------------------------------------

  private tick = (now: number): void => {
    this.frame = requestAnimationFrame(this.tick);
    const seconds = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    if (!this.done) {
      this.progress += seconds / roundLength(this.simulation.round);
      if (!this.stepped && this.progress >= 0.52) {
        this.train();
        this.stepped = true;
      }
      if (this.progress >= 1) {
        this.progress = 0;
        this.stepped = false;
      }
    }
    this.draw(now);
  };

  private train(): void {
    this.simulation.step();
    this.see();
    const together = this.simulation.together();
    if (together >= ENOUGH || this.simulation.round >= this.stopAt) this.finish();
    this.tell(together);
  }

  private finish(): void {
    this.done = true;
    this.progress = 0;
    this.stepped = false;
    this.fine = classesOf(this.simulation.model(), COLUMNS * FINE, ROWS * FINE);
    this.blinkAt = performance.now() + 1400;
  }

  private tell(together = this.simulation.together()): void {
    this.report({
      round: this.simulation.round,
      together,
      alone: this.simulation.aloneAtBest(),
      done: this.done,
    });
  }

  /** Asks the network what it sees in every square. */
  private see(): void {
    this.target.set(classesOf(this.simulation.model(), COLUMNS, ROWS));
  }

  private playWithoutMotion(): void {
    if (this.timer !== 0) return;
    const work = () => {
      if (this.done) {
        this.timer = 0;
        return;
      }
      for (let i = 0; i < 6 && !this.done; i++) this.train();
      this.shown.set(this.target);
      this.draw(performance.now());
      this.timer = window.setTimeout(work, 120);
    };
    work();
  }

  // ---- Drawing --------------------------------------------------------------

  private draw(now: number): void {
    const c = this.context;
    const { width, height } = this.layout;
    c.clearRect(0, 0, width, height);
    this.drawWires(c);
    if (!this.done && !this.still) this.drawMessages(c);
    this.drawEye(c, now);
    this.layout.nodes.forEach((_, hospital) => this.drawHospital(c, hospital));
  }

  private drawWires(c: CanvasRenderingContext2D): void {
    const { plugged, topology } = this.simulation;
    c.strokeStyle = this.look.soft;
    c.globalAlpha = 0.5;
    c.lineWidth = 1;
    this.layout.nodes.forEach((node, hospital) => {
      const from = centre(node);
      const wires =
        topology === "server"
          ? [centre(this.layout.eye)]
          : plugged[hospital]
            ? [centre(this.layout.nodes[this.simulation.neighbour(hospital, 1)])]
            : [];
      c.setLineDash(plugged[hospital] ? [] : [2, 6]);
      for (const to of wires) {
        c.beginPath();
        c.moveTo(from.x, from.y);
        c.lineTo(to.x, to.y);
        c.stroke();
      }
    });
    c.setLineDash([]);
    c.globalAlpha = 1;
  }

  /** Dots on the wires: weights going in, the shared model coming back. */
  private drawMessages(c: CanvasRenderingContext2D): void {
    const t = this.progress;
    const inward = smooth((t - 0.14) / 0.38);
    const outward = smooth((t - 0.58) / 0.38);
    const { ink, accent } = this.look;
    for (const hospital of this.simulation.online()) {
      const from = centre(this.layout.nodes[hospital]);
      if (this.simulation.topology === "server") {
        const to = centre(this.layout.eye);
        if (t > 0.14 && t < 0.52) drawDot(c, mix(from, to, inward), ink);
        if (t > 0.58 && t < 0.96) drawDot(c, mix(to, from, outward), accent);
      } else {
        for (const direction of [1, -1] as const) {
          const to = centre(this.layout.nodes[this.simulation.neighbour(hospital, direction)]);
          if (t > 0.14 && t < 0.52) drawDot(c, mix(from, to, inward), ink);
        }
      }
    }
  }

  private drawEye(c: CanvasRenderingContext2D, now: number): void {
    const { eye } = this.layout;
    this.paintTiles(now);
    c.save();
    c.beginPath();
    c.roundRect(eye.x, eye.y, eye.width, eye.height, 10);
    c.clip();
    c.imageSmoothingEnabled = false;
    c.drawImage(this.tiles, eye.x, eye.y, eye.width, eye.height);

    // Thin gaps between the squares, so you can see it is made of predictions.
    c.strokeStyle = this.look.surface;
    c.globalAlpha = 0.28;
    c.lineWidth = 1;
    c.beginPath();
    for (let column = 1; column < COLUMNS; column++) {
      const x = eye.x + (column * eye.width) / COLUMNS;
      c.moveTo(x, eye.y);
      c.lineTo(x, eye.y + eye.height);
    }
    for (let row = 1; row < ROWS; row++) {
      const y = eye.y + (row * eye.height) / ROWS;
      c.moveTo(eye.x, y);
      c.lineTo(eye.x + eye.width, y);
    }
    c.stroke();
    c.restore();

    const label =
      this.simulation.topology === "server"
        ? "The shared model"
        : `${HOSPITALS[this.simulation.online()[0] ?? 0]}'s own copy`;
    c.font = font(this.layout.width < 440 ? 12 : 13);
    c.textAlign = "center";
    c.textBaseline = "alphabetic";
    const x = eye.x + eye.width / 2;
    const textWidth = c.measureText(label).width;
    c.fillStyle = this.look.surface;
    c.fillRect(x - textWidth / 2 - 6, eye.y - 24, textWidth + 12, 20);
    c.fillStyle = this.look.soft;
    c.fillText(label, x, eye.y - 10);
  }

  private classColors(): string[] {
    const { look } = this;
    return [look["eye-skin"], look["eye-white"], look["eye-iris"], look["eye-pupil"]];
  }

  private paintTiles(now: number): void {
    const context = this.tiles.getContext("2d")!;
    const image = context.createImageData(COLUMNS, ROWS);
    const colors = this.classColors().map((color) => color.match(/\d+/g)!.map(Number));
    const awake = this.done && this.fine !== null && !this.still;
    const openness = awake ? this.openness(now) : 1;
    if (awake) this.moveGaze(now);
    for (let row = 0; row < ROWS; row++) {
      for (let column = 0; column < COLUMNS; column++) {
        const cell = row * COLUMNS + column;
        if (awake) {
          this.shown[cell] = this.classWhileLooking(column, row, openness);
        } else if (this.shown[cell] !== this.target[cell] && Math.random() < 0.2) {
          this.shown[cell] = this.target[cell];
        }
        const [r, g, b] = colors[this.shown[cell]];
        const at = cell * 4;
        image.data[at] = r;
        image.data[at + 1] = g;
        image.data[at + 2] = b;
        image.data[at + 3] = 255;
      }
    }
    context.putImageData(image, 0, 0);
  }

  /**
   * The trained eye looks at the pointer. Only the middle of what the network
   * drew is shifted; the eyelids stay where the network put them.
   */
  private classWhileLooking(column: number, row: number, openness: number): number {
    const x = ((column + 0.5) / COLUMNS) * 2 - 1;
    const y = (((row + 0.5) / ROWS) * 2 - 1) / openness;
    if (Math.abs(y) > 1) return 0;
    const distance = Math.hypot(x / 0.72, (y * HALF_HEIGHT) / 0.46);
    const pull = 1 - smooth((distance - 0.55) / 0.45);
    const fromX = x - this.gaze.x * 0.26 * pull;
    const fromY = y - this.gaze.y * 0.2 * pull;
    const columns = COLUMNS * FINE;
    const rows = ROWS * FINE;
    const fineColumn = Math.min(columns - 1, Math.max(0, Math.floor(((fromX + 1) / 2) * columns)));
    const fineRow = Math.min(rows - 1, Math.max(0, Math.floor(((fromY + 1) / 2) * rows)));
    return this.fine![fineRow * columns + fineColumn];
  }

  private moveGaze(now: number): void {
    let to = { x: this.glance.x, y: this.glance.y };
    if (this.pointer && now - this.pointer.at < 4000) {
      const box = this.canvas.getBoundingClientRect();
      const middle = centre(this.layout.eye);
      const dx = this.pointer.x - (box.left + middle.x);
      const dy = this.pointer.y - (box.top + middle.y);
      const length = Math.max(1, Math.hypot(dx, dy));
      const reach = Math.min(1, length / 220);
      to = { x: (dx / length) * reach, y: (dy / length) * reach };
    } else if (now > this.glance.until) {
      const straight = Math.random() < 0.35;
      this.glance = {
        x: straight ? 0 : Math.random() * 2 - 1,
        y: straight ? 0 : (Math.random() * 2 - 1) * 0.7,
        until: now + 1200 + Math.random() * 1900,
      };
    }
    this.gaze.x += (to.x - this.gaze.x) * 0.16;
    this.gaze.y += (to.y - this.gaze.y) * 0.16;
  }

  private openness(now: number): number {
    const sinceBlink = now - this.blinkAt;
    if (sinceBlink < 0) return 1;
    if (sinceBlink > 230) {
      this.blinkAt = now + 2600 + Math.random() * 4200;
      return 1;
    }
    return Math.max(0.06, Math.abs(sinceBlink - 115) / 115);
  }

  private drawHospital(c: CanvasRenderingContext2D, hospital: number): void {
    const box = this.layout.nodes[hospital];
    const on = this.simulation.plugged[hospital];
    const small = this.layout.width < 440;
    const title = small ? 20 : 24;
    const busy = on && !this.done && this.progress < 0.18;
    const { surface, page, ink, soft, line, accent } = this.look;

    c.setLineDash(on ? [] : [4, 4]);
    drawBox(c, box, 8, on ? surface : page, busy ? accent : line);
    c.setLineDash([]);
    c.fillStyle = on ? ink : soft;
    c.font = font(small ? 12 : 13);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(HOSPITALS[hospital], box.x + box.width / 2, box.y + title / 2 + 2);

    const room = { width: box.width - 10, height: box.height - title - 6 };
    const scale = Math.min(room.width / (2 * HALF_WIDTH), room.height / (2 * HALF_HEIGHT));
    const middle = { x: box.x + box.width / 2, y: box.y + title + (box.height - title - 4) / 2 };
    if (!on) {
      c.font = font(small ? 11 : 12, 400);
      c.fillText("unplugged", middle.x, middle.y);
      return;
    }
    // A faint outline of the whole eye shows how small this hospital's part of it is.
    c.beginPath();
    for (let step = 0; step <= 40; step++) {
      const x = -0.9 + (step / 20) * 0.9;
      c.lineTo(middle.x + x * scale, middle.y - 0.5 * (1 - (x / 0.9) ** 2) * scale);
    }
    for (let step = 40; step >= 0; step--) {
      const x = -0.9 + (step / 20) * 0.9;
      c.lineTo(middle.x + x * scale, middle.y + 0.5 * (1 - (x / 0.9) ** 2) * scale);
    }
    c.closePath();
    c.moveTo(middle.x + 0.37 * scale, middle.y);
    c.arc(middle.x, middle.y, 0.37 * scale, 0, Math.PI * 2);
    c.lineWidth = 1;
    c.strokeStyle = line;
    c.stroke();

    const colors = this.classColors();
    for (const record of this.simulation.records[hospital]) {
      c.beginPath();
      c.arc(middle.x + record.x * scale, middle.y + record.y * scale, small ? 1.5 : 1.8, 0, Math.PI * 2);
      c.fillStyle = colors[record.label];
      c.fill();
      if (record.label > 1) continue;
      // Pale points need an edge to be seen on a white card.
      c.lineWidth = 0.7;
      c.strokeStyle = soft;
      c.stroke();
    }
  }
}

/** The first rounds are slow enough to follow. Then it speeds up. */
function roundLength(round: number): number {
  if (round < 2) return 1.5;
  if (round < 4) return 1;
  if (round < 9) return 0.55;
  return 0.25;
}

function classesOf(weights: Weights, columns: number, rows: number): Uint8Array {
  const classes = new Uint8Array(columns * rows);
  for (let row = 0; row < rows; row++) {
    const y = (((row + 0.5) / rows) * 2 - 1) * HALF_HEIGHT;
    for (let column = 0; column < columns; column++) {
      const x = (((column + 0.5) / columns) * 2 - 1) * HALF_WIDTH;
      classes[row * columns + column] = predict(weights, x, y);
    }
  }
  return classes;
}
