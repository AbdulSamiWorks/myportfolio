import type { SceneId } from "../season/scenes.ts";
import { blend, drawDot, type Look } from "../shared/draw.ts";
import { GOLD, LEAF, ROSE, WOOD } from "../shared/paints.ts";
import type { View } from "./iso.ts";

type Kind = "pine" | "round";

export interface Tree {
  x: number;
  y: number;
  size: number;
  kind: Kind;
  /** The crown, as the sun sees it. */
  color: string;
  snow: boolean;
  /** Small things hanging in it. */
  dots: string[];
}

/** A free place on a plate, and how big the tree there can be. */
export type Spot = [x: number, y: number, size: number];

const PINE = "rgb(86, 148, 120)";
const KINDS: Record<SceneId, Pick<Tree, "kind" | "color" | "snow" | "dots">> = {
  "new-year": { kind: "pine", color: PINE, snow: true, dots: [GOLD] },
  christmas: { kind: "pine", color: PINE, snow: true, dots: [GOLD, ROSE] },
  winter: { kind: "pine", color: PINE, snow: true, dots: [] },
  snow: { kind: "pine", color: PINE, snow: true, dots: [] },
  spring: { kind: "round", color: ROSE, snow: false, dots: ["#FFFFFF"] },
  "eid-al-fitr": { kind: "round", color: LEAF, snow: false, dots: [ROSE, GOLD] },
  "eid-al-adha": { kind: "round", color: LEAF, snow: false, dots: [GOLD] },
  ramadan: { kind: "round", color: LEAF, snow: false, dots: [GOLD] },
  "independence-day": { kind: "pine", color: "rgb(64, 140, 92)", snow: false, dots: ["#FFFFFF"] },
  summer: { kind: "round", color: LEAF, snow: false, dots: [GOLD] },
  rain: { kind: "round", color: "rgb(92, 160, 124)", snow: false, dots: [] },
  autumn: { kind: "round", color: "rgb(222, 146, 82)", snow: false, dots: ["rgb(238, 186, 110)"] },
};

export function treesFor(scene: SceneId, spots: Spot[]): Tree[] {
  const dressed = KINDS[scene] ?? KINDS.winter;
  return spots.map(([x, y, size]) => ({ x, y, size, ...dressed }));
}

const hex = (color: string) =>
  color.startsWith("#") ? `rgb(${[1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16)).join(", ")})` : color;

/** A small tree. It sways a little, and its left side is in the light. */
export function drawTree(c: CanvasRenderingContext2D, view: View, tree: Tree, rise: number, look: Look, time: number): void {
  if (rise <= 0) return;
  const unit = view.unit * tree.size * rise;
  const foot = view.at(tree.x, tree.y);
  const lean = Number.isFinite(time) ? Math.sin(time / 1400 + tree.x) * unit * 0.025 : 0;
  const light = hex(tree.color);
  const dark = blend(light, look.ink, 0.22);

  c.globalAlpha = 0.16;
  c.fillStyle = look.ink;
  c.beginPath();
  c.ellipse(foot.x + unit * 0.12, foot.y, unit * 0.5, unit * 0.24, 0, 0, Math.PI * 2);
  c.fill();
  c.globalAlpha = 1;
  c.fillStyle = WOOD;
  c.fillRect(foot.x - unit * 0.07, foot.y - unit * 0.42, unit * 0.14, unit * 0.44);

  if (tree.kind === "round") {
    const top = { x: foot.x + lean, y: foot.y - unit * 0.92 };
    drawDot(c, top, dark, unit * 0.58);
    c.save();
    c.beginPath();
    c.arc(top.x, top.y, unit * 0.58, 0, Math.PI * 2);
    c.clip();
    drawDot(c, { x: top.x - unit * 0.16, y: top.y - unit * 0.14 }, light, unit * 0.55);
    c.restore();
    tree.dots.forEach((color, kind) => {
      for (let dot = 0; dot < 4; dot++) {
        const turn = dot * 1.7 + kind * 0.8 + tree.x;
        drawDot(c, { x: top.x + Math.cos(turn) * unit * 0.33, y: top.y + Math.sin(turn) * unit * 0.3 }, color, unit * 0.075);
      }
    });
    return;
  }

  // Three skirts, the widest at the bottom.
  for (let skirt = 0; skirt < 3; skirt++) {
    const wide = unit * (0.56 - skirt * 0.13);
    const bottom = foot.y - unit * (0.34 + skirt * 0.4);
    const tip = { x: foot.x + lean * (1 + skirt * 0.5), y: bottom - unit * 0.68 };
    const half = (side: -1 | 1, color: string) => {
      c.beginPath();
      c.moveTo(tip.x, tip.y);
      c.lineTo(foot.x + side * wide, bottom);
      c.quadraticCurveTo(foot.x + side * wide * 0.5, bottom + unit * 0.13, foot.x, bottom + unit * 0.14);
      c.closePath();
      c.fillStyle = color;
      c.fill();
    };
    half(-1, light);
    half(1, dark);
    if (tree.snow) {
      c.beginPath();
      c.moveTo(tip.x, tip.y - unit * 0.02);
      c.lineTo(tip.x + wide * 0.46, tip.y + unit * 0.3);
      c.quadraticCurveTo(tip.x + wide * 0.2, tip.y + unit * 0.24, tip.x + wide * 0.08, tip.y + unit * 0.36);
      c.quadraticCurveTo(tip.x - wide * 0.15, tip.y + unit * 0.24, tip.x - wide * 0.46, tip.y + unit * 0.3);
      c.closePath();
      c.fillStyle = look.snow;
      c.fill();
    }
  }
  tree.dots.forEach((color, kind) => {
    for (let dot = 0; dot < 4; dot++) {
      const turn = dot * 2.1 + kind * 1.1 + tree.x;
      const up = 0.5 + dot * 0.24;
      drawDot(c, { x: foot.x + Math.cos(turn) * unit * (0.36 - dot * 0.06), y: foot.y - unit * up }, color, unit * 0.055);
    }
  });
}
