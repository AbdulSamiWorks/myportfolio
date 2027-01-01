import { INK } from "./paint.ts";

/** Grass and flowers that grow along the bottom of the screen in spring and summer. */
interface Stem {
  x: number;
  height: number;
  flower: "none" | "daisy" | "tulip" | "sunflower";
  color: string;
  /** When it starts growing, in seconds. */
  delay: number;
}

const TAU = Math.PI * 2;
const GREEN = "#22C55E";
const SPRING = ["#F9A8D4", "#E9B8FF", "#FACC15", "#FFA48E"];

export class Meadow {
  private stems: Stem[] = [];
  private age = 0;

  reset(width: number, kind: "spring" | "summer" | "none"): void {
    this.stems = [];
    this.age = 0;
    if (kind === "none") return;
    for (let x = 8; x < width; x += 12 + Math.random() * 20) {
      const blooms = Math.random() < 0.3;
      const flower = !blooms
        ? "none"
        : kind === "summer"
          ? Math.random() < 0.55
            ? "sunflower"
            : "daisy"
          : Math.random() < 0.5
            ? "tulip"
            : "daisy";
      this.stems.push({
        x,
        height: blooms ? 20 + Math.random() * 20 : 8 + Math.random() * 12,
        flower,
        color: SPRING[Math.floor(Math.random() * SPRING.length)],
        delay: blooms ? 2 + Math.random() * 14 : Math.random() * 4,
      });
    }
  }

  /** Skips the growing, for visitors who asked for less motion. */
  finish(): void {
    this.age = 999;
  }

  paint(c: CanvasRenderingContext2D, seconds: number, time: number): void {
    if (this.stems.length === 0) return;
    this.age += seconds;
    c.lineCap = "round";
    c.lineJoin = "round";
    for (const stem of this.stems) {
      const grown = Math.min(1, Math.max(0, (this.age - stem.delay) / 3));
      if (grown === 0) continue;
      const ease = 1 - (1 - grown) ** 3;
      const height = stem.height * ease;
      const sway = Math.sin(time * 1.1 + stem.x * 0.05) * 1.6;
      if (stem.flower === "none") this.paintGrass(c, stem.x, height, sway);
      else this.paintFlower(c, stem, height, sway, ease);
    }
  }

  private paintGrass(c: CanvasRenderingContext2D, x: number, height: number, sway: number): void {
    for (const [lean, length] of [
      [-5, 0.75],
      [0, 1],
      [5, 0.8],
    ]) {
      c.beginPath();
      c.moveTo(x, 2);
      c.quadraticCurveTo(x, -height * 0.5, x + lean + sway, -height * length);
      c.lineWidth = 5;
      c.strokeStyle = INK;
      c.stroke();
      c.lineWidth = 2.2;
      c.strokeStyle = GREEN;
      c.stroke();
    }
  }

  private paintFlower(
    c: CanvasRenderingContext2D,
    { x, flower, color }: Stem,
    height: number,
    sway: number,
    ease: number,
  ): void {
    c.beginPath();
    c.moveTo(x, 2);
    c.quadraticCurveTo(x, -height * 0.5, x + sway, -height);
    c.lineWidth = 5;
    c.strokeStyle = INK;
    c.stroke();
    c.lineWidth = 2.2;
    c.strokeStyle = GREEN;
    c.stroke();

    c.save();
    c.translate(x + sway, -height);
    c.scale(ease, ease);
    c.strokeStyle = INK;
    c.lineWidth = 2;
    if (flower === "tulip") {
      c.beginPath();
      c.moveTo(-6, -8);
      c.lineTo(-3, -4);
      c.lineTo(0, -9);
      c.lineTo(3, -4);
      c.lineTo(6, -8);
      c.quadraticCurveTo(7, 3, 0, 3);
      c.quadraticCurveTo(-7, 3, -6, -8);
      c.fillStyle = color;
      c.fill();
      c.stroke();
    } else {
      const sunny = flower === "sunflower";
      const petals = sunny ? 9 : 6;
      c.fillStyle = sunny ? "#FACC15" : "#FFFFFF";
      for (let petal = 0; petal < petals; petal++) {
        const angle = (petal * TAU) / petals;
        c.beginPath();
        c.ellipse(Math.cos(angle) * 5.5, Math.sin(angle) * 5.5, 4, 2.6, angle, 0, TAU);
        c.fill();
        c.stroke();
      }
      c.beginPath();
      c.arc(0, 0, sunny ? 4 : 3, 0, TAU);
      c.fillStyle = sunny ? "#92400E" : "#FACC15";
      c.fill();
      c.stroke();
    }
    c.restore();
  }
}
