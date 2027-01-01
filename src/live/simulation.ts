import { seededRandom } from "../shared/random.ts";

/**
 * A small AI app on a busy day. People ask questions. A load balancer hands each
 * one to a server, a cache answers the ones it has seen before, and the rest go
 * through a search and then a language model that can only write a few answers at
 * a time. Every question is followed one by one, so the waits are measured.
 *
 * All times are real milliseconds.
 */
export const SERVER_COUNT = 3;
/** Questions one server can hold at the same time. */
export const SERVER_SLOTS = 8;
/** Answers the model can write at the same time. */
export const MODEL_SLOTS = 6;
export const CACHE_SIZE = 28;
export const RESTART = 6000;

const TOPICS = 120;
/** How much a few questions are more popular than the rest. Real apps look like this. */
const POPULARITY = 1.25;
const QUESTIONS_PER_SECOND = { usual: 5, rush: 18 } as const;
const RUSH_LASTS = 11_000;
/** The load balancer needs this long to notice that a server is gone. */
const NOTICE = 300;
const GIVE_UP_AFTER = 12_000;
/** The visitor watches their own question, so it moves a little faster. */
const MY_SPEED = 1.5;
/** Waits are judged on what happened in this much time. */
const LATELY = 8000;
const SEED = 7;

/** How long each part of the trip takes. Waiting in a line has no fixed length. */
const TAKES = {
  arriving: 620,
  sent: 380,
  working: 220,
  asking: 320,
  missing: 360,
  searching: 320,
  found: 420,
  thinking: 1500,
  returning: 460,
  answering: 700,
  bounced: 380,
  lost: 700,
} as const;

export type Stage = keyof typeof TAKES | "queued" | "waiting";

/** The parts of the trip that keep one of the server's places busy. */
const ON_A_SERVER = new Set<Stage>([
  "sent",
  "working",
  "asking",
  "missing",
  "searching",
  "found",
  "waiting",
  "thinking",
  "returning",
]);

export interface Question {
  id: number;
  topic: number;
  stage: Stage;
  /** Time left in this part of the trip. */
  left: number;
  startedAt: number;
  /** -1 until the load balancer picks one. */
  server: number;
  /** Came from the cache, so the model never heard about it. */
  remembered: boolean;
  /** Where it enters and leaves the picture, from -1 to 1. */
  lane: number;
  /** The visitor asked this one. */
  mine: boolean;
}

/** What became of the visitor's own question. */
export interface Outcome {
  id: number;
  lost: boolean;
  remembered: boolean;
  wait: number;
}

export interface Server {
  up: boolean;
  backAt: number;
  noticedAt: number;
}

export interface CacheCell {
  topic: number;
  usedAt: number;
}

export class Simulation {
  clock = 0;
  questions: Question[] = [];
  readonly servers: Server[] = Array.from({ length: SERVER_COUNT }, () => ({
    up: true,
    backAt: 0,
    noticedAt: 0,
  }));
  cells: CacheCell[] = [];
  cacheOn = true;
  lost = 0;
  answered = 0;
  /** The last question of the visitor's that came back or got lost. */
  outcome: Outcome | null = null;

  private readonly random = seededRandom(SEED);
  private readonly popularity = popularityOf(TOPICS);
  private finished: { at: number; wait: number; remembered: boolean }[] = [];
  private untilNext = 0;
  private nextId = 1;
  private lastServer = 0;
  private rushEnds = 0;

  get perSecond(): number {
    return this.rushing ? QUESTIONS_PER_SECOND.rush : QUESTIONS_PER_SECOND.usual;
  }

  get rushing(): boolean {
    return this.clock < this.rushEnds;
  }

  rush(): void {
    this.rushEnds = this.clock + RUSH_LASTS;
    this.untilNext = 0;
  }

  switchCache(on: boolean): void {
    this.cacheOn = on;
    this.cells = [];
  }

  /** The visitor's own question joins the others. Asking the same again gives the same topic. */
  ask(topic: number): number {
    return this.welcome(topic, true).id;
  }

  /** Everything on the server goes back to the load balancer and is tried again. */
  crash(index: number): void {
    const server = this.servers[index];
    if (!server.up) return;
    server.up = false;
    server.backAt = this.clock + RESTART;
    server.noticedAt = this.clock + NOTICE;
    for (const question of this.questions) {
      if (question.server === index && ON_A_SERVER.has(question.stage)) this.move(question, "bounced");
    }
  }

  step(milliseconds: number): void {
    this.clock += milliseconds;
    for (const server of this.servers) {
      if (!server.up && this.clock >= server.backAt) server.up = true;
    }
    this.untilNext -= milliseconds;
    while (this.untilNext <= 0) {
      this.untilNext += (-Math.log(1 - this.random()) * 1000) / this.perSecond;
      this.welcome(this.pickTopic(), false);
    }
    for (const question of this.questions) this.advance(question, milliseconds);
    this.handOut();
    this.giveToModel();
    this.questions = this.questions.filter((question) => question.left > 0 || isWaiting(question));
    this.finished = this.finished.filter(({ at }) => at > this.clock - LATELY);
  }

  /** How many places on a server are taken. */
  busy(server: number): number {
    return this.questions.filter((q) => q.server === server && ON_A_SERVER.has(q.stage)).length;
  }

  count(stage: Stage): number {
    return this.questions.filter((question) => question.stage === stage).length;
  }

  up(): number {
    return this.servers.filter((server) => server.up).length;
  }

  /** What half of the people waited at most, and what 19 out of 20 did. */
  waits(): { typical: number; slowest: number } {
    const waits = this.finished.map(({ wait }) => wait).sort((a, b) => a - b);
    if (waits.length === 0) return { typical: 0, slowest: 0 };
    return {
      typical: waits[Math.floor(waits.length * 0.5)],
      slowest: waits[Math.min(waits.length - 1, Math.floor(waits.length * 0.95))],
    };
  }

  /** The share of answers that came from the cache lately, from 0 to 1. */
  rememberedShare(): number {
    if (this.finished.length === 0) return 0;
    return this.finished.filter(({ remembered }) => remembered).length / this.finished.length;
  }

  // ---- One question ---------------------------------------------------------

  private welcome(topic: number, mine: boolean): Question {
    const question: Question = {
      id: this.nextId++,
      topic,
      stage: "arriving",
      left: TAKES.arriving,
      startedAt: this.clock,
      server: -1,
      remembered: false,
      lane: this.random() * 2 - 1,
      mine,
    };
    this.questions.push(question);
    return question;
  }

  private pickTopic(): number {
    const roll = this.random();
    return this.popularity.findIndex((upTo) => roll <= upTo);
  }

  private move(question: Question, stage: Stage): void {
    question.stage = stage;
    question.left = stage === "queued" || stage === "waiting" ? 0 : TAKES[stage];
    if (stage !== "lost") return;
    this.lost++;
    if (question.mine) this.settle(question, true);
  }

  private settle(question: Question, lost: boolean): void {
    this.outcome = {
      id: question.id,
      lost,
      remembered: question.remembered,
      wait: this.clock - question.startedAt,
    };
  }

  private advance(question: Question, milliseconds: number): void {
    if (isWaiting(question)) {
      if (this.clock - question.startedAt > GIVE_UP_AFTER) this.move(question, "lost");
      return;
    }
    question.left -= milliseconds * (question.mine ? MY_SPEED : 1);
    if (question.left > 0) return;
    switch (question.stage) {
      case "arriving":
      case "bounced":
        question.server = -1;
        return this.move(question, "queued");
      case "sent":
        return this.move(question, this.servers[question.server].up ? "working" : "bounced");
      case "working":
        return this.move(question, "asking");
      case "asking":
        question.remembered = this.remembers(question.topic);
        return this.move(question, question.remembered ? "returning" : "missing");
      case "missing":
        return this.move(question, "searching");
      case "searching":
        return this.move(question, "found");
      case "found":
        return this.move(question, "waiting");
      case "thinking":
        this.remember(question.topic);
        return this.move(question, "returning");
      case "returning":
        return this.move(question, "answering");
      case "answering":
        this.answered++;
        this.finished.push({
          at: this.clock,
          wait: this.clock - question.startedAt,
          remembered: question.remembered,
        });
        if (question.mine) this.settle(question, false);
    }
  }

  // ---- The load balancer ----------------------------------------------------

  /** Gives each waiting question to the server with the most room. */
  private handOut(): void {
    for (const question of this.questions) {
      if (question.stage !== "queued") continue;
      if (!this.servers.some((server) => this.believes(server))) {
        this.move(question, "lost");
        continue;
      }
      const server = this.withMostRoom();
      if (server === null) return;
      question.server = server;
      this.move(question, "sent");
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

  // ---- The cache and the model ----------------------------------------------

  private remembers(topic: number): boolean {
    const cell = this.cells.find((known) => known.topic === topic);
    if (cell) cell.usedAt = this.clock;
    return cell !== undefined;
  }

  /** A full cache forgets the answer that nobody has asked for the longest. */
  private remember(topic: number): void {
    if (!this.cacheOn || this.remembers(topic)) return;
    if (this.cells.length < CACHE_SIZE) {
      this.cells.push({ topic, usedAt: this.clock });
      return;
    }
    const oldest = this.cells.reduce((a, b) => (a.usedAt <= b.usedAt ? a : b));
    oldest.topic = topic;
    oldest.usedAt = this.clock;
  }

  private giveToModel(): void {
    let free = MODEL_SLOTS - this.count("thinking");
    for (const question of this.questions) {
      if (free === 0) return;
      if (question.stage !== "waiting") continue;
      this.move(question, "thinking");
      free--;
    }
  }
}

/** How far a question is through this part of its trip, from 0 to 1. */
export function progressOf({ stage, left }: Question): number {
  if (stage === "queued" || stage === "waiting") return 0;
  return 1 - Math.max(0, left) / TAKES[stage];
}

function isWaiting(question: Question): boolean {
  return question.stage === "queued" || question.stage === "waiting";
}

/** The chance of each topic, added up, so one random number can pick one. */
function popularityOf(topics: number): number[] {
  const weights = Array.from({ length: topics }, (_, topic) => 1 / (topic + 1) ** POPULARITY);
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let upTo = 0;
  return weights.map((weight) => (upTo += weight / total));
}
