import { blend, drawDot, smooth, type Look, type Point } from "../shared/draw.ts";
import { drawBlock, type Block, type Paint, type View } from "../world/iso.ts";
import { Track } from "../world/track.ts";
import { World, type Name, type Shape, type Thing } from "../world/world.ts";

/**
 * Federated training. The same model goes to five hospitals, learns from the scans
 * there, and only the model comes back. Without the server in the middle, the hospitals
 * pass what they learned around in a ring. My paper on eye disease tests both.
 */
const MIDDLE: Block = { x: 5.2, y: 5.2, w: 2.5, d: 2.5, r: 0.75 };
/** In the order of the ring. */
const PLACES: Point[] = [
  { x: 1.95, y: 1.95 },
  { x: 5.5, y: 1.15 },
  { x: 9.25, y: 5.05 },
  { x: 5.05, y: 9.25 },
  { x: 1.15, y: 5.5 },
];
const ISLANDS: Block[] = PLACES.map(({ x, y }) => ({ x, y, w: 2.55, d: 2.55, r: 0.75 }));

export const HOSPITALS_SHAPE: Shape = {
  plates: [...ISLANDS, MIDDLE],
  wide: 15.4,
  high: 12.5,
  left: 7.7,
  top: 1.25,
  trees: [
    [2.85, 1.15, 0.5],
    [10.15, 4.1, 0.52],
    [0.35, 6.35, 0.5],
  ],
  own: [
    [6.4, 0.35, 0.5],
    [4.15, 9.95, 0.5],
  ],
};

/** What stands on each island, measured from its middle. */
const HOUSE = { x: -0.42, y: -0.3, w: 1.2, d: 1.1, r: 0.16 };
const HOUSE_HEIGHT = 0.92;
const SCANS = { x: 0.1, y: 0.78, w: 0.62, d: 0.5, r: 0.08 };
/** Every hospital has a different number of them, like in real life. */
const HOW_MANY = [5, 3, 6, 4, 2];
const DESK = { x: 0.78, y: 0.02 };
const SMALL = 0.5;
const BIG: Block = { x: MIDDLE.x, y: MIDDLE.y, w: 1.25, d: 1.25, r: 0.28 };
const BIG_HEIGHT = 0.95;

const deskOf = ({ x, y }: Point): Point => ({ x: x + DESK.x, y: y + DESK.y });
const OUT = PLACES.map((place) => new Track([[BIG.x, BIG.y], [deskOf(place).x, deskOf(place).y]]));
const AROUND = PLACES.map((place, index) => {
  const [from, to] = [deskOf(place), deskOf(PLACES[(index + 1) % PLACES.length])];
  return new Track([[from.x, from.y], [to.x, to.y]]);
});

/** One round of training, and how long each part takes. */
const WITH_SERVER = [
  ["out", 1250],
  ["training", 1900],
  ["back", 1250],
  ["mixing", 1000],
] as const;
const IN_A_RING = [
  ["training", 1900],
  ["passing", 1350],
  ["mixing", 800],
] as const;
export type Part = (typeof WITH_SERVER)[number][0] | (typeof IN_A_RING)[number][0];
/** After this many rounds a new model starts from nothing. */
const ROUNDS = 7;

export class HospitalsScene extends World {
  private server = true;
  private part = 0;
  private spent = 0;
  private rounds = 0;
  /** How far the middle island is above the water, from 0 to 1. */
  private raised = 1;

  constructor(
    canvas: HTMLCanvasElement,
    still: boolean,
    private readonly report: (part: Part, server: boolean) => void,
  ) {
    super(canvas, HOSPITALS_SHAPE, still);
  }

  protected get names(): Name[] {
    const names: Name[] = [
      ["Hospital", PLACES[4].x + HOUSE.x, PLACES[4].y + HOUSE.y, HOUSE_HEIGHT + 0.72, 2],
      ["Its scans", PLACES[3].x + 0.58, PLACES[3].y + 1.26, 0, 3],
    ];
    return this.server ? [...names, ["Shared model", MIDDLE.x + 1.05, MIDDLE.y + 1.05, 0, 5]] : names;
  }

  /** Takes the server away, or brings it back, and starts a round. */
  switchServer(on: boolean): void {
    this.server = on;
    this.part = 0;
    this.spent = 0;
    this.report(this.now, this.server);
    this.draw();
  }

  private get parts() {
    return this.server ? WITH_SERVER : IN_A_RING;
  }

  private get now(): Part {
    return this.parts[this.part][0];
  }

  private get done(): number {
    return Math.min(1, this.spent / this.parts[this.part][1]);
  }

  /** What the shared model knows after so many rounds: a lot at first, then less and less. */
  private get learned(): number {
    const now = this.now === "mixing" ? this.done : 0;
    return 1 - 0.56 ** (this.rounds + now);
  }

  protected step(passed: number): void {
    this.raised += ((this.server ? 1 : 0) - this.raised) * (this.still ? 1 : 1 - Math.exp(-passed / 190));
    if (this.age < 1000) return;
    this.spent += passed;
    if (this.spent < this.parts[this.part][1]) return;
    this.spent = 0;
    this.part = (this.part + 1) % this.parts.length;
    if (this.part === 0) this.rounds = (this.rounds + 1) % ROUNDS;
    this.report(this.now, this.server);
  }

  protected things(c: CanvasRenderingContext2D, view: View): Thing[] {
    const things: Thing[] = [[-Infinity, () => this.drawLinks(c, view)]];
    PLACES.forEach((place, index) => {
      things.push([place.x + place.y - 0.6, () => this.drawHouse(c, view, place, index)]);
      things.push([place.x + place.y + 0.9, () => this.drawScans(c, view, place, index)]);
    });
    if (this.raised > 0.05) things.push([BIG.x + BIG.y, () => this.drawBig(c, view)]);

    // The small copies of the model: on the way, or on a desk.
    if (this.risen(6) < 1) return things;
    PLACES.forEach((place, index) => {
      const t = smooth(this.done);
      const desk = deskOf(place);
      let at: Point = desk;
      if (!this.still) {
        if (this.now === "out") at = OUT[index].at(t);
        if (this.now === "back") at = OUT[index].at(1 - t);
        if (this.now === "passing") at = AROUND[index].at(t);
      }
      if (this.server && this.now === "mixing") return;
      things.push([at.x + at.y, () => this.drawSmall(c, view, at, index)]);
    });
    return things;
  }

  /** The connections. Only what the model learned travels on them. */
  private drawLinks(c: CanvasRenderingContext2D, view: View): void {
    const rise = Math.max(0, Math.min(1, this.risen(5)));
    c.lineWidth = Math.max(1.3, view.unit * 0.075);
    c.lineCap = "round";
    c.setLineDash([view.unit * 0.02, view.unit * 0.24]);
    c.strokeStyle = this.look.accent;
    for (const [tracks, share] of [[OUT, this.raised], [AROUND, 1 - this.raised]] as const) {
      if (share < 0.03) continue;
      c.globalAlpha = share * rise * 0.75;
      for (const track of tracks) {
        const [from, to] = [track.at(0), track.at(1)].map(({ x, y }) => view.at(x, y, 0.02));
        c.beginPath();
        c.moveTo(from.x, from.y);
        c.lineTo(to.x, to.y);
        c.stroke();
      }
    }
    c.setLineDash([]);
    c.globalAlpha = 1;
  }

  private drawHouse(c: CanvasRenderingContext2D, view: View, place: Point, index: number): void {
    const rise = this.risen(index * 0.8);
    if (rise <= 0) return;
    const house: Block = { ...HOUSE, x: place.x + HOUSE.x, y: place.y + HOUSE.y };
    const height = HOUSE_HEIGHT * rise;
    drawBlock(c, view, house, 0, height, this.paints.server);
    if (rise > 0.9) {
      // Windows, lit while it trains.
      const busy = this.now === "training";
      for (let window = 0; window < 6; window++) {
        const along = (window % 3) * 0.34 - 0.34;
        const z = 0.3 + Math.floor(window / 3) * 0.3;
        const on = busy && !this.still && Math.sin(this.age / 260 + window * 2.1 + index) > -0.2;
        const left = view.at(house.x + along, house.y + house.d / 2, z);
        const right = view.at(house.x + house.w / 2, house.y - along * 0.9, z);
        for (const at of [left, right]) drawDot(c, at, on ? this.look.accent : this.paints.slot, view.unit * 0.075);
      }
    }
    if (this.snowy && rise >= 1) this.drawSnow(c, view, house, height);
    this.drawCross(c, view, house, height + (this.snowy ? 0.1 : 0));
  }

  /** A cross on the roof says what kind of house it is. It stands upright for the person looking. */
  private drawCross(c: CanvasRenderingContext2D, view: View, { x, y }: Block, z: number): void {
    c.lineCap = "round";
    c.lineWidth = Math.max(2, view.unit * 0.15);
    c.strokeStyle = this.look.accent;
    for (const [dx, dy] of [[0.19, 0.19], [0.19, -0.19]]) {
      const [from, to] = [view.at(x - dx, y - dy, z), view.at(x + dx, y + dy, z)];
      c.beginPath();
      c.moveTo(from.x, from.y);
      c.lineTo(to.x, to.y);
      c.stroke();
    }
  }

  /** The scans never leave. While the model trains it goes through them one by one. */
  private drawScans(c: CanvasRenderingContext2D, view: View, place: Point, index: number): void {
    const rise = this.risen(3 + index * 0.6);
    if (rise <= 0) return;
    const many = HOW_MANY[index];
    const looking = this.now === "training" && !this.still ? (this.done * many * 1.999) % many : -1;
    for (let scan = 0; scan < many; scan++) {
      const near = looking < 0 ? 0 : Math.max(0, 1 - Math.abs(looking - scan - 0.5) * 1.6);
      const z = scan * 0.105 * rise + near * 0.16;
      const block = { ...SCANS, x: place.x + SCANS.x + near * 0.14, y: place.y + SCANS.y };
      drawBlock(c, view, block, z, z + 0.075, this.paints.search);
      if (scan !== many - 1 && near < 0.2) continue;
      const eye = view.at(block.x, block.y, z + 0.075);
      c.beginPath();
      c.ellipse(eye.x, eye.y, view.unit * 0.19, view.unit * 0.11, 0, 0, Math.PI * 2);
      c.fillStyle = this.paints.pageEdge;
      c.fill();
    }
  }

  private cubePaint(share: number): Paint {
    const { accent, surface, ink, mid } = this.look;
    // A model that knows little is pale.
    const body = blend(blend(surface, mid, 0.75), accent, 0.25 + share * 0.75);
    return { top: blend(body, surface, 0.25), left: body, right: blend(body, ink, 0.34) };
  }

  private drawSmall(c: CanvasRenderingContext2D, view: View, at: Point, index: number): void {
    const training = this.now === "training";
    const hop = training && !this.still ? Math.abs(Math.sin(this.age / 210 + index)) * 0.09 : 0;
    // It leaves the server with what everyone knows, and comes back knowing a little more.
    const fresh = training ? this.done * 0.2 : this.now === "out" ? 0 : 0.2;
    drawBlock(c, view, { ...at, w: SMALL, d: SMALL, r: 0.13 }, 0.02 + hop, 0.02 + hop + 0.42, this.cubePaint(Math.min(1, this.learned + fresh)));
  }

  private drawBig(c: CanvasRenderingContext2D, view: View): void {
    const rise = this.risen(5) * this.raised;
    if (rise <= 0) return;
    const mixing = this.now === "mixing";
    const swell = mixing && !this.still ? Math.sin(this.done * Math.PI) * 0.16 : 0;
    const height = (BIG_HEIGHT + swell) * rise;
    drawBlock(c, view, BIG, 0, height, this.cubePaint(this.learned));
    // The ring on top is what it has learned so far.
    const top = view.at(BIG.x, BIG.y, height);
    c.lineCap = "round";
    c.lineWidth = Math.max(2, view.unit * 0.12);
    for (const [share, color] of [[1, faint(this.look)], [this.learned, this.look.surface]] as const) {
      if (share <= 0.01) continue;
      c.beginPath();
      c.ellipse(top.x, top.y, view.unit * 0.5, view.unit * 0.29, 0, -Math.PI / 2, -Math.PI / 2 + share * Math.PI * 2);
      c.strokeStyle = color;
      c.stroke();
    }
  }
}

const faint = ({ accent, ink }: Look) => blend(accent, ink, 0.2);
