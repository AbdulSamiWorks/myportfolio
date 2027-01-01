import { blend, drawDot, smooth, type Point } from "../shared/draw.ts";
import { drawBlock, tracePlane, type Block, type View } from "../world/iso.ts";
import type { Track } from "../world/track.ts";
import { RISE, World, type Name, type Thing } from "../world/world.ts";
import {
  CACHE,
  CACHE_HEIGHT,
  CELLS,
  CROWD,
  HUB,
  HUB_HEIGHT,
  landingAmong,
  landingOf,
  LINE,
  MINE,
  MINE_HEIGHT,
  MODEL,
  MODEL_HEIGHT,
  MY_PHONE,
  PAGES_IN_SPACE,
  PAVED,
  PENS,
  PHONE_HEIGHT,
  PHONES,
  PLATE,
  ROADS,
  ROWS,
  SEARCH,
  SEARCH_HEIGHT,
  SERVER_DOWN_HEIGHT,
  SERVER_HEIGHT,
  SERVERS,
  SHAPE,
  type Landing,
} from "./plan.ts";
import { progressOf, RESTART, type Outcome, type Question, type Simulation, type Stage } from "./simulation.ts";

export interface Report {
  typical: number;
  lost: number;
  up: boolean[];
  cacheOn: boolean;
  rushing: boolean;
  /** Where the visitor's own question is right now. */
  mine: { id: number; stage: Stage; server: number } | null;
  /** What became of the last one. */
  outcome: Outcome | null;
}

/** So there is traffic in the first second, and the cache knows something. */
const HEAD_START = 40_000;
const REPORT_EVERY = 160;
/** How long a puff of smoke lasts. */
const SMOKE = 1500;

/** Where a question is on the screen right now. It glides, so it never jumps. */
interface Shown extends Point {
  trail: Point[];
}

interface Puff extends Point {
  z: number;
  age: number;
  size: number;
}

/** Draws the live system, and glides everything to where the simulation says it is. */
export class ScenePainter extends World {
  /** What the search really found for the visitor's questions, by topic. */
  private readonly landings = new Map<number, Landing>();
  private readonly shown = new Map<number, Shown>();
  private readonly heights = SERVERS.map(() => SERVER_HEIGHT);
  private readonly wasUp = SERVERS.map(() => true);
  private cacheHeight = CACHE_HEIGHT;
  private puffs: Puff[] = [];
  private arrow = 0;
  private arrowTo = 0;
  private sinceReport = 0;
  private answeredAt = -Infinity;
  protected readonly names = NAMES;

  constructor(
    canvas: HTMLCanvasElement,
    private readonly simulation: Simulation,
    still: boolean,
    private readonly report: (report: Report) => void,
  ) {
    super(canvas, SHAPE, still);
    for (let time = 0; time < HEAD_START; time += 40) simulation.step(40);
  }

  /** The visitor's question lights up the answers that the search found for it. */
  teach(topic: number, found: string[]): void {
    const landing = landingAmong(found);
    if (landing) this.landings.set(topic, landing);
  }

  /** Something was switched. Show it at once, even while paused. */
  changed(): void {
    this.tell();
    this.draw();
  }

  protected step(passed: number): void {
    this.simulation.step(passed);
    if (!this.still) this.move(passed);
    this.sinceReport += passed;
    if (this.sinceReport > REPORT_EVERY) this.tell();
  }

  private tell(): void {
    this.sinceReport = 0;
    const { simulation } = this;
    const mine = simulation.questions.find((question) => question.mine && question.stage !== "lost");
    this.report({
      typical: simulation.waits().typical,
      lost: simulation.lost,
      up: simulation.servers.map(({ up }) => up),
      cacheOn: simulation.cacheOn,
      rushing: simulation.rushing,
      mine: mine ? { id: mine.id, stage: mine.stage, server: mine.server } : null,
      outcome: simulation.outcome,
    });
  }

  // ---- What moves --------------------------------------------------------------

  private move(passed: number): void {
    const near = (time: number) => 1 - Math.exp(-passed / time);
    const { simulation } = this;

    simulation.servers.forEach(({ up }, index) => {
      const wanted = up ? SERVER_HEIGHT : SERVER_DOWN_HEIGHT;
      this.heights[index] += (wanted - this.heights[index]) * near(up ? 260 : 110);
      if (this.wasUp[index] && !up) this.smoke(SERVERS[index]);
      this.wasUp[index] = up;
    });
    this.cacheHeight += ((simulation.cacheOn ? CACHE_HEIGHT : 0.06) - this.cacheHeight) * near(160);

    for (const puff of this.puffs) {
      puff.age += passed;
      puff.z += passed * 0.0011;
      puff.x -= passed * 0.00018;
    }
    this.puffs = this.puffs.filter(({ age }) => age < SMOKE);

    const target = this.targets();
    const glide = near(45);
    for (const question of simulation.questions) {
      const to = target(question);
      if (!to) {
        this.shown.delete(question.id);
        continue;
      }
      const at = this.shown.get(question.id);
      if (!at) {
        this.shown.set(question.id, { ...to, trail: [] });
        continue;
      }
      if (question.mine) {
        at.trail.push({ x: at.x, y: at.y });
        if (at.trail.length > 26) at.trail.shift();
      }
      at.x += (to.x - at.x) * glide;
      at.y += (to.y - at.y) * glide;
      if (question.stage === "sent") this.arrowTo = Math.atan2(SERVERS[question.server].y - HUB.y, SERVERS[question.server].x - HUB.x);
      if (question.mine && question.stage === "answering" && progressOf(question) > 0.9) this.answeredAt = simulation.clock;
    }
    for (const id of this.shown.keys()) {
      if (!simulation.questions.some((question) => question.id === id)) this.shown.delete(id);
    }
    this.arrow += (this.arrowTo - this.arrow) * near(70);
  }

  private smoke(server: Block): void {
    for (let puff = 0; puff < 9; puff++) {
      const turn = puff * 2.4;
      this.puffs.push({
        x: server.x + Math.cos(turn) * 0.45,
        y: server.y + Math.sin(turn) * 0.45,
        z: 0.5 + (puff % 3) * 0.35,
        age: -puff * 55,
        size: 0.24 + (puff % 4) * 0.07,
      });
    }
  }

  /** Says for each question where it should be. Hidden ones are inside something. */
  private targets(): (question: Question) => Point | null {
    let inCrowd = 0;
    let inLine = 0;
    return (question) => {
      const { stage, server, lane, mine, remembered } = question;
      const person = mine ? MY_PHONE : Math.min(PHONES.length - 1, Math.floor(((lane + 1) / 2) * PHONES.length));
      const on = (road: Track) => road.at(smooth(progressOf(question)));
      switch (stage) {
        case "arriving":
          return on(ROADS.arriving[person]);
        case "queued":
          return CROWD[Math.min(inCrowd++, CROWD.length - 1)];
        case "sent":
          return on(ROADS.sent[server]);
        case "asking":
          return on(ROADS.asking[server]);
        case "missing":
          return on(ROADS.missing);
        case "found":
          return on(ROADS.found);
        case "waiting":
          return LINE[Math.min(inLine++, LINE.length - 1)];
        case "returning":
          return on((remembered ? ROADS.fromCache : ROADS.fromModel)[server]);
        case "answering":
          return on(ROADS.answering[server][person]);
        case "bounced":
          return on(ROADS.bounced[server]);
        case "lost":
          return on(ROADS.leaving[person]);
        default:
          return null;
      }
    };
  }

  // ---- Drawing -----------------------------------------------------------------

  protected drawGround(c: CanvasRenderingContext2D, view: View): void {
    this.pave(c, view, PAVED);
    this.shade(c, view, [...SERVERS, MODEL, CACHE, HUB, SEARCH]);
  }

  protected things(c: CanvasRenderingContext2D, view: View): Thing[] {
    const things: Thing[] = [
      [HUB.x + HUB.y, () => this.drawHub(c, view)],
      ...SERVERS.map((server, index): Thing => [server.x + server.y, () => this.drawServer(c, view, server, index)]),
      [CACHE.x + CACHE.y, () => this.drawCache(c, view)],
      [SEARCH.x + SEARCH.y, () => this.drawSearch(c, view)],
      [MODEL.x + MODEL.y, () => this.drawModel(c, view)],
      ...PHONES.map((phone, index): Thing => [phone.x + phone.y, () => this.drawPhone(c, view, phone, index)]),
      [MINE.x + MINE.y, () => this.drawMine(c, view)],
    ];
    if (this.still || this.age < RISE) return things;
    for (const question of this.simulation.questions) {
      const at = this.shown.get(question.id);
      // The visitor's own question is never hidden behind something.
      if (at) things.push([question.mine ? Infinity : at.x + at.y, () => this.drawQuestion(c, view, question, at)]);
    }
    return things;
  }

  protected drawAbove(c: CanvasRenderingContext2D, view: View): void {
    for (const { x, y, z, age, size } of this.puffs) {
      if (age < 0) continue;
      const t = age / SMOKE;
      c.globalAlpha = (1 - t) * 0.5;
      drawDot(c, view.at(x, y, z), this.look.soft, view.unit * size * (0.7 + t * 1.6));
    }
    // The load balancer's name has no room next to it, so a thin line leads there.
    const [from, to] = [view.at(NAMES[1][1], NAMES[1][2]), view.at(HUB.x - 0.1, HUB.y + 0.75)];
    c.globalAlpha = Math.max(0, Math.min(1, this.risen(4))) * 0.45;
    c.beginPath();
    c.moveTo(from.x, from.y);
    c.lineTo(to.x, to.y);
    c.strokeStyle = this.look.soft;
    c.lineWidth = 1;
    c.stroke();
    c.globalAlpha = 1;
  }

  private drawQuestion(c: CanvasRenderingContext2D, view: View, question: Question, at: Shown): void {
    const { stage, mine } = question;
    const color = this.look[COLORS[stage] ?? (mine ? "accent" : "ink")];
    const size = view.unit * 0.13;
    const place = view.at(at.x, at.y, 0.12);
    c.globalAlpha = stage === "lost" ? 1 - progressOf(question) : Math.min(1, (this.age - RISE) / 400);
    if (!mine) {
      drawDot(c, place, color, Math.max(2.3, size));
      c.globalAlpha = 1;
      return;
    }
    // The visitor's own question leaves a trail, so it is easy to follow.
    c.lineCap = "butt";
    c.strokeStyle = color;
    at.trail.forEach((point, index) => {
      if (index === 0) return;
      const [from, to] = [at.trail[index - 1], point].map(({ x, y }) => view.at(x, y, 0.12));
      c.globalAlpha = (index / at.trail.length) * 0.55;
      c.lineWidth = size * 1.5 * (index / at.trail.length);
      c.beginPath();
      c.moveTo(from.x, from.y);
      c.lineTo(to.x, to.y);
      c.stroke();
    });
    c.globalAlpha = 1;
    drawDot(c, place, this.look.surface, Math.max(5.2, size * 2.15));
    drawDot(c, place, color, Math.max(3.6, size * 1.5));
  }

  private drawHub(c: CanvasRenderingContext2D, view: View): void {
    const rise = this.risen(1);
    if (rise <= 0) return;
    const height = HUB_HEIGHT * rise;
    drawBlock(c, view, HUB, 0, height, this.paints.plain);
    tracePlane(c, view, { ...HUB, w: 0.92, d: 0.92, r: 0.46 }, height);
    c.fillStyle = this.look.tint;
    c.fill();
    // The arrow points at the server that got the last question.
    const tip = (far: number, turn = 0) =>
      view.at(HUB.x + Math.cos(this.arrow + turn) * far, HUB.y + Math.sin(this.arrow + turn) * far, height);
    const points = [tip(0.4), tip(0.3, 2.5), tip(0.1, Math.PI), tip(0.3, -2.5)];
    c.beginPath();
    points.forEach(({ x, y }, index) => (index === 0 ? c.moveTo(x, y) : c.lineTo(x, y)));
    c.closePath();
    c.fillStyle = this.look.accent;
    c.fill();
  }

  private drawServer(c: CanvasRenderingContext2D, view: View, server: Block, index: number): void {
    const rise = this.risen(2 + index);
    if (rise <= 0) return;
    const state = this.simulation.servers[index];
    const height = this.heights[index] * rise;
    drawBlock(c, view, server, 0, height, state.up ? this.paints.server : this.paints.off);

    // One row for each question it can hold. A taken one lights up.
    const busy = this.simulation.busy(index);
    const back = 1 - (state.backAt - this.simulation.clock) / RESTART;
    const inset = 0.25;
    c.lineCap = "round";
    c.lineWidth = Math.max(2, view.unit * 0.115);
    ROWS.forEach((row, place) => {
      const z = (row / SERVER_HEIGHT) * height;
      if (height < SERVER_HEIGHT * 0.6) return;
      const from = view.at(server.x - server.w / 2 + inset, server.y + server.d / 2, z);
      const to = view.at(server.x + server.w / 2 - inset, server.y + server.d / 2, z);
      c.strokeStyle = place < busy ? this.look.accent : this.paints.slot;
      c.beginPath();
      c.moveTo(from.x, from.y);
      c.lineTo(to.x, to.y);
      c.stroke();
    });
    if (state.up && this.snowy) this.drawSnow(c, view, server, height);
    if (state.up) return;

    // While it restarts, a ring on top fills up.
    const middle = view.at(server.x, server.y, height);
    c.lineWidth = Math.max(2, view.unit * 0.12);
    for (const [share, color] of [[1, this.look.line], [back, this.look.accent]] as const) {
      c.beginPath();
      c.ellipse(middle.x, middle.y, view.unit * 0.55, view.unit * 0.32, 0, -Math.PI / 2, -Math.PI / 2 + share * Math.PI * 2);
      c.strokeStyle = color;
      c.stroke();
    }
  }

  private drawCache(c: CanvasRenderingContext2D, view: View): void {
    const rise = this.risen(7);
    if (rise <= 0) return;
    const height = Math.max(0.02, this.cacheHeight * rise);
    const { cells, clock, cacheOn } = this.simulation;
    drawBlock(c, view, CACHE, 0, height, this.paints.cache);
    CELLS.forEach((cell, index) => {
      const known = cells[index];
      tracePlane(c, view, cell, height);
      const fresh = known ? Math.max(0, 1 - (clock - known.usedAt) / 700) : 0;
      c.fillStyle = !cacheOn || !known ? this.paints.emptyCell : blend(this.paints.cell, this.look.accent, fresh);
      c.fill();
    });
  }

  private drawSearch(c: CanvasRenderingContext2D, view: View): void {
    const rise = this.risen(5);
    if (rise <= 0) return;
    const floor = SEARCH_HEIGHT * rise;
    drawBlock(c, view, SEARCH, 0, floor, this.paints.search);

    const searches = this.simulation.questions
      .filter(({ stage }) => stage === "searching")
      .map((question) => ({ question, landing: this.landings.get(question.topic) ?? landingOf(question.topic) }));
    const lit = new Set(searches.flatMap(({ landing }) => landing.pages));

    c.globalAlpha = 0.13;
    for (const { x, y } of PAGES_IN_SPACE) {
      const foot = view.at(x, y, floor);
      c.beginPath();
      c.ellipse(foot.x, foot.y, view.unit * 0.075, view.unit * 0.044, 0, 0, Math.PI * 2);
      c.fillStyle = this.look.ink;
      c.fill();
    }
    c.globalAlpha = 1;
    PAGES_IN_SPACE.forEach((page, index) => {
      const on = lit.has(page);
      const bob = this.still ? 0 : Math.sin(this.age / 900 + index * 1.7) * 0.03;
      const at = view.at(page.x, page.y, floor + (page.z + bob) * rise);
      const [wide, high] = on ? [view.unit * 0.21, view.unit * 0.28] : [view.unit * 0.135, view.unit * 0.175];
      if (on) {
        const foot = view.at(page.x, page.y, floor);
        c.strokeStyle = this.look.accent;
        c.lineWidth = 1;
        c.globalAlpha = 0.5;
        c.beginPath();
        c.moveTo(at.x, at.y);
        c.lineTo(foot.x, foot.y);
        c.stroke();
        c.globalAlpha = 1;
      }
      c.beginPath();
      c.roundRect(at.x - wide / 2, at.y - high / 2, wide, high, view.unit * 0.04);
      c.fillStyle = on ? this.look.accent : this.look.surface;
      c.fill();
      c.lineWidth = Math.max(0.75, view.unit * 0.025);
      c.strokeStyle = on ? this.look.accent : this.paints.pageEdge;
      c.stroke();
    });

    for (const { question, landing } of searches) {
      const reach = smooth(progressOf(question) * 1.8);
      const from = view.at(landing.x, landing.y, SEARCH_HEIGHT + landing.z);
      c.strokeStyle = this.look.accent;
      c.lineWidth = Math.max(1, view.unit * 0.05);
      for (const { x, y, z } of landing.pages) {
        const to = view.at(x, y, SEARCH_HEIGHT + z);
        c.beginPath();
        c.moveTo(from.x, from.y);
        c.lineTo(from.x + (to.x - from.x) * reach, from.y + (to.y - from.y) * reach);
        c.stroke();
      }
      drawDot(c, from, this.look.surface, view.unit * (question.mine ? 0.25 : 0.2));
      drawDot(c, from, question.mine ? this.look.accent : this.look.ink, view.unit * (question.mine ? 0.17 : 0.13));
    }
  }

  private drawModel(c: CanvasRenderingContext2D, view: View): void {
    const rise = this.risen(6);
    if (rise <= 0) return;
    const writing = this.simulation.questions.filter(({ stage }) => stage === "thinking");
    const breath = this.still ? 0 : Math.sin(this.age / 260) * 0.012 * writing.length;
    const height = (MODEL_HEIGHT + breath) * rise;
    drawBlock(c, view, MODEL, 0, height, this.paints.model);

    // Small lights on both sides. The more it writes, the more of them are on.
    const [left, front] = [MODEL.x - MODEL.w / 2, MODEL.y + MODEL.d / 2];
    const right = MODEL.x + MODEL.w / 2;
    const size = view.unit * 0.05;
    for (let light = 0; light < 50; light++) {
      const column = light % 5;
      const row = Math.floor((light % 25) / 5);
      const across = 0.38 + column * 0.26;
      const z = ((0.24 + row * 0.19) / MODEL_HEIGHT) * height;
      const at = light < 25 ? view.at(left + across, front, z) : view.at(right, front - across, z);
      const beat = Math.sin(this.age / 190 + light * 2.3 + row) * Math.sin(this.age / 410 + light * 1.1);
      const on = writing.length > 0 && beat > 0.55 - writing.length * 0.13;
      c.globalAlpha = on ? 0.95 : 0.28;
      drawDot(c, at, this.look.surface, size);
    }
    c.globalAlpha = 1;

    PENS.forEach((pen, index) => {
      const question = writing[index];
      tracePlane(c, view, pen, height);
      c.fillStyle = this.paints.pen;
      c.fill();
      if (!question) return;
      // An answer fills its place as it gets written.
      const share = progressOf(question);
      tracePlane(c, view, { ...pen, w: pen.w * (0.3 + share * 0.7), d: pen.d * (0.3 + share * 0.7), r: pen.r * (0.3 + share * 0.7) }, height);
      c.fillStyle = this.look.surface;
      c.fill();
      if (!question.mine) return;
      tracePlane(c, view, { ...pen, w: 0.44, d: 0.44, r: 0.22 }, height);
      c.strokeStyle = this.look.surface;
      c.lineWidth = Math.max(1.5, view.unit * 0.06);
      c.stroke();
    });
  }

  private drawPhone(c: CanvasRenderingContext2D, view: View, phone: Block, index: number): void {
    const rise = this.risen(index * 0.6);
    if (rise <= 0) return;
    drawBlock(c, view, phone, 0, PHONE_HEIGHT * rise, this.paints.phone);
    this.drawScreen(c, view, phone, PHONE_HEIGHT * rise, this.look.tint);
  }

  /** The visitor's own phone. Its screen turns green when the answer arrives. */
  private drawMine(c: CanvasRenderingContext2D, view: View): void {
    const rise = this.risen(2.4);
    if (rise <= 0) return;
    const height = MINE_HEIGHT * rise;
    drawBlock(c, view, MINE, 0, height, this.paints.mine);
    const glow = Math.max(0, 1 - (this.simulation.clock - this.answeredAt) / 2200);
    this.drawScreen(c, view, MINE, height, blend(this.look.surface, this.look.good, glow * 0.8));
    this.drawLines(c, view, MINE, height - 0.42, [0.5, 0.36, 0.44], glow > 0.3 ? this.look.surface : this.look.mid);
  }
}

/** Names stand on the front edges of the plate, at the end of the row they belong to. */
const [RIGHT_EDGE, LEFT_EDGE] = [PLATE.x + PLATE.w / 2, PLATE.y + PLATE.d / 2];
const NAMES: Name[] = [
  ["You", MINE.x, MINE.y, MINE_HEIGHT + 0.62, 2],
  ["Load balancer", 2.2, 6.3, 0, 1],
  ["Servers", SERVERS[2].x, LEFT_EDGE, 0, 2],
  ["Search", RIGHT_EDGE - 0.2, SEARCH.y + 0.2, 0, 5],
  ["AI model", RIGHT_EDGE, MODEL.y, 0, 6],
  ["Cache", RIGHT_EDGE, CACHE.y, 0, 7],
];

const COLORS: Partial<Record<Stage, "good" | "warn">> = {
  returning: "good",
  answering: "good",
  bounced: "warn",
  lost: "warn",
};
