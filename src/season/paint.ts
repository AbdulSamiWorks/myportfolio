/** Everything that falls is drawn here, in the same flat, outlined style as the site. */
export const INK = "#0A0A0A";
/** Snow is outlined in blue, so it never competes with the black text under it. */
const ICE = "#2F6FED";
const TAU = Math.PI * 2;

export type Kind = "flake" | "crystal" | "paper" | "petal" | "leaf" | "drop" | "star" | "seed";

export interface Piece {
  kind: Kind;
  x: number;
  y: number;
  size: number;
  color: string;
  /** Rotation in radians. */
  turn: number;
  /** Position in the sway or flutter cycle. */
  phase: number;
}

type Canvas = CanvasRenderingContext2D;

export function paint(c: Canvas, piece: Piece): void {
  c.save();
  c.translate(piece.x, piece.y);
  c.rotate(piece.turn);
  c.fillStyle = piece.color;
  c.strokeStyle = INK;
  c.lineJoin = "round";
  c.lineCap = "round";
  PAINTERS[piece.kind](c, piece);
  c.restore();
}

const PAINTERS: Record<Kind, (c: Canvas, piece: Piece) => void> = {
  flake(c, { size }) {
    c.beginPath();
    c.arc(0, 0, size, 0, TAU);
    c.fill();
    c.lineWidth = size > 2.8 ? 1.75 : 1.25;
    c.strokeStyle = ICE;
    c.stroke();
  },

  crystal(c, { size }) {
    c.lineWidth = 1.9;
    c.strokeStyle = ICE;
    c.beginPath();
    for (let arm = 0; arm < 6; arm++) {
      const angle = (arm * TAU) / 6;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      c.moveTo(0, 0);
      c.lineTo(cos * size, sin * size);
      const from = size * 0.58;
      const tip = size * 0.34;
      for (const side of [-0.9, 0.9]) {
        c.moveTo(cos * from, sin * from);
        c.lineTo(
          cos * from + Math.cos(angle + side) * tip,
          sin * from + Math.sin(angle + side) * tip,
        );
      }
    }
    c.stroke();
  },

  paper(c, { size, phase }) {
    // Paper flips in the air: squash it so it seems to turn towards you.
    const height = Math.max(0.25, Math.abs(Math.cos(phase))) * size * 1.5;
    c.beginPath();
    c.rect(-size / 2, -height / 2, size, height);
    c.fill();
    c.lineWidth = 1.75;
    c.stroke();
  },

  petal(c, { size }) {
    c.beginPath();
    c.moveTo(0, -size);
    c.bezierCurveTo(size * 0.95, -size * 0.7, size * 0.75, size * 0.55, 0, size * 0.8);
    c.bezierCurveTo(-size * 0.75, size * 0.55, -size * 0.95, -size * 0.7, 0, -size);
    c.fill();
    c.lineWidth = 1.75;
    c.stroke();
  },

  leaf(c, { size }) {
    c.beginPath();
    c.moveTo(0, -size);
    c.quadraticCurveTo(size * 0.9, -size * 0.35, 0, size);
    c.quadraticCurveTo(-size * 0.9, -size * 0.35, 0, -size);
    c.fill();
    c.lineWidth = 1.75;
    c.stroke();
    c.beginPath();
    c.moveTo(0, -size * 0.5);
    c.lineTo(0, size * 1.45);
    c.stroke();
  },

  drop(c, { size, color }) {
    c.strokeStyle = color;
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(0, -size);
    c.lineTo(0, size);
    c.stroke();
  },

  star(c, { size, phase }) {
    const glow = size * (0.72 + 0.28 * Math.sin(phase));
    const waist = glow * 0.28;
    c.beginPath();
    for (let point = 0; point < 8; point++) {
      const radius = point % 2 === 0 ? glow : waist;
      const angle = (point * TAU) / 8 - Math.PI / 2;
      c.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
    }
    c.closePath();
    c.fill();
    c.lineWidth = 1.5;
    c.stroke();
  },

  seed(c, { size }) {
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(0, size * 1.1);
    c.lineTo(0, 0);
    for (let hair = -2; hair <= 2; hair++) {
      const angle = -Math.PI / 2 + hair * 0.42;
      c.moveTo(0, 0);
      c.lineTo(Math.cos(angle) * size, Math.sin(angle) * size);
    }
    c.stroke();
    c.beginPath();
    c.ellipse(0, size * 1.25, 1.6, 2.8, 0, 0, TAU);
    c.fillStyle = INK;
    c.fill();
  },
};
