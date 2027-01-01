import { SCENES, type SceneId } from "../season/scenes.ts";
import { blend, drawDot, type Look, type Point } from "../shared/draw.ts";
import { GOLD, LEAF, ROSE, WOOD } from "../shared/paints.ts";
import { drawBlock, type Block, type View } from "./iso.ts";
import { shaded } from "./paints.ts";
import type { Spot } from "./trees.ts";

/**
 * On every plate stands something that belongs to the day: a snowman in winter, a
 * lantern in Ramadan, a goat on Eid al-Adha, the flag on 14 August.
 */
interface Brush {
  c: CanvasRenderingContext2D;
  view: View;
  spot: Spot;
  look: Look;
  time: number;
  /** One unit of this thing, in pixels. */
  unit: number;
  /** A point so many units to the right of its foot and up from it. */
  at: (right: number, up: number) => Point;
}

const THINGS: Record<SceneId, (brush: Brush) => void> = {
  "new-year": drawSnowman,
  winter: drawSnowman,
  snow: drawSnowman,
  christmas: drawGift,
  ramadan: drawLantern,
  "eid-al-fitr": drawBalloons,
  "eid-al-adha": drawGoat,
  "independence-day": drawFlag,
  spring: drawTulips,
  summer: drawMangoes,
  rain: drawUmbrella,
  autumn: drawLeaves,
};

export function drawDayThing(
  c: CanvasRenderingContext2D,
  view: View,
  scene: SceneId,
  spot: Spot,
  rise: number,
  look: Look,
  time: number,
): void {
  if (rise <= 0) return;
  const [x, y, size] = spot;
  const unit = view.unit * size * rise;
  const foot = view.at(x, y);
  drawOval(c, { x: foot.x + unit * 0.1, y: foot.y }, unit * 0.5, unit * 0.22, look.ink, 0.14);
  c.lineCap = "round";
  c.lineJoin = "round";
  THINGS[scene]({
    c,
    view,
    spot: [x, y, size * rise],
    look,
    time,
    unit,
    at: (right, up) => ({ x: foot.x + right * unit, y: foot.y - up * unit }),
  });
}

// ---- Winter ---------------------------------------------------------------------

function drawSnowman({ c, look, unit, at, time }: Brush): void {
  const shade = blend(look["snow-edge"], look.ink, 0.1);
  const nod = Math.sin(time / 900) * 0.02;
  drawStroke(c, [at(-0.24, 0.84), at(-0.56, 1.1)], WOOD, unit * 0.05);
  drawStroke(c, [at(0.24, 0.84), at(0.58, 1.02)], WOOD, unit * 0.05);
  drawBall(c, at(0, 0.34), unit * 0.38, unit * 0.36, look.snow, shade);
  drawBall(c, at(0, 0.84), unit * 0.28, unit * 0.27, look.snow, shade);
  drawBall(c, at(nod, 1.24), unit * 0.21, unit * 0.21, look.snow, shade);
  drawStroke(c, [at(-0.17, 1.06), at(0, 1.02), at(0.17, 1.06)], ROSE, unit * 0.1);
  drawStroke(c, [at(0.12, 1.02), at(0.17, 0.82)], ROSE, unit * 0.09);
  for (const [right, up] of [[nod - 0.07, 1.29], [nod + 0.08, 1.29], [0, 0.9], [0, 0.76]]) {
    drawDot(c, at(right, up), look.ink, unit * 0.026);
  }
  drawStroke(c, [at(nod + 0.01, 1.22), at(nod + 0.15, 1.19)], "#E58F4E", unit * 0.05);
  drawStroke(c, [at(nod - 0.21, 1.42), at(nod + 0.21, 1.42)], look.accent, unit * 0.06);
  drawStroke(c, [at(nod, 1.49), at(nod, 1.62)], look.accent, unit * 0.24, "butt");
}

function drawGift({ c, view, spot: [x, y, size], look, unit }: Brush): void {
  const box: Block = { x, y, w: 0.68 * size, d: 0.68 * size, r: 0.05 * size };
  const height = 0.5 * size;
  const half = box.w / 2;
  drawBlock(c, view, box, 0, height, shaded(ROSE, look));
  const band = Math.max(1.5, unit * 0.11);
  // One ribbon over the left side and the top, one over the right side.
  drawStroke(c, [view.at(x, y + half), view.at(x, y + half, height), view.at(x, y - half, height)], GOLD, band, "butt");
  drawStroke(c, [view.at(x + half, y), view.at(x + half, y, height), view.at(x - half, y, height)], GOLD, band, "butt");
  const knot = view.at(x, y, height);
  for (const side of [-1, 1]) {
    drawOval(c, { x: knot.x + side * unit * 0.13, y: knot.y - unit * 0.08 }, unit * 0.14, unit * 0.08, GOLD);
  }
}

// ---- Ramadan and the Eids -------------------------------------------------------

function drawLantern({ c, view, spot: [x, y, size], look, unit, at, time }: Brush): void {
  const middle = at(0, 0.62);
  const glow = c.createRadialGradient(middle.x, middle.y, 0, middle.x, middle.y, unit * 1.15);
  const strength = 0.5 + Math.sin(time / 700) * 0.1;
  glow.addColorStop(0, `rgba(245, 200, 107, ${strength})`);
  glow.addColorStop(1, "rgba(245, 200, 107, 0)");
  c.fillStyle = glow;
  c.fillRect(middle.x - unit * 1.2, middle.y - unit * 1.2, unit * 2.4, unit * 2.4);

  const frame = shaded(look.accent, look);
  const block = (wide: number): Block => ({ x, y, w: wide * size, d: wide * size, r: 0.08 * size });
  drawBlock(c, view, block(0.62), 0, 0.1 * size, frame);
  drawBlock(c, view, block(0.46), 0.1 * size, 0.76 * size, { top: GOLD, left: blend(GOLD, "#FFFFFF", 0.5), right: GOLD });
  const [low, high] = [0.1 * size, 0.76 * size];
  const edge = 0.22 * size;
  for (const [dx, dy] of [[-edge, edge], [edge, edge], [edge, -edge]]) {
    drawStroke(c, [view.at(x + dx, y + dy, low), view.at(x + dx, y + dy, high)], look.accent, unit * 0.055);
  }
  drawBlock(c, view, block(0.6), high, 0.86 * size, frame);
  const roof = view.at(x, y, 0.86 * size);
  drawBall(c, { x: roof.x, y: roof.y - unit * 0.04 }, unit * 0.2, unit * 0.22, look.accent, blend(look.accent, look.ink, 0.35));
  c.beginPath();
  c.arc(roof.x, roof.y - unit * 0.34, unit * 0.09, 0, Math.PI * 2);
  c.lineWidth = unit * 0.045;
  c.strokeStyle = look.accent;
  c.stroke();
}

function drawBalloons({ c, look, unit, at, time }: Brush): void {
  const balloons = [
    [-0.34, 1.32, LEAF],
    [0.36, 1.46, GOLD],
    [0, 1.82, ROSE],
  ] as const;
  for (const [right, up, color] of balloons) {
    const sway = Math.sin(time / 1100 + up * 3) * 0.06;
    const middle = at(right + sway, up);
    drawStroke(c, [at(0, 0), { x: middle.x, y: middle.y + unit * 0.3 }], blend(look.line, look.ink, 0.35), unit * 0.03);
    drawBall(c, middle, unit * 0.27, unit * 0.33, color, blend(color, look.ink, 0.2));
  }
}

/** Dressed up for the day, as they are all over Pakistan. */
function drawGoat({ c, look, unit, at, time }: Brush): void {
  const shade = blend(look["snow-edge"], look.ink, 0.12);
  const nod = Math.sin(time / 800) * 0.025;
  for (const [right, color] of [[-0.36, look.snow], [-0.2, shade], [0.16, shade], [0.3, look.snow]] as const) {
    drawStroke(c, [at(right, 0.4), at(right, 0.03)], color, unit * 0.085);
  }
  drawStroke(c, [at(-0.5, 0.66), at(-0.62, 0.8)], look.snow, unit * 0.08);
  drawBall(c, at(-0.04, 0.55), unit * 0.5, unit * 0.27, look.snow, shade);
  drawStroke(c, [at(0.34, 0.66), at(0.5, 0.96 + nod)], look.snow, unit * 0.24);
  for (const [right, up] of [[0.36, 1.32], [0.48, 1.36]]) {
    drawStroke(c, [at(right + 0.12, 1.12 + nod), at(right + 0.03, up + nod), at(right - 0.1, up - 0.02 + nod)], WOOD, unit * 0.055);
  }
  drawBall(c, at(0.62, 1.01 + nod), unit * 0.22, unit * 0.14, look.snow, shade);
  drawOval(c, at(0.42, 1.0 + nod), unit * 0.12, unit * 0.06, WOOD);
  drawDot(c, at(0.64, 1.05 + nod), look.ink, unit * 0.028);
  [[0.24, 0.78], [0.33, 0.68], [0.45, 0.63], [0.57, 0.67], [0.63, 0.77]].forEach(([right, up], index) =>
    drawDot(c, at(right, up), index % 2 ? GOLD : ROSE, unit * 0.065),
  );
}

// ---- 14 August ------------------------------------------------------------------

function drawFlag({ c, look, unit, at, time }: Brush): void {
  const green = "#1F8057";
  const [wide, high, top] = [1.15, 0.76, 2.2];
  /** A point on the cloth, from 0 to 1 both ways. It waves more the further it is from the pole. */
  const on = (across: number, down: number): Point =>
    at(across * wide, top - down * high + Math.sin(time / 230 - across * 5.2) * 0.065 * across);
  const cloth = (from: number, to: number, color: string) => {
    const steps = Array.from({ length: 13 }, (_, step) => from + ((to - from) * step) / 12);
    fillShape(c, [...steps.map((across) => on(across, 0)), ...steps.reverse().map((across) => on(across, 1))], color);
  };
  drawStroke(c, [at(0, 0), at(0, top + 0.08)], blend(look.soft, look.surface, 0.3), unit * 0.06);
  drawDot(c, at(0, top + 0.1), GOLD, unit * 0.07);
  cloth(0, 0.26, "#FFFFFF");
  cloth(0.25, 1, green);
  drawDot(c, on(0.61, 0.52), "#FFFFFF", unit * 0.2);
  drawDot(c, on(0.66, 0.45), green, unit * 0.172);
  drawStar(c, on(0.73, 0.34), unit * 0.085, "#FFFFFF");
}

// ---- The other seasons ----------------------------------------------------------

function drawTulips({ c, look, unit, at, time }: Brush): void {
  const tulips = [
    [-0.42, 0.06, 0.62, ROSE],
    [0.4, 0.08, 0.58, look.accent],
    [-0.14, 0.03, 0.86, GOLD],
    [0.16, 0, 0.72, ROSE],
    [-0.28, -0.1, 0.5, look.accent],
    [0.3, -0.12, 0.44, GOLD],
  ] as const;
  for (const [right, low, tall, color] of tulips) {
    const sway = Math.sin(time / 1000 + right * 5) * 0.03;
    const head = at(right + sway, low + tall);
    drawStroke(c, [at(right, low), head], LEAF, unit * 0.055);
    drawStroke(c, [at(right, low + 0.03), at(right + 0.12, low + tall * 0.5)], LEAF, unit * 0.075);
    drawBall(c, head, unit * 0.125, unit * 0.14, color, blend(color, look.ink, 0.18));
    for (const side of [-0.085, 0, 0.085]) {
      const tip = { x: head.x + side * unit, y: head.y - unit * 0.2 };
      fillShape(c, [{ x: tip.x - unit * 0.05, y: head.y - unit * 0.05 }, tip, { x: tip.x + unit * 0.05, y: head.y - unit * 0.05 }], color);
    }
  }
}

/** Summer in Pakistan comes in a crate. */
function drawMangoes({ c, view, spot: [x, y, size], look, unit }: Brush): void {
  const crate: Block = { x, y, w: 0.92 * size, d: 0.72 * size, r: 0.05 * size };
  const height = 0.38 * size;
  drawBlock(c, view, crate, 0, height, shaded(WOOD, look));
  const edge = (dx: number, dy: number, z: number) => view.at(x + (dx * crate.w) / 2, y + (dy * crate.d) / 2, z);
  for (const [dx, dy, up] of [[-0.6, -0.55, 0], [0.05, -0.6, 0], [-0.62, 0.15, 0], [0.68, -0.55, 0], [0, 0, 0.1], [-0.55, 0.6, 0], [0.62, 0.1, 0], [0.1, 0.6, 0]]) {
    drawBall(c, edge(dx, dy, height + up * size), unit * 0.18, unit * 0.15, GOLD, "#E79A5B");
  }
  for (const z of [height, height * 0.5]) {
    drawStroke(c, [edge(-0.97, 1, z), edge(0.97, 1, z), edge(1, 0.97, z), edge(1, -0.97, z)], blend(WOOD, look.ink, 0.28), unit * 0.05);
  }
}

function drawUmbrella({ c, look, unit, at, time }: Brush): void {
  drawOval(c, at(0.1, -0.02), unit * 0.66, unit * 0.28, blend(look.mid, look.accent, 0.3), 0.45);
  for (const late of [0, 0.5]) {
    const t = (time / 1700 + late) % 1;
    c.beginPath();
    c.ellipse(at(0.34, 0).x, at(0, -0.04).y, unit * 0.3 * t, unit * 0.13 * t, 0, 0, Math.PI * 2);
    c.lineWidth = unit * 0.03;
    c.strokeStyle = blend(look.accent, look.surface, 0.2 + t * 0.6);
    c.stroke();
  }
  drawStroke(c, [at(-0.16, 0.06), at(-0.24, 0.1), at(-0.26, 0.2), at(0.1, 1.24)], look.ink, unit * 0.05);
  const middle = at(0.03, 1.02);
  c.save();
  c.translate(middle.x, middle.y);
  c.rotate(0.3);
  for (const [half, color] of [[0.68, blend(look.accent, look.ink, 0.25)], [0.44, look.accent], [0.18, blend(look.accent, look.surface, 0.25)]] as const) {
    c.beginPath();
    c.ellipse(0, 0, unit * half, unit * 0.56, 0, Math.PI, Math.PI * 2);
    c.closePath();
    c.fillStyle = color;
    c.fill();
  }
  c.restore();
}

function drawLeaves({ c, unit, at }: Brush): void {
  const { colors } = SCENES.autumn;
  const many = 44;
  for (let leaf = 0; leaf < many; leaf++) {
    // A heap gets narrower towards the top. The turn of a sunflower spreads the leaves without a pattern.
    const layer = leaf / many;
    const out = Math.sqrt((leaf * 0.618) % 1) * 0.62 * (1 - layer * 0.8);
    const turn = leaf * 2.4;
    const middle = at(Math.cos(turn) * out, 0.04 + layer * 0.46 - Math.sin(turn) * out * 0.34);
    c.beginPath();
    c.ellipse(middle.x, middle.y, unit * 0.14, unit * 0.075, turn, 0, Math.PI * 2);
    c.fillStyle = colors[leaf % colors.length];
    c.fill();
  }
}

// ---- New Year's night -----------------------------------------------------------

/** The world builds itself first. */
const FIRST_BURST = 2600;
const BURST_EVERY = 3400;
const BURST = 1500;
const SPARKS = 16;
/** Where they go off, as parts of the picture's width and height. */
const SKY = [[0.58, 0.13], [0.84, 0.2], [0.4, 0.16], [0.7, 0.08]];

/** One small firework after the other, above everything. */
export function drawFireworks(c: CanvasRenderingContext2D, width: number, height: number, look: Look, time: number): void {
  const since = time - FIRST_BURST;
  if (since <= 0) return;
  const burst = Math.floor(since / BURST_EVERY);
  const t = (since % BURST_EVERY) / BURST;
  if (t >= 1) return;
  const [x, y] = SKY[burst % SKY.length];
  const out = 1 - (1 - t) ** 3;
  const radius = Math.min(46, width * 0.085);
  c.lineCap = "round";
  c.lineWidth = Math.max(1.4, width * 0.0034);
  c.globalAlpha = Math.min(1, (1 - t) * 1.6);
  for (let spark = 0; spark < SPARKS; spark++) {
    const turn = (spark / SPARKS) * Math.PI * 2;
    const long = spark % 2 ? 0.62 : 1;
    const point = (share: number) => ({
      x: width * x + Math.cos(turn) * radius * long * share,
      // They fall a little at the end.
      y: height * y + Math.sin(turn) * radius * long * share + radius * 0.3 * t * t,
    });
    const color = spark % 2 ? GOLD : [look.accent, ROSE, LEAF][burst % 3];
    drawStroke(c, [point(Math.max(0, out - 0.3 * (1 - t))), point(out)], color, c.lineWidth);
  }
  c.globalAlpha = 1;
}

// ---- What they are made of ------------------------------------------------------

function drawOval(c: CanvasRenderingContext2D, { x, y }: Point, wide: number, high: number, color: string, alpha = 1): void {
  c.globalAlpha = alpha;
  c.beginPath();
  c.ellipse(x, y, wide, high, 0, 0, Math.PI * 2);
  c.fillStyle = color;
  c.fill();
  c.globalAlpha = 1;
}

/** A round thing with the light on its left. */
export function drawBall(c: CanvasRenderingContext2D, at: Point, wide: number, high: number, light: string, dark: string): void {
  c.save();
  drawOval(c, at, wide, high, dark);
  c.clip();
  drawOval(c, { x: at.x - wide * 0.27, y: at.y - high * 0.24 }, wide * 0.95, high * 0.95, light);
  c.restore();
}

function drawStroke(c: CanvasRenderingContext2D, points: Point[], color: string, wide: number, cap: CanvasLineCap = "round"): void {
  c.beginPath();
  points.forEach(({ x, y }, index) => (index === 0 ? c.moveTo(x, y) : c.lineTo(x, y)));
  c.lineCap = cap;
  c.lineWidth = wide;
  c.strokeStyle = color;
  c.stroke();
}

function fillShape(c: CanvasRenderingContext2D, points: Point[], color: string): void {
  c.beginPath();
  for (const { x, y } of points) c.lineTo(x, y);
  c.closePath();
  c.fillStyle = color;
  c.fill();
}

export function drawStar(c: CanvasRenderingContext2D, { x, y }: Point, radius: number, color: string): void {
  const corners = Array.from({ length: 10 }, (_, corner) => {
    const turn = (corner * Math.PI) / 5 - Math.PI / 2;
    const out = corner % 2 ? radius * 0.44 : radius;
    return { x: x + Math.cos(turn) * out, y: y + Math.sin(turn) * out };
  });
  fillShape(c, corners, color);
}
