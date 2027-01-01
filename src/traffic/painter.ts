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
  type Point,
} from "../shared/draw.ts";
import {
  CACHE_SIZE,
  DATABASE_SLOTS,
  progressOf,
  RESTART,
  SERVER_COUNT,
  SERVER_SLOTS,
  SLOWDOWN,
  type Request,
  type Simulation,
  type Stage,
} from "./simulation.ts";

export interface Layout {
  width: number;
  height: number;
  narrow: boolean;
  door: Box;
  servers: Box[];
  cache: Box;
  database: Box;
  chart: Box;
}

/** Below this width the picture uses its small sizes. index.css switches at the same width. */
export const NARROW = 440;

/** Shoppers come in at the top. Down the page: balancer, servers, memory, chart. */
export function layoutFor(width: number): Layout {
  const narrow = width < NARROW;
  const gap = narrow ? 10 : 22;
  const road = narrow ? 30 : 36;
  const door = {
    x: Math.round(width / 2 - (narrow ? 62 : 84)),
    y: narrow ? 42 : 46,
    width: narrow ? 124 : 168,
    height: narrow ? 30 : 34,
  };
  const serverWidth = Math.floor((width - gap * (SERVER_COUNT - 1)) / SERVER_COUNT);
  const servers = Array.from({ length: SERVER_COUNT }, (_, index) => ({
    x: index * (serverWidth + gap),
    y: door.y + door.height + road,
    width: serverWidth,
    height: narrow ? 52 : 62,
  }));
  const storesAt = servers[0].y + servers[0].height + road;
  const storeHeight = narrow ? 52 : 60;
  const cacheWidth = Math.round((width - gap) * 0.58);
  const chartAt = storesAt + storeHeight + (narrow ? 30 : 34);
  const chartHeight = narrow ? 48 : 54;
  return {
    width,
    height: chartAt + chartHeight + 4,
    narrow,
    door,
    servers,
    cache: { x: 0, y: storesAt, width: cacheWidth, height: storeHeight },
    database: { x: cacheWidth + gap, y: storesAt, width: width - cacheWidth - gap, height: storeHeight },
    chart: { x: 0, y: chartAt, width, height: chartHeight },
  };
}

export interface Report {
  typical: number;
  slowest: number;
  lost: number;
  up: boolean[];
  cacheOn: boolean;
  rushing: boolean;
}

/** One column of the chart covers this much of the app's time. */
const COLUMN = 20;
/** The chart's full height stands for this many milliseconds. Above TOO_SLOW it turns red. */
const CHART_TOP = 700;
const TOO_SLOW = 420;
const MOST_COLUMNS = 240;
/** So there is something to see in the first second. */
const HEAD_START = 300;
const CROWD_ROWS = 3;

export class TrafficPainter {
  private readonly canvas: HTMLCanvasElement;
  private readonly context: CanvasRenderingContext2D;
  private readonly simulation: Simulation;
  private readonly report: (report: Report) => void;
  private readonly still: boolean;
  private layout: Layout = layoutFor(540);
  private columns: { wait: number; lost: boolean }[] = [];
  private sinceColumn = 0;
  private lostBefore = 0;
  private frame = 0;
  private timer = 0;
  private last = 0;
  private look: Look = readLook();
  private readonly forgetLook: () => void;

  constructor(
    canvas: HTMLCanvasElement,
    simulation: Simulation,
    still: boolean,
    report: (report: Report) => void,
  ) {
    this.canvas = canvas;
    this.context = canvas.getContext("2d")!;
    this.simulation = simulation;
    this.still = still;
    this.report = report;
    for (let time = 0; time < HEAD_START; time += 2) this.advance(2);
    this.forgetLook = whenLookChanges(() => {
      this.look = readLook();
      this.draw();
    });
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
    this.draw();
  }

  play(): void {
    if (this.frame !== 0 || this.timer !== 0) return;
    if (this.still) {
      // Less motion: the numbers change twice a second and nothing travels.
      this.timer = window.setInterval(() => {
        for (let part = 0; part < 20; part++) this.advance(500 / SLOWDOWN / 20);
        this.draw();
      }, 500);
      return;
    }
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  pause(): void {
    cancelAnimationFrame(this.frame);
    window.clearInterval(this.timer);
    this.frame = 0;
    this.timer = 0;
  }

  /** Something was switched. Show it at once, even while paused. */
  changed(): void {
    this.tell();
    this.draw();
  }

  private tick = (now: number): void => {
    this.frame = requestAnimationFrame(this.tick);
    const seconds = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.advance((seconds * 1000) / SLOWDOWN);
    this.draw();
  };

  private advance(milliseconds: number): void {
    this.simulation.step(milliseconds);
    this.sinceColumn += milliseconds;
    if (this.sinceColumn < COLUMN) return;
    this.sinceColumn -= COLUMN;
    const wait = this.simulation.waitNow() ?? 0;
    this.columns.push({ wait, lost: this.simulation.lost > this.lostBefore });
    this.lostBefore = this.simulation.lost;
    if (this.columns.length > MOST_COLUMNS) this.columns.shift();
    this.tell();
  }

  private tell(): void {
    const { simulation } = this;
    this.report({
      ...simulation.waits(),
      lost: simulation.lost,
      up: simulation.servers.map((server) => server.up),
      cacheOn: simulation.cacheOn,
      rushing: simulation.rushing,
    });
  }

  // ---- Drawing --------------------------------------------------------------

  private draw(): void {
    const c = this.context;
    c.clearRect(0, 0, this.layout.width, this.layout.height);
    this.drawRoads(c);
    if (!this.still) this.drawTravellers(c);
    this.drawDoor(c);
    this.layout.servers.forEach((_, index) => this.drawServer(c, index));
    this.drawCache(c);
    this.drawDatabase(c);
    this.drawChart(c);
  }

  /** The crossings between the rows, where every road turns. */
  private crossing(row: "upper" | "lower"): number {
    const { door, servers, cache } = this.layout;
    return row === "upper"
      ? (door.y + door.height + servers[0].y) / 2
      : (servers[0].y + servers[0].height + cache.y) / 2;
  }

  private drawRoads(c: CanvasRenderingContext2D): void {
    const { door, servers, cache, database } = this.layout;
    const upper = this.crossing("upper");
    const lower = this.crossing("lower");
    const first = centre(servers[0]).x;
    const last = centre(servers[SERVER_COUNT - 1]).x;
    c.beginPath();
    c.moveTo(centre(door).x, door.y + door.height);
    c.lineTo(centre(door).x, upper);
    c.moveTo(first, upper);
    c.lineTo(last, upper);
    c.moveTo(first, lower);
    c.lineTo(last, lower);
    for (const server of servers) {
      c.moveTo(centre(server).x, upper);
      c.lineTo(centre(server).x, server.y);
      c.moveTo(centre(server).x, server.y + server.height);
      c.lineTo(centre(server).x, lower);
    }
    for (const store of [cache, database]) {
      c.moveTo(centre(store).x, lower);
      c.lineTo(centre(store).x, store.y);
    }
    c.lineWidth = 1;
    c.globalAlpha = 0.45;
    c.strokeStyle = this.look.soft;
    c.stroke();
    c.globalAlpha = 1;
  }

  /** Dark is a question on its way in. Green is the answer. Red is an error. */
  private drawTravellers(c: CanvasRenderingContext2D): void {
    for (const request of this.simulation.requests) {
      const road = this.roadOf(request);
      if (!road) continue;
      const color = this.look[COLORS[request.stage] ?? "ink"];
      drawDot(c, along(road, smooth(progressOf(request))), color, this.layout.narrow ? 2.8 : 3.3);
    }
  }

  /** Every road has two lanes: questions keep to one side and answers to the other. */
  private roadOf({ stage, server, lane, remembered }: Request): Point[] | null {
    const { door, servers, cache, database, width, narrow } = this.layout;
    const side = narrow ? 3 : 3.5;
    const middle = centre(door).x;
    const upper = this.crossing("upper");
    const lower = this.crossing("lower");
    const outside = { x: middle + lane * width * 0.46, y: -12 };
    const atDoor = { x: middle + lane * door.width * 0.42, y: door.y };
    const box = server >= 0 ? servers[server] : null;
    const serverX = box ? centre(box).x : 0;

    const down = (from: number, top: number, crossing: number, to: number, bottom: number) => [
      { x: from + side, y: top },
      { x: from + side, y: crossing - side },
      { x: to + side, y: crossing - side },
      { x: to + side, y: bottom },
    ];
    const up = (from: number, bottom: number, crossing: number, to: number, top: number) => [
      { x: from - side, y: bottom },
      { x: from - side, y: crossing + side },
      { x: to - side, y: crossing + side },
      { x: to - side, y: top },
    ];

    switch (stage) {
      case "arriving":
        return [outside, atDoor];
      case "sent":
        return box && down(middle, door.y + door.height, upper, serverX, box.y);
      case "bounced":
        return box && up(serverX, box.y, upper, middle, door.y + door.height);
      case "asking":
        return box && down(serverX, box.y + box.height, lower, centre(cache).x, cache.y);
      case "missing":
        return [
          { x: centre(cache).x + side, y: cache.y },
          { x: centre(cache).x + side, y: lower + side },
          { x: centre(database).x + side, y: lower + side },
          { x: centre(database).x + side, y: database.y },
        ];
      case "returning": {
        const store = remembered ? cache : database;
        return box && up(centre(store).x, store.y, lower, serverX, box.y + box.height);
      }
      case "answering":
        return box && [...up(serverX, box.y, upper, middle, door.y), atDoor, outside];
      case "lost":
        return [atDoor, outside];
      default:
        return null;
    }
  }

  private drawDoor(c: CanvasRenderingContext2D): void {
    const { door, narrow, width } = this.layout;
    const waiting = this.simulation.count("queued");
    const step = narrow ? 8 : 9;
    const perRow = Math.floor((door.width - 8) / step);
    const shown = Math.min(waiting, perRow * CROWD_ROWS);
    for (let person = 0; person < shown; person++) {
      const column = person % perRow;
      const row = Math.floor(person / perRow);
      const inRow = Math.min(perRow, shown - row * perRow);
      const x = centre(door).x + (column - (inRow - 1) / 2) * step;
      drawDot(c, { x, y: door.y - 7 - row * step }, this.look.ink, narrow ? 2.8 : 3.1);
    }

    drawBox(c, door, 8, this.look.surface, this.look.line);
    c.fillStyle = this.look.ink;
    c.font = font(narrow ? 12 : 13);
    c.textBaseline = "middle";
    c.textAlign = "center";
    c.fillText("Load balancer", centre(door).x, centre(door).y + 1);

    const lineHeight = narrow ? 15 : 17;
    const note = (words: string[], x: number, align: CanvasTextAlign) => {
      c.font = font(narrow ? 12 : 13, 400);
      c.fillStyle = this.look.soft;
      c.textAlign = align;
      words.forEach((text, row) => c.fillText(text, x, centre(door).y + (row - 0.5) * lineHeight + 1));
    };
    note([`${this.simulation.perSecond} shoppers`, "a second"], 0, "left");
    if (waiting > 0) note([`${waiting} waiting`, "outside"], width, "right");
  }

  /** A box with its name on top. Returns the room that is left inside. */
  private drawPart(c: CanvasRenderingContext2D, box: Box, name: string, state: "on" | "full" | "off"): Box {
    const { surface, page, line, warn, ink, soft } = this.look;
    const title = this.layout.narrow ? 21 : 26;
    c.setLineDash(state === "off" ? [4, 4] : []);
    drawBox(c, box, 8, state === "off" ? page : surface, state === "full" ? warn : line);
    c.setLineDash([]);
    c.fillStyle = state === "full" ? warn : state === "off" ? soft : ink;
    c.font = font(this.layout.narrow ? 12 : 13);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(name, centre(box).x, box.y + title / 2 + 2);
    return { x: box.x, y: box.y + title, width: box.width, height: box.height - title - 4 };
  }

  private drawServer(c: CanvasRenderingContext2D, index: number): void {
    const server = this.simulation.servers[index];
    const busy = this.simulation.busy(index);
    const room = this.drawPart(
      c,
      this.layout.servers[index],
      server.up ? `Server ${index + 1}` : "Restarting",
      !server.up ? "off" : busy >= SERVER_SLOTS ? "full" : "on",
    );
    const restarted = 1 - (server.backAt - this.simulation.clock) / RESTART;
    this.drawPlaces(c, room, 4, 2, (place) => {
      if (!server.up) return place < restarted * SERVER_SLOTS ? this.look.soft : null;
      return place < busy ? this.look.accent : null;
    });
  }

  private drawCache(c: CanvasRenderingContext2D): void {
    const { cacheOn, cells, clock } = this.simulation;
    const share = Math.round(this.simulation.rememberedShare() * 100);
    const room = this.drawPart(
      c,
      this.layout.cache,
      cacheOn ? `Cache answers ${share}%` : "Cache is off",
      cacheOn ? "on" : "off",
    );
    this.drawPlaces(c, room, CACHE_SIZE / 2, 2, (place) => {
      const cell = cells[place];
      if (!cell) return null;
      return clock - cell.usedAt < 35 ? this.look.accent : this.look.mid;
    });
  }

  private drawDatabase(c: CanvasRenderingContext2D): void {
    const working = this.simulation.count("querying");
    const inLine = this.simulation.count("waiting");
    const room = this.drawPart(
      c,
      this.layout.database,
      inLine > 0 ? `Database, ${inLine} in line` : "Database",
      inLine >= DATABASE_SLOTS ? "full" : "on",
    );
    this.drawPlaces(c, room, DATABASE_SLOTS, 1, (place) => (place < working ? this.look.accent : null));
  }

  /** Rows of small squares, one for each place that can be taken. */
  private drawPlaces(
    c: CanvasRenderingContext2D,
    room: Box,
    columns: number,
    rows: number,
    color: (place: number) => string | null,
  ): void {
    const gap = columns > 8 ? 3 : 4;
    const size = Math.min(
      this.layout.narrow ? 10 : 12,
      Math.floor((room.width - 14 - gap * (columns - 1)) / columns),
      Math.floor((room.height - 4 - gap * (rows - 1)) / rows),
    );
    const left = room.x + (room.width - columns * size - (columns - 1) * gap) / 2;
    const top = room.y + (room.height - rows * size - (rows - 1) * gap) / 2;
    for (let place = 0; place < columns * rows; place++) {
      const x = left + (place % columns) * (size + gap);
      const y = top + Math.floor(place / columns) * (size + gap);
      const taken = color(place);
      c.beginPath();
      c.roundRect(x, y, size, size, 2.5);
      c.fillStyle = taken ?? this.look.tint;
      c.fill();
    }
  }

  /** How long pages took, newest on the right. */
  private drawChart(c: CanvasRenderingContext2D): void {
    const { chart, narrow } = this.layout;
    const step = narrow ? 4 : 5;
    const bottom = chart.y + chart.height;
    const shown = this.columns.slice(-Math.floor(chart.width / step));
    const left = chart.x + chart.width - shown.length * step;

    c.font = font(narrow ? 12 : 13, 400);
    c.fillStyle = this.look.soft;
    c.textAlign = "left";
    c.textBaseline = "alphabetic";
    c.fillText("How long each page took", 0, chart.y - 6);

    shown.forEach(({ wait, lost }, index) => {
      const tall = lost ? chart.height : Math.min(1, wait / CHART_TOP) * chart.height;
      if (tall < 1) return;
      c.fillStyle = lost || wait > TOO_SLOW ? this.look.warn : this.look.mid;
      c.fillRect(left + index * step, bottom - tall, step - 1.5, tall);
    });
    c.fillStyle = this.look.line;
    c.fillRect(chart.x, bottom, chart.width, 1);
  }
}

const COLORS: Partial<Record<Stage, "good" | "warn">> = {
  returning: "good",
  answering: "good",
  bounced: "warn",
  lost: "warn",
};

/** The point that is `t` of the way along a road, from 0 to 1. */
function along(road: Point[], t: number): Point {
  const lengths = road.slice(1).map((to, index) => Math.hypot(to.x - road[index].x, to.y - road[index].y));
  let left = t * lengths.reduce((sum, length) => sum + length, 0);
  for (let part = 0; part < lengths.length; part++) {
    if (left <= lengths[part] && lengths[part] > 0) return mix(road[part], road[part + 1], left / lengths[part]);
    left -= lengths[part];
  }
  return road[road.length - 1];
}
