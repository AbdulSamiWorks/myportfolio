/** Everything that falls is drawn here: small, flat and soft, so the words always win. */
const TAU = Math.PI * 2;

export type Kind = "flake" | "crystal" | "petal" | "leaf" | "jasmine" | "drop" | "star" | "seed";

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
  c.strokeStyle = piece.color;
  c.lineJoin = "round";
  c.lineCap = "round";
  PAINTERS[piece.kind](c, piece);
  c.restore();
}

const PAINTERS: Record<Kind, (c: Canvas, piece: Piece) => void> = {
  /** White with a soft shade under it: snow against the sky, and still there on a white card. */
  flake(c, { size }) {
    c.globalAlpha = 0.34;
    c.beginPath();
    c.arc(0, 0.5, size + 0.8, 0, TAU);
    c.fill();
    c.globalAlpha = 1;
    c.fillStyle = "#FFFFFF";
    c.beginPath();
    c.arc(0, 0, size, 0, TAU);
    c.fill();
  },

  crystal(c, { size }) {
    const arms = new Path2D();
    for (let arm = 0; arm < 6; arm++) {
      const angle = (arm * TAU) / 6;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      arms.moveTo(0, 0);
      arms.lineTo(cos * size, sin * size);
      const from = size * 0.58;
      const tip = size * 0.34;
      for (const side of [-0.9, 0.9]) {
        arms.moveTo(cos * from, sin * from);
        arms.lineTo(cos * from + Math.cos(angle + side) * tip, sin * from + Math.sin(angle + side) * tip);
      }
    }
    c.globalAlpha = 0.5;
    c.lineWidth = 2;
    c.stroke(arms);
    c.globalAlpha = 1;
    c.lineWidth = 1.1;
    c.strokeStyle = "#FFFFFF";
    c.stroke(arms);
  },

  petal(c, { size }) {
    c.globalAlpha = 0.8;
    c.beginPath();
    c.moveTo(0, -size);
    c.bezierCurveTo(size * 0.95, -size * 0.7, size * 0.75, size * 0.55, 0, size * 0.8);
    c.bezierCurveTo(-size * 0.75, size * 0.55, -size * 0.95, -size * 0.7, 0, -size);
    c.fill();
  },

  leaf(c, { size }) {
    c.globalAlpha = 0.85;
    c.beginPath();
    c.moveTo(0, -size);
    c.quadraticCurveTo(size * 0.85, -size * 0.3, 0, size);
    c.quadraticCurveTo(-size * 0.85, -size * 0.3, 0, -size);
    c.fill();
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(0, size * 0.9);
    c.lineTo(0, size * 1.4);
    c.stroke();
  },

  /** Pakistan's national flower. */
  jasmine(c, { size, color }) {
    c.globalAlpha = 0.95;
    c.fillStyle = "#FFFFFF";
    c.lineWidth = 0.9;
    for (let petal = 0; petal < 5; petal++) {
      c.save();
      c.rotate((petal * TAU) / 5);
      c.beginPath();
      c.ellipse(0, -size * 0.62, size * 0.36, size * 0.58, 0, 0, TAU);
      c.fill();
      c.stroke();
      c.restore();
    }
    c.fillStyle = color;
    c.beginPath();
    c.arc(0, 0, size * 0.2, 0, TAU);
    c.fill();
  },

  drop(c, { size }) {
    c.globalAlpha = 0.6;
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(0, -size);
    c.lineTo(0, size);
    c.stroke();
  },

  star(c, { size, phase }) {
    c.globalAlpha = 0.45 + 0.4 * Math.sin(phase);
    const waist = size * 0.24;
    c.beginPath();
    for (let point = 0; point < 8; point++) {
      const radius = point % 2 === 0 ? size : waist;
      const angle = (point * TAU) / 8 - Math.PI / 2;
      c.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
    }
    c.closePath();
    c.fill();
  },

  seed(c, { size }) {
    c.globalAlpha = 0.75;
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(0, size * 1.2);
    c.lineTo(0, 0);
    for (let hair = -2; hair <= 2; hair++) {
      const angle = -Math.PI / 2 + hair * 0.42;
      c.moveTo(0, 0);
      c.lineTo(Math.cos(angle) * size, Math.sin(angle) * size);
    }
    c.stroke();
    c.beginPath();
    c.ellipse(0, size * 1.3, 1.1, 2, 0, 0, TAU);
    c.fill();
  },
};
