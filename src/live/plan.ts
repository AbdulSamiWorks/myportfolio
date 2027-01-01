import space from "../ask/space.json";
import type { Point } from "../shared/draw.ts";
import { seededRandom } from "../shared/random.ts";
import { coverOf, type Block } from "../world/iso.ts";
import { Track, type Turns } from "../world/track.ts";
import { sizeFor, type Shape, type Size } from "../world/world.ts";
import { CACHE_SIZE, MODEL_SLOTS, SERVER_COUNT, SERVER_SLOTS } from "./simulation.ts";

/**
 * Where everything stands. People are on the left, then the load balancer, then
 * the servers. Behind the servers runs one road with the three things they need:
 * the search at the back, the model in the middle and the cache in front.
 */
export const PLATE: Block = { x: 4.7, y: 3.45, w: 10.9, d: 7.6, r: 1.15 };

export const HUB: Block = { x: 2, y: 3.5, w: 1.24, d: 1.24, r: 0.62 };
export const HUB_HEIGHT = 0.4;

const SERVER_X = 5.25;
const SERVER_HALF = 0.74;
export const SERVERS: Block[] = [1.3, 3.5, 5.7].map((y) => ({
  x: SERVER_X,
  y,
  w: SERVER_HALF * 2,
  d: SERVER_HALF * 2,
  r: 0.2,
}));
export const SERVER_HEIGHT = 1.75;
export const SERVER_DOWN_HEIGHT = 0.34;

export const SEARCH: Block = { x: 8.5, y: 1.05, w: 2.3, d: 1.9, r: 0.3 };
export const SEARCH_HEIGHT = 0.16;
export const MODEL: Block = { x: 8.6, y: 3.5, w: 1.8, d: 1.8, r: 0.36 };
export const MODEL_HEIGHT = 1.25;
export const CACHE: Block = { x: 8.45, y: 5.8, w: 2.5, d: 1.7, r: 0.24 };
export const CACHE_HEIGHT = 0.42;

/** Small phones that questions come from, and the larger one of the visitor. */
export const PHONES: Block[] = [1.3, 2.75, 4.2].map((y) => ({ x: -0.15, y, w: 0.15, d: 0.58, r: 0.05 }));
export const PHONE_HEIGHT = 1;
export const MINE: Block = { x: 0.2, y: 6.25, w: 0.18, d: 0.86, r: 0.06 };
export const MINE_HEIGHT = 1.5;

/** The places on a server, as rows from the bottom up. */
export const ROWS = Array.from({ length: SERVER_SLOTS }, (_, row) => 0.2 + (row * (SERVER_HEIGHT - 0.4)) / (SERVER_SLOTS - 1));

/** The places in the cache. */
export const CELLS: Block[] = Array.from({ length: CACHE_SIZE }, (_, cell) => {
  const columns = 7;
  const rows = CACHE_SIZE / columns;
  return {
    x: CACHE.x + ((cell % columns) - (columns - 1) / 2) * 0.325,
    y: CACHE.y + (Math.floor(cell / columns) - (rows - 1) / 2) * 0.345,
    w: 0.235,
    d: 0.235,
    r: 0.05,
  };
});

/** The answers that the model can write at the same time. */
export const PENS: Block[] = Array.from({ length: MODEL_SLOTS }, (_, pen) => ({
  x: MODEL.x + ((pen % 3) - 1) * 0.46,
  y: MODEL.y + (pen < 3 ? -0.26 : 0.26),
  w: 0.3,
  d: 0.3,
  r: 0.15,
}));

// ---- Roads -------------------------------------------------------------------

/** Questions keep to one side of the road and answers to the other. */
const LANE = 0.085;
const going = (turns: Turns) => new Track(turns.map(([x, y]) => [x + LANE, y - LANE]));
const coming = (turns: Turns) => new Track(turns.map(([x, y]) => [x - LANE, y + LANE]));

const GATE = 1.05;
const FORK = 3.3;
const BUS = 6.75;
const hubLeft = HUB.x - HUB.w / 2;
const hubRight = HUB.x + HUB.w / 2;
const edge = (block: Block) => block.x - block.w / 2;

const people: Turns[] = [...PHONES, MINE].map(({ x, y }) => [[x + 0.1, y], [GATE, y], [GATE, HUB.y], [hubLeft, HUB.y]]);
const toServers: Turns[] = SERVERS.map((server) => [[hubRight, HUB.y], [FORK, HUB.y], [FORK, server.y], [edge(server), server.y]]);
const back = (turns: Turns): Turns => [...turns].reverse();
const fromServerTo = (server: Block, place: Block): Turns => [
  [server.x + server.w / 2, server.y],
  [BUS, server.y],
  [BUS, place.y],
  [edge(place), place.y],
];
const between = (from: Block, to: Block): Turns => [[edge(from), from.y], [BUS, from.y], [BUS, to.y], [edge(to), to.y]];

/** The last one belongs to the visitor. */
export const MY_PHONE = PHONES.length;

export const ROADS = {
  arriving: people.map((turns) => going(turns)),
  sent: toServers.map((turns) => going(turns)),
  bounced: toServers.map((turns) => coming(back(turns))),
  asking: SERVERS.map((server) => going(fromServerTo(server, CACHE))),
  missing: going(between(CACHE, SEARCH)),
  found: going(between(SEARCH, MODEL)),
  fromCache: SERVERS.map((server) => coming(back(fromServerTo(server, CACHE)))),
  fromModel: SERVERS.map((server) => coming(back(fromServerTo(server, MODEL)))),
  answering: SERVERS.map((_, server) =>
    people.map((turns) => coming([...back(toServers[server]), ...back(turns)])),
  ),
  leaving: people.map((turns) => coming(back(turns))),
};

/** What is drawn on the floor: each road once. */
export const PAVED: Track[] = [
  ...people.map((turns) => new Track(turns)),
  ...toServers.map((turns) => new Track(turns)),
  ...SERVERS.map(({ x, w, y }) => new Track([[x + w / 2, y], [BUS, y]])),
  new Track([[edge(SEARCH), SEARCH.y], [BUS, SEARCH.y], [BUS, CACHE.y], [edge(CACHE), CACHE.y]]),
  new Track([[BUS, MODEL.y], [edge(MODEL), MODEL.y]]),
];

// ---- Waiting -----------------------------------------------------------------

/** People who have to wait gather around the load balancer in half circles. */
export const CROWD: Point[] = Array.from({ length: 7 }, (_, ring) => {
  const far = 0.92 + ring * 0.25;
  const places = Math.floor((far * 2.5) / 0.25);
  return Array.from({ length: places }, (_, place) => {
    const angle = Math.PI + ((place + 0.5) / places - 0.5) * 2.5;
    return { x: HUB.x + Math.cos(angle) * far, y: HUB.y + Math.sin(angle) * far };
  });
}).flat();

/** The line in front of the model. */
export const LINE: Point[] = Array.from({ length: 18 }, (_, place) => ({
  x: edge(MODEL) - 0.2 - Math.floor(place / 6) * 0.26,
  y: MODEL.y + ((place % 6) - 2.5) * 0.27,
}));

// ---- The search ----------------------------------------------------------------

export interface Page3D extends Point {
  id: string;
  z: number;
}

/**
 * Each page is one of the answers the ask box can give. Where it floats comes from its
 * meaning (src/ask/training/train.py), so answers to similar questions are close together.
 */
export const PAGES_IN_SPACE: Page3D[] = Object.entries(space)
  .map(([id, [x, y, z]]) => ({ id, x: SEARCH.x + x * 0.98, y: SEARCH.y + y * 0.78, z: 0.95 + z * 0.62 }))
  .sort((a, b) => a.x + a.y - (b.x + b.y));

/** Where a question lands among the pages, and the pages closest to it. */
export interface Landing extends Point {
  z: number;
  pages: Page3D[];
}

/** A question of the crowd lands near some page. Always the same one for the same topic. */
export function landingOf(topic: number): Landing {
  const roll = seededRandom(topic * 7919 + 3);
  const near = PAGES_IN_SPACE[Math.floor(roll() * PAGES_IN_SPACE.length)];
  const [x, y, z] = [near.x, near.y, near.z].map((value) => value + (roll() - 0.5) * 0.3);
  const far = (page: Page3D) => Math.hypot(page.x - x, page.y - y, page.z - z);
  return { x, y, z, pages: [...PAGES_IN_SPACE].sort((a, b) => far(a) - far(b)).slice(0, 4) };
}

/** The visitor's question lands between the pages that the search really found. */
export function landingAmong(ids: string[]): Landing | null {
  const pages = ids.map((id) => PAGES_IN_SPACE.find((page) => page.id === id)).filter((page) => page !== undefined);
  if (pages.length === 0) return null;
  const weights = pages.map((_, place) => 1 / (place + 1));
  const all = weights.reduce((sum, weight) => sum + weight, 0);
  const middle = (axis: "x" | "y" | "z") => pages.reduce((sum, page, place) => sum + page[axis] * weights[place], 0) / all;
  return { x: middle("x"), y: middle("y"), z: middle("z"), pages };
}

// ---- The size of it all --------------------------------------------------------

export const SHAPE: Shape = {
  plates: [PLATE],
  wide: 18.7,
  high: 12.6,
  left: 8.15,
  top: 1.3,
  trees: [
    [1.3, 0.1, 0.88],
    [6.35, 0, 0.64],
  ],
  own: [[2.4, -0.02, 0.8]],
};

export interface Layout extends Size {
  /** Where the servers are on the screen, for the buttons on top of them. */
  servers: { x: number; y: number; width: number; height: number }[];
}

export function layoutFor(width: number): Layout {
  const size = sizeFor(SHAPE, width);
  return { ...size, servers: SERVERS.map((server) => coverOf(size.view, server, SERVER_HEIGHT)) };
}

/** How many servers there are decides how the roads run, so the two have to agree. */
if (SERVERS.length !== SERVER_COUNT) throw new Error("The plan needs a place for every server.");
