import { blend, smooth, type Point } from "../shared/draw.ts";
import { drawBlock, type Block, type Paint, type View } from "../world/iso.ts";
import { Track } from "../world/track.ts";
import { PLATE_THICK, World, type Name, type Shape, type Thing } from "../world/world.ts";
import { FALL, QUESTIONS, type OfflineExam } from "./offlineExam.ts";

/** The school on the left, the server on the right, and the internet is the bridge between them. */
const SCHOOL: Block = { x: 1.9, y: 2.9, w: 5, d: 6.8, r: 1 };
const SERVER_ROOM: Block = { x: 8.4, y: 2.9, w: 3.8, d: 4.2, r: 1 };
const MIDDLE = 2.9;
const BRIDGE = { from: SCHOOL.x + SCHOOL.w / 2, to: SERVER_ROOM.x - SERVER_ROOM.w / 2, wide: 0.66 };

export const OFFLINE_SHAPE: Shape = {
  plates: [SCHOOL, SERVER_ROOM],
  wide: 17,
  high: 12.1,
  left: 7.15,
  top: 1.95,
  trees: [
    [2.75, 0.05, 0.84],
    [9.75, 1.45, 0.6],
  ],
  own: [[3.9, 0.48, 0.76]],
};

const ROWS = [0.75, MIDDLE, 5.05];
const PHONES: Block[] = ROWS.map((y) => ({ x: 0.45, y, w: 0.18, d: 0.9, r: 0.06 }));
const PHONE_HEIGHT = 1.5;
const TOWER: Block = { x: 8.75, y: 2, w: 1.5, d: 1.5, r: 0.2 };
const TOWER_HEIGHT = 1.8;
const DOOR = TOWER.x - TOWER.w / 2;

/** Answers are cards. They wait next to the phone and are kept in front of the server. */
const CARD = { w: 0.62, d: 0.62, r: 0.12 };
const CARD_HEIGHT = 0.15;
const WAITING: Point[] = ROWS.map((y) => ({ x: 1.6, y }));
const KEPT: Point[] = [7.55, 8.45, 9.35].map((x) => ({ x, y: 4.2 }));

const LANE = 0.09;
const wayOver = (y: number, lane: number) =>
  new Track([
    [WAITING[0].x + 0.4 + lane, y - lane],
    [3.25 + lane, y - lane],
    [3.25 + lane, MIDDLE - lane],
    [7.15 + lane, MIDDLE - lane],
    [7.15 + lane, TOWER.y - lane],
    [DOOR, TOWER.y - lane],
  ]);
const THERE = ROWS.map((y) => wayOver(y, LANE));
const BACK = ROWS.map((y) => wayOver(y, -LANE));
/** The same roads without the bridge, which comes and goes. */
const PAVED = [
  ...ROWS.map((y) => new Track([[WAITING[0].x, y], [3.25, y], [3.25, MIDDLE], [BRIDGE.from - 0.1, MIDDLE]])),
  new Track([[BRIDGE.to + 0.1, MIDDLE], [7.15, MIDDLE], [7.15, TOWER.y], [DOOR, TOWER.y]]),
];

/** Once around the clock takes this long. */
const ROUND = 9000;

export class OfflineScene extends World {
  /** How much of the bridge is there, from 0 to 1. */
  private bridge = 1;
  private readonly piles = ROWS.map(() => ({ waiting: 0, kept: 0 }));

  constructor(
    canvas: HTMLCanvasElement,
    private readonly exam: OfflineExam,
    still: boolean,
    private readonly report: () => void,
  ) {
    super(canvas, OFFLINE_SHAPE, still);
  }

  protected get names(): Name[] {
    return [
      ["Students", 1.9, SCHOOL.y + SCHOOL.d / 2, 0, 1],
      [this.exam.online ? "Internet" : "No internet", (BRIDGE.from + BRIDGE.to) / 2, MIDDLE, 0.95, 3],
      ["Server", SERVER_ROOM.x + SERVER_ROOM.w / 2, TOWER.y, 0, 4],
      ["Saved", SERVER_ROOM.x + SERVER_ROOM.w / 2, KEPT[0].y, 0, 5],
    ];
  }

  protected step(passed: number): void {
    this.exam.step(passed);
    const near = (time: number) => (this.still ? 1 : 1 - Math.exp(-passed / time));
    this.bridge += ((this.exam.online ? 1 : 0.1) - this.bridge) * near(130);
    this.exam.phones.forEach(({ answered, confirmed }, index) => {
      const pile = this.piles[index];
      pile.waiting += (answered - confirmed - pile.waiting) * near(110);
      pile.kept += (this.exam.saved[index].size - pile.kept) * near(110);
    });
    this.report();
  }

  protected drawGround(c: CanvasRenderingContext2D, view: View): void {
    this.pave(c, view, PAVED);
    this.shade(c, view, [TOWER]);
  }

  protected things(c: CanvasRenderingContext2D, view: View): Thing[] {
    const { exam } = this;
    const sent = { ...this.paints.mine };
    const kept: Paint = {
      top: blend(this.look.good, this.look.surface, 0.32),
      left: this.look.good,
      right: blend(this.look.good, this.look.ink, 0.28),
    };
    const things: Thing[] = [
      [-Infinity, () => this.drawBridge(c, view)],
      [TOWER.x + TOWER.y, () => this.drawTower(c, view)],
      ...PHONES.map((phone, index): Thing => [phone.x + phone.y, () => this.drawStudent(c, view, phone, index)]),
      ...WAITING.map((at, index): Thing => [at.x + at.y, () => this.drawPile(c, view, at, this.piles[index].waiting, sent)]),
      ...KEPT.map((at, index): Thing => [at.x + at.y, () => this.drawPile(c, view, at, this.piles[index].kept, kept)]),
    ];
    if (this.still) return things;

    exam.phones.forEach(({ trip }, phone) => {
      if (!trip) return;
      const t = smooth(1 - trip.left / trip.long);
      const at = trip.way === "there" ? THERE[phone].at(t) : BACK[phone].at(1 - t);
      things.push([at.x + at.y, () => this.drawCard(c, view, at, 0.03, trip.way === "there" ? sent : kept, trip.way === "there" ? 0.46 : 0.3)]);
    });
    for (const { phone, way, at, left } of exam.falling) {
      const t = 1 - left / FALL;
      const spot = way === "there" ? THERE[phone].at(smooth(at)) : BACK[phone].at(1 - smooth(at));
      const overWater = spot.x > BRIDGE.from && spot.x < BRIDGE.to;
      things.push([
        overWater ? -1 : spot.x + spot.y,
        () => {
          c.globalAlpha = 1 - t ** 2;
          this.drawCard(c, view, spot, overWater ? -3.2 * t ** 2 : 0.03, way === "there" ? sent : kept, 0.46);
          c.globalAlpha = 1;
        },
      ]);
    }
    return things;
  }

  /** It breaks in the middle, and both halves pull back. */
  private drawBridge(c: CanvasRenderingContext2D, view: View): void {
    const rise = this.risen(2);
    const half = ((BRIDGE.to - BRIDGE.from) / 2) * this.bridge * rise;
    if (half <= 0.02) return;
    const paint: Paint = { top: this.paints.road, left: this.paints.plate.left, right: this.paints.plate.right };
    for (const x of [BRIDGE.from + half / 2 - 0.05, BRIDGE.to - half / 2 + 0.05]) {
      drawBlock(c, view, { x, y: MIDDLE, w: half + 0.1, d: BRIDGE.wide, r: 0.05 }, -PLATE_THICK * 0.55, 0.01, paint);
    }
  }

  private drawStudent(c: CanvasRenderingContext2D, view: View, phone: Block, index: number): void {
    const rise = this.risen(index * 0.7);
    if (rise <= 0) return;
    const height = PHONE_HEIGHT * rise;
    const { answered, confirmed } = this.exam.phones[index];
    drawBlock(c, view, phone, 0, height, this.paints.mine);
    const done = confirmed >= QUESTIONS;
    this.drawScreen(c, view, phone, height, done ? blend(this.look.good, this.look.surface, 0.25) : this.look.surface);
    // The questions scroll by. The one being answered stands out.
    const lines = [0, 1, 2, 3].map((line) => 0.34 + ((answered + line) % 3) * 0.1);
    this.drawLines(c, view, phone, height - 0.34, lines, done ? this.look.surface : this.look.mid, 0.22);
    if (!done) this.drawLines(c, view, phone, height - 0.56, [lines[1]], this.look.accent);
  }

  private drawTower(c: CanvasRenderingContext2D, view: View): void {
    const rise = this.risen(3);
    if (rise <= 0) return;
    const height = TOWER_HEIGHT * rise;
    drawBlock(c, view, TOWER, 0, height, this.paints.server);
    const busy = this.exam.phones.filter(({ trip }) => trip?.way === "back").length * 2;
    c.lineCap = "round";
    c.lineWidth = Math.max(2, view.unit * 0.12);
    for (let row = 0; row < 6; row++) {
      const z = (0.28 + row * 0.25) * rise;
      const from = view.at(TOWER.x - 0.5, TOWER.y + TOWER.d / 2, z);
      const to = view.at(TOWER.x + 0.5, TOWER.y + TOWER.d / 2, z);
      c.strokeStyle = row < busy ? this.look.accent : this.paints.slot;
      c.beginPath();
      c.moveTo(from.x, from.y);
      c.lineTo(to.x, to.y);
      c.stroke();
    }
    // The clock of the test. It runs here and nowhere else.
    const middle = view.at(TOWER.x, TOWER.y, height);
    const radius = view.unit * 0.74;
    c.beginPath();
    c.ellipse(middle.x, middle.y, radius, radius * 0.58, 0, 0, Math.PI * 2);
    c.fillStyle = this.look.tint;
    c.fill();
    const turn = (this.exam.clock / ROUND) * Math.PI * 2;
    const hand = view.at(TOWER.x + Math.cos(turn) * 0.38, TOWER.y + Math.sin(turn) * 0.38, height);
    c.beginPath();
    c.moveTo(middle.x, middle.y);
    c.lineTo(hand.x, hand.y);
    c.strokeStyle = this.look.accent;
    c.stroke();
  }

  private drawPile(c: CanvasRenderingContext2D, view: View, at: Point, cards: number, paint: Paint): void {
    const whole = Math.floor(cards + 0.02);
    for (let card = 0; card < whole; card++) this.drawCard(c, view, at, card * CARD_HEIGHT, paint);
    const rest = cards - whole;
    if (rest < 0.04) return;
    // The newest card drops onto the pile.
    c.globalAlpha = rest;
    this.drawCard(c, view, at, whole * CARD_HEIGHT + (1 - rest) * 0.5, paint);
    c.globalAlpha = 1;
  }

  private drawCard(c: CanvasRenderingContext2D, view: View, { x, y }: Point, z: number, paint: Paint, size = CARD.w): void {
    drawBlock(c, view, { x, y, w: size, d: size, r: CARD.r }, z, z + CARD_HEIGHT * 0.8, paint);
  }
}
