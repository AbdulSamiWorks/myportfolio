import { seededRandom } from "../shared/random.ts";

/**
 * A small web app on a busy day: shoppers, a load balancer, three servers, a
 * cache and a database. Every request is followed one by one, so the waits on
 * screen are measured, not made up.
 *
 * Times are milliseconds on the app's own clock. The drawing runs that clock
 * SLOWDOWN times slower than real life, so a person can follow it.
 */
export const SLOWDOWN = 12;
export const SERVER_COUNT = 3;
/** Requests one server can hold at the same time. */
export const SERVER_SLOTS = 8;
export const DATABASE_SLOTS = 6;
export const CACHE_SIZE = 28;
export const RESTART = 500;

const PAGE_COUNT = 120;
/** How much a few pages are more popular than the rest. Real shops look like this. */
const POPULARITY = 1.25;
const SHOPPERS_PER_SECOND = { usual: 50, rush: 200 } as const;
const RUSH_LASTS = 900;
/** The load balancer needs this long to notice that a server is gone. */
const NOTICE = 25;
const GIVE_UP_AFTER = 1000;
/** Waits are judged on what happened in this much time. */
const LATELY = 600;
const JUST_NOW = 100;
const SEED = 7;

/** How long each part of the trip takes. Waiting in a line has no fixed length. */
const TAKES = {
  arriving: 40,
  sent: 26,
  working: 22,
  asking: 18,
  missing: 18,
  querying: 130,
  returning: 18,
  answering: 45,
  bounced: 26,
  lost: 50,
} as const;

export type Stage = keyof typeof TAKES | "queued" | "waiting";

/** The parts of the trip that keep one of the server's places busy. */
const ON_A_SERVER = new Set<Stage>([
  "sent",
  "working",
  "asking",
  "missing",
  "waiting",
  "querying",
  "returning",
]);

export interface Request {
  id: number;
  page: number;
  stage: Stage;
  /** Time left in this part of the trip. */
  left: number;
  startedAt: number;
  /** -1 until the load balancer picks one. */
  server: number;
  /** Came from the cache, so the database never heard about it. */
  remembered: boolean;
  /** Where it enters and leaves the picture, from -1 to 1. */
  lane: number;
}

export interface Server {
  up: boolean;
  backAt: number;
  noticedAt: number;
}

export interface CacheCell {
  page: number;
  usedAt: number;
}

export class Simulation {
  clock = 0;
  requests: Request[] = [];
  readonly servers: Server[] = Array.from({ length: SERVER_COUNT }, () => ({
    up: true,
    backAt: 0,
    noticedAt: 0,
  }));
  cells: CacheCell[] = [];
  cacheOn = true;
  lost = 0;
  answered = 0;

  private readonly random = seededRandom(SEED);
  private readonly popularity = popularityOf(PAGE_COUNT);
  private finished: { at: number; wait: number; remembered: boolean }[] = [];
  private nextShopper = 0;
  private nextId = 1;
  private lastServer = 0;
  private rushEnds = 0;

  get perSecond(): number {
    return this.rushing ? SHOPPERS_PER_SECOND.rush : SHOPPERS_PER_SECOND.usual;
  }

  get rushing(): boolean {
    return this.clock < this.rushEnds;
  }

  rush(): void {
    this.rushEnds = this.clock + RUSH_LASTS;
    this.nextShopper = 0;
  }

  switchCache(on: boolean): void {
    this.cacheOn = on;
    this.cells = [];
  }

  /** Everything on the server goes back to the load balancer and is tried again. */
  crash(index: number): void {
    const server = this.servers[index];
    if (!server.up) return;
    server.up = false;
    server.backAt = this.clock + RESTART;
    server.noticedAt = this.clock + NOTICE;
    for (const request of this.requests) {
      if (request.server === index && ON_A_SERVER.has(request.stage)) this.move(request, "bounced");
    }
  }

  step(milliseconds: number): void {
    this.clock += milliseconds;
    for (const server of this.servers) {
      if (!server.up && this.clock >= server.backAt) server.up = true;
    }
    this.welcome(milliseconds);
    for (const request of this.requests) this.advance(request, milliseconds);
    this.handOut();
    this.askDatabase();
    this.requests = this.requests.filter((request) => request.left > 0 || isWaiting(request));
    this.finished = this.finished.filter(({ at }) => at > this.clock - LATELY);
  }

  /** How many places on a server are taken. */
  busy(server: number): number {
    return this.requests.filter((r) => r.server === server && ON_A_SERVER.has(r.stage)).length;
  }

  count(stage: Stage): number {
    return this.requests.filter((request) => request.stage === stage).length;
  }

  up(): number {
    return this.servers.filter((server) => server.up).length;
  }

  /** What half of the shoppers waited at most, and what 19 out of 20 did. */
  waits(): { typical: number; slowest: number } {
    const waits = this.finished.map(({ wait }) => wait).sort((a, b) => a - b);
    if (waits.length === 0) return { typical: 0, slowest: 0 };
    return {
      typical: waits[Math.floor(waits.length * 0.5)],
      slowest: waits[Math.min(waits.length - 1, Math.floor(waits.length * 0.95))],
    };
  }

  /** The average wait of the pages that were just delivered, or null if none were. */
  waitNow(): number | null {
    const now = this.finished.filter(({ at }) => at > this.clock - JUST_NOW);
    if (now.length === 0) return null;
    return now.reduce((sum, { wait }) => sum + wait, 0) / now.length;
  }

  /** The share of pages that the cache answered lately, from 0 to 1. */
  rememberedShare(): number {
    if (this.finished.length === 0) return 0;
    return this.finished.filter(({ remembered }) => remembered).length / this.finished.length;
  }

  // ---- One request ----------------------------------------------------------

  private welcome(milliseconds: number): void {
    this.nextShopper -= milliseconds;
    while (this.nextShopper <= 0) {
      this.nextShopper += (-Math.log(1 - this.random()) * 1000) / this.perSecond;
      this.requests.push({
        id: this.nextId++,
        page: this.pickPage(),
        stage: "arriving",
        left: TAKES.arriving,
        startedAt: this.clock,
        server: -1,
        remembered: false,
        lane: this.random() * 2 - 1,
      });
    }
  }

  private pickPage(): number {
    const roll = this.random();
    return this.popularity.findIndex((upTo) => roll <= upTo);
  }

  private move(request: Request, stage: Stage): void {
    request.stage = stage;
    request.left = stage === "queued" || stage === "waiting" ? 0 : TAKES[stage];
    if (stage === "lost") this.lost++;
  }

  private advance(request: Request, milliseconds: number): void {
    if (isWaiting(request)) {
      if (this.clock - request.startedAt > GIVE_UP_AFTER) this.move(request, "lost");
      return;
    }
    request.left -= milliseconds;
    if (request.left > 0) return;
    switch (request.stage) {
      case "arriving":
      case "bounced":
        request.server = -1;
        return this.move(request, "queued");
      case "sent":
        return this.move(request, this.servers[request.server].up ? "working" : "bounced");
      case "working":
        return this.move(request, "asking");
      case "asking":
        request.remembered = this.remembers(request.page);
        return this.move(request, request.remembered ? "returning" : "missing");
      case "missing":
        return this.move(request, "waiting");
      case "querying":
        this.remember(request.page);
        return this.move(request, "returning");
      case "returning":
        return this.move(request, "answering");
      case "answering":
        this.answered++;
        this.finished.push({
          at: this.clock,
          wait: this.clock - request.startedAt,
          remembered: request.remembered,
        });
    }
  }

  // ---- The load balancer ----------------------------------------------------

  /** Gives each waiting request to the server with the most room. */
  private handOut(): void {
    for (const request of this.requests) {
      if (request.stage !== "queued") continue;
      if (!this.servers.some((server) => this.believes(server))) {
        this.move(request, "lost");
        continue;
      }
      const server = this.withMostRoom();
      if (server === null) return;
      request.server = server;
      this.move(request, "sent");
      this.lastServer = server;
    }
  }

  /** It can only go by what it knows, and it learns about a crash a little late. */
  private believes(server: Server): boolean {
    return server.up || this.clock < server.noticedAt;
  }

  private withMostRoom(): number | null {
    let best: number | null = null;
    let fewest = SERVER_SLOTS;
    for (let turn = 1; turn <= SERVER_COUNT; turn++) {
      const index = (this.lastServer + turn) % SERVER_COUNT;
      const busy = this.busy(index);
      if (this.believes(this.servers[index]) && busy < fewest) {
        fewest = busy;
        best = index;
      }
    }
    return best;
  }

  // ---- The cache and the database -------------------------------------------

  private remembers(page: number): boolean {
    const cell = this.cells.find((known) => known.page === page);
    if (cell) cell.usedAt = this.clock;
    return cell !== undefined;
  }

  /** A full cache forgets the page that nobody has asked for the longest. */
  private remember(page: number): void {
    if (!this.cacheOn || this.remembers(page)) return;
    if (this.cells.length < CACHE_SIZE) {
      this.cells.push({ page, usedAt: this.clock });
      return;
    }
    const oldest = this.cells.reduce((a, b) => (a.usedAt <= b.usedAt ? a : b));
    oldest.page = page;
    oldest.usedAt = this.clock;
  }

  private askDatabase(): void {
    let free = DATABASE_SLOTS - this.count("querying");
    for (const request of this.requests) {
      if (free === 0) return;
      if (request.stage !== "waiting") continue;
      this.move(request, "querying");
      free--;
    }
  }
}

/** How far a request is through this part of its trip, from 0 to 1. */
export function progressOf({ stage, left }: Request): number {
  if (stage === "queued" || stage === "waiting") return 0;
  return 1 - Math.max(0, left) / TAKES[stage];
}

function isWaiting(request: Request): boolean {
  return request.stage === "queued" || request.stage === "waiting";
}

/** The chance of each page, added up, so one random number can pick a page. */
function popularityOf(pages: number): number[] {
  const weights = Array.from({ length: pages }, (_, page) => 1 / (page + 1) ** POPULARITY);
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let upTo = 0;
  return weights.map((weight) => (upTo += weight / total));
}
