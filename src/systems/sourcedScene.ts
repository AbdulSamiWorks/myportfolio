import { drawDot, smooth } from "../shared/draw.ts";
import { seededRandom } from "../shared/random.ts";
import { drawBlock, type Block, type View } from "../world/iso.ts";
import { Track } from "../world/track.ts";
import { World, type Name, type Shape, type Thing } from "../world/world.ts";

/**
 * How the assistant answers: it searches the documents, hands the closest passages to
 * the model, and the answer names the page it came from. Without the search the model
 * answers from memory, and there is nothing to check.
 */
const PLATE: Block = { x: 4.35, y: 2.75, w: 9.9, d: 6.3, r: 1.1 };

export const SOURCED_SHAPE: Shape = {
  plates: [PLATE],
  wide: 16.9,
  high: 12.1,
  left: 6.85,
  top: 2.3,
  trees: [
    [2.5, 5.5, 0.82],
  ],
  own: [[3.5, 5.6, 0.68]],
};

const DOCUMENTS: Block = { x: 1.15, y: 1.25, w: 1.75, d: 1.4, r: 0.1 };
/** From the bottom up: how far each one sticks out, and how thick it is. */
const BOOKS = [
  { out: 0.05, thick: 0.34, paint: "cache" },
  { out: -0.06, thick: 0.26, paint: "search" },
  { out: 0.08, thick: 0.38, paint: "server" },
  { out: -0.03, thick: 0.24, paint: "cache" },
  { out: 0.04, thick: 0.3, paint: "search" },
] as const;
const SEARCH: Block = { x: 4.5, y: 1.15, w: 2.2, d: 1.8, r: 0.3 };
const SEARCH_HEIGHT = 0.16;
const MODEL: Block = { x: 7.85, y: 1.25, w: 1.7, d: 1.7, r: 0.36 };
const MODEL_HEIGHT = 1.25;
const PHONE: Block = { x: 0.3, y: 4.55, w: 0.18, d: 0.9, r: 0.06 };
const PHONE_HEIGHT = 1.5;
const ANSWER: Block = { x: 7.55, y: 4.45, w: 0.2, d: 1.75, r: 0.08 };
const ANSWER_HEIGHT = 2.1;

const TO_SEARCH = new Track([[0.5, 4.55], [4.5, 4.55], [4.5, 2.05]]);
const TO_MODEL = new Track([[5.6, 1.15], [7, 1.15]]);
/** The way without the search. */
const AROUND = new Track([[0.5, 4.55], [5.9, 4.55], [5.9, 1.75], [7, 1.75]]);
const TO_ANSWER = new Track([[7.85, 2.1], [7.85, 3.5]]);

const random = seededRandom(5);
const PAGES = Array.from({ length: 22 }, (_, page) => ({
  x: SEARCH.x + (((page % 5) - 2) / 2) * 0.82 + (random() - 0.5) * 0.24,
  y: SEARCH.y + ((Math.floor(page / 5) - 2) / 2) * 0.62 + (random() - 0.5) * 0.22,
  z: 0.5 + random() * 0.95,
  book: page % BOOKS.length,
})).sort((a, b) => a.x + a.y - (b.x + b.y));

/** What happens with one question, and how long each part takes. */
export const PARTS = [
  ["asking", 1100],
  ["searching", 1000],
  ["handing", 850],
  ["thinking", 1300],
  ["answering", 1000],
  ["showing", 3600],
] as const;
export type Part = (typeof PARTS)[number][0];

export class SourcedScene extends World {
  searching = true;
  private part = 0;
  private spent = 0;
  private round = 0;
  /** What this question does, even if the switch changes on the way. */
  private withSearch = true;
  private near: typeof PAGES = [];

  constructor(
    canvas: HTMLCanvasElement,
    still: boolean,
    private readonly report: (part: Part, withSearch: boolean) => void,
  ) {
    super(canvas, SOURCED_SHAPE, still);
    this.next();
  }

  protected readonly names: Name[] = [
    ["Question", PHONE.x + 0.5, PHONE.y, PHONE_HEIGHT + 0.85, 1],
    ["Documents", 1.15, 1.25, 2.55, 0],
    ["Search", SEARCH.x, SEARCH.y, 2.35, 2],
    ["AI model", MODEL.x, MODEL.y, MODEL_HEIGHT + 1.1, 3],
    ["Answer", PLATE.x + PLATE.w / 2, ANSWER.y, 0, 4],
  ];

  /** Turns the search on or off, and asks again right away. */
  switchSearch(on: boolean): void {
    this.searching = on;
    this.next();
    this.draw();
  }

  private next(): void {
    this.part = 0;
    this.spent = 0;
    this.withSearch = this.searching;
    this.round++;
    const middle = PAGES[(this.round * 7) % PAGES.length];
    const far = (page: (typeof PAGES)[number]) => Math.hypot(page.x - middle.x, page.y - middle.y, page.z - middle.z);
    this.near = [...PAGES].sort((a, b) => far(a) - far(b)).slice(0, 4);
    this.report(PARTS[0][0], this.withSearch);
  }

  protected step(passed: number): void {
    if (this.age < 900) return;
    this.spent += passed;
    if (this.spent < PARTS[this.part][1]) return;
    this.spent = 0;
    this.part++;
    // Without the search there is nothing to search and nothing to hand over.
    if (!this.withSearch && this.now === "searching") this.part += 2;
    if (this.part >= PARTS.length) this.next();
    else this.report(this.now, this.withSearch);
  }

  private get now(): Part {
    return PARTS[Math.min(this.part, PARTS.length - 1)][0];
  }

  /** How much of a part is done. 1 once it is over. */
  private done(part: Part): number {
    const index = PARTS.findIndex(([name]) => name === part);
    if (index < this.part) return 1;
    if (index > this.part) return 0;
    return Math.min(1, this.spent / PARTS[index][1]);
  }

  protected drawGround(c: CanvasRenderingContext2D, view: View): void {
    this.pave(c, view, [TO_SEARCH, TO_MODEL, AROUND, TO_ANSWER]);
    this.shade(c, view, [DOCUMENTS, SEARCH, MODEL]);
  }

  protected things(c: CanvasRenderingContext2D, view: View): Thing[] {
    const things: Thing[] = [
      [DOCUMENTS.x + DOCUMENTS.y, () => this.drawBooks(c, view)],
      [SEARCH.x + SEARCH.y, () => this.drawSearch(c, view)],
      [MODEL.x + MODEL.y, () => this.drawModel(c, view)],
      [PHONE.x + PHONE.y, () => this.drawPhone(c, view)],
      [ANSWER.x + ANSWER.y, () => this.drawAnswer(c, view)],
    ];
    const asking = this.done("asking");
    if (this.now === "asking" && asking > 0 && !this.still) {
      const { x, y } = (this.withSearch ? TO_SEARCH : AROUND).at(smooth(asking));
      things.push([x + y, () => this.drawQuestion(c, view.at(x, y, 0.12), view)]);
    }
    if (this.now === "handing" && !this.still) {
      // The four pages and the question go to the model together.
      for (let card = 0; card < 5; card++) {
        const t = smooth(Math.min(1, Math.max(0, this.done("handing") * 1.5 - card * 0.12)));
        if (t <= 0 || t >= 1) continue;
        const { x, y } = TO_MODEL.at(t);
        things.push([x + y, () => (card === 4 ? this.drawQuestion(c, view.at(x, y, 0.12), view) : this.drawPage(c, view.at(x, y, 0.2), view, true))]);
      }
    }
    return things;
  }

  /** The thread from the answer back to the page it came from. */
  protected drawAbove(c: CanvasRenderingContext2D, view: View): void {
    const shown = smooth(Math.min(1, (this.done("showing") * PARTS[5][1]) / 900));
    if (!this.withSearch || this.now !== "showing" || shown <= 0) return;
    const { unit } = view;
    const from = view.at(ANSWER.x + 0.1, ANSWER.y + ANSWER.d / 2 - 0.2, 0.43);
    const to = this.bookAt(view, this.near[0].book);
    // It leaves to the left, so it doesn't run over the writing.
    const [first, second] = [{ x: from.x - unit * 2.6, y: from.y - unit * 0.5 }, { x: to.x + unit * 0.3, y: to.y + unit * 2.6 }];
    c.beginPath();
    for (let part = 0; part <= 40; part++) {
      const t = (part / 40) * shown;
      const [a, b, d, e] = [(1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t ** 2, t ** 3];
      const x = a * from.x + b * first.x + d * second.x + e * to.x;
      const y = a * from.y + b * first.y + d * second.y + e * to.y;
      if (part === 0) c.moveTo(x, y);
      else c.lineTo(x, y);
    }
    c.setLineDash([unit * 0.16, unit * 0.16]);
    c.lineCap = "round";
    c.lineWidth = Math.max(1.5, unit * 0.075);
    c.strokeStyle = this.look.accent;
    c.stroke();
    c.setLineDash([]);
    drawDot(c, from, this.look.accent, unit * 0.13);
    if (shown === 1) drawDot(c, to, this.look.surface, unit * 0.13);
  }

  private bookAt(view: View, book: number) {
    const z = BOOKS.slice(0, book).reduce((sum, { thick }) => sum + thick, 0) + BOOKS[book].thick / 2;
    return view.at(DOCUMENTS.x + DOCUMENTS.w / 2 + BOOKS[book].out + 0.3, DOCUMENTS.y + 0.1, z);
  }

  private drawQuestion(c: CanvasRenderingContext2D, at: { x: number; y: number }, view: View): void {
    drawDot(c, at, this.look.surface, Math.max(5.5, view.unit * 0.27));
    drawDot(c, at, this.look.accent, Math.max(3.8, view.unit * 0.19));
  }

  private drawPage(c: CanvasRenderingContext2D, at: { x: number; y: number }, view: View, on: boolean): void {
    const [wide, high] = on ? [view.unit * 0.25, view.unit * 0.33] : [view.unit * 0.17, view.unit * 0.22];
    c.beginPath();
    c.roundRect(at.x - wide / 2, at.y - high / 2, wide, high, view.unit * 0.045);
    c.fillStyle = on ? this.look.accent : this.look.surface;
    c.fill();
    c.lineWidth = Math.max(0.75, view.unit * 0.025);
    c.strokeStyle = on ? this.look.accent : this.paints.pageEdge;
    c.stroke();
  }

  private drawBooks(c: CanvasRenderingContext2D, view: View): void {
    const source = this.withSearch && this.now === "showing" ? this.near[0].book : -1;
    let z = 0;
    BOOKS.forEach(({ out, thick, paint }, index) => {
      const rise = this.risen(index * 0.6);
      if (rise <= 0) return;
      const pulled = index === source ? 0.3 * smooth(Math.min(1, Math.max(0, (this.done("showing") * PARTS[5][1] - 600) / 400))) : 0;
      const book = { ...DOCUMENTS, x: DOCUMENTS.x + out + pulled, y: DOCUMENTS.y - out };
      const from = z + (1 - rise) * 1.2;
      drawBlock(c, view, book, from, from + thick - 0.05, index === source ? this.paints.mine : this.paints[paint]);
      z += thick;
    });
    if (this.snowy && this.risen(4) >= 1) this.drawSnow(c, view, { ...DOCUMENTS, x: DOCUMENTS.x + 0.04, y: DOCUMENTS.y - 0.04 }, z - 0.05);
  }

  private drawSearch(c: CanvasRenderingContext2D, view: View): void {
    const rise = this.risen(4);
    if (rise <= 0) return;
    const off = !this.withSearch;
    const floor = SEARCH_HEIGHT * rise;
    drawBlock(c, view, SEARCH, 0, floor, off ? this.paints.off : this.paints.search);
    const looking = this.now === "searching" ? smooth(Math.min(1, this.done("searching") * 1.7)) : 0;
    const lit = this.withSearch && (this.now === "searching" || (this.still && this.part > 0)) ? this.near : [];
    c.globalAlpha = off ? 0.35 : 1;
    PAGES.forEach((page, index) => {
      const bob = this.still ? 0 : Math.sin(this.age / 900 + index * 1.7) * 0.035;
      // Switched off, the pages lie on the floor.
      const z = floor + (off ? 0.08 : page.z + bob) * rise;
      const on = lit.includes(page) && looking > 0.35;
      const at = view.at(page.x, page.y, z);
      if (!off) {
        const foot = view.at(page.x, page.y, floor);
        c.strokeStyle = on ? this.look.accent : this.paints.pageEdge;
        c.globalAlpha = on ? 0.55 : 0.35;
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(at.x, at.y);
        c.lineTo(foot.x, foot.y);
        c.stroke();
        c.globalAlpha = 1;
      }
      this.drawPage(c, at, view, on);
    });
    c.globalAlpha = 1;
    if (!looking || !this.withSearch || this.still) return;
    const middle = this.near.reduce((sum, { x, y, z }) => ({ x: sum.x + x / 4, y: sum.y + y / 4, z: sum.z + z / 4 }), { x: 0, y: 0, z: 0 });
    const from = view.at(middle.x, middle.y, floor + middle.z);
    c.strokeStyle = this.look.accent;
    c.lineWidth = Math.max(1, view.unit * 0.055);
    for (const { x, y, z } of this.near) {
      const to = view.at(x, y, floor + z);
      c.beginPath();
      c.moveTo(from.x, from.y);
      c.lineTo(from.x + (to.x - from.x) * looking, from.y + (to.y - from.y) * looking);
      c.stroke();
    }
    this.drawQuestion(c, from, view);
  }

  private drawModel(c: CanvasRenderingContext2D, view: View): void {
    const rise = this.risen(5);
    if (rise <= 0) return;
    const thinking = this.now === "thinking" || this.now === "answering";
    const breath = thinking && !this.still ? Math.sin(this.age / 210) * 0.03 : 0;
    const height = (MODEL_HEIGHT + breath) * rise;
    drawBlock(c, view, MODEL, 0, height, this.paints.model);
    const front = MODEL.y + MODEL.d / 2;
    const right = MODEL.x + MODEL.w / 2;
    for (let light = 0; light < 50; light++) {
      const across = 0.34 + (light % 5) * 0.255;
      const z = ((0.24 + Math.floor((light % 25) / 5) * 0.19) / MODEL_HEIGHT) * height;
      const at = light < 25 ? view.at(MODEL.x - MODEL.w / 2 + across, front, z) : view.at(right, front - across, z);
      const beat = Math.sin(this.age / 170 + light * 2.3) * Math.sin(this.age / 390 + light * 1.1);
      c.globalAlpha = thinking && !this.still && beat > 0.1 ? 0.95 : 0.28;
      drawDot(c, at, this.look.surface, view.unit * 0.055);
    }
    c.globalAlpha = 1;
    // A ring on top closes while it thinks.
    const top = view.at(MODEL.x, MODEL.y, height);
    c.lineCap = "round";
    c.lineWidth = Math.max(2, view.unit * 0.13);
    for (const [share, color] of [[1, this.paints.pen], [this.done("thinking"), this.look.surface]] as const) {
      if (share <= 0) continue;
      c.beginPath();
      c.ellipse(top.x, top.y, view.unit * 0.66, view.unit * 0.38, 0, -Math.PI / 2, -Math.PI / 2 + share * Math.PI * 2);
      c.strokeStyle = color;
      c.stroke();
    }
  }

  private drawPhone(c: CanvasRenderingContext2D, view: View): void {
    const rise = this.risen(3);
    if (rise <= 0) return;
    const height = PHONE_HEIGHT * rise;
    drawBlock(c, view, PHONE, 0, height, this.paints.mine);
    this.drawScreen(c, view, PHONE, height, this.look.surface);
    this.drawLines(c, view, PHONE, height - 0.5, [0.5, 0.34], this.look.accent);
  }

  /** The answer gets written line by line. With the search on, it ends with its source. */
  private drawAnswer(c: CanvasRenderingContext2D, view: View): void {
    const rise = this.risen(6);
    if (rise <= 0) return;
    const height = ANSWER_HEIGHT * rise;
    drawBlock(c, view, ANSWER, 0, height, this.paints.phone);
    this.drawScreen(c, view, ANSWER, height, this.look.surface);
    const written = this.done("answering") * 4;
    const lines = [1.3, 1.1, 1.3, 0.8].map((long, line) => long * Math.min(1, Math.max(0, written - line)));
    this.drawLines(c, view, ANSWER, height - 0.36, lines, this.look.mid, 0.27);
    if (written < 4) return;
    // The last strip: where it came from, or a question mark's worth of nothing.
    const x = ANSWER.x + ANSWER.w / 2;
    const [near, far] = [ANSWER.y + ANSWER.d / 2 - 0.2, ANSWER.y - ANSWER.d / 2 + (this.withSearch ? 0.45 : 0.2)];
    const corners = [view.at(x, near, 0.3), view.at(x, far, 0.3), view.at(x, far, 0.56), view.at(x, near, 0.56)];
    c.beginPath();
    corners.forEach((corner, index) => (index === 0 ? c.moveTo(corner.x, corner.y) : c.lineTo(corner.x, corner.y)));
    c.closePath();
    if (this.withSearch) {
      c.fillStyle = this.look.accent;
      c.fill();
      return;
    }
    c.setLineDash([view.unit * 0.13, view.unit * 0.1]);
    c.lineWidth = Math.max(1.3, view.unit * 0.05);
    c.strokeStyle = this.look.warn;
    c.stroke();
    c.setLineDash([]);
  }
}
