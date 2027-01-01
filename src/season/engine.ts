import { Fireworks } from "./fireworks.ts";
import { Meadow } from "./meadow.ts";
import { paint, type Kind, type Piece } from "./paint.ts";
import type { Scene } from "./scenes.ts";
import { Surface, type Settle } from "./surface.ts";

/**
 * Runs the falling, settling and growing on two canvases. Small flakes and rain
 * fall in front of the page. Anything big enough to hide a word falls behind it.
 * Neither takes clicks. Both slow down while you read and stop when the tab is
 * hidden.
 */
interface Flying extends Piece {
  speed: number;
  drift: number;
  spin: number;
  flutter: number;
}

interface Splash {
  x: number;
  y: number;
  age: number;
}

/** A card edge that things can settle on. It has its own small canvas, so it
 *  scrolls with the card instead of lagging behind it. */
interface Ledge {
  card: HTMLElement;
  canvas: HTMLCanvasElement;
  surface: Surface;
  box: DOMRect;
  visible: boolean;
  dirty: boolean;
}

const LEDGE_HEIGHT = 15;
const LEDGE_CANVAS = 26;
const MAX_PIXEL_RATIO = 2;

const between = (low: number, high: number) => low + Math.random() * (high - low);
const pick = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];

export class SeasonEngine {
  private readonly front: CanvasRenderingContext2D;
  private readonly back: CanvasRenderingContext2D;
  private readonly still: boolean;
  private readonly ground: Surface;
  private readonly meadow = new Meadow();
  private readonly fireworks = new Fireworks();
  private readonly ledges = new Set<Ledge>();
  private readonly watcher: IntersectionObserver;

  private scene: Scene | null = null;
  private flying: Flying[] = [];
  private splashes: Splash[] = [];
  private width = 0;
  private height = 0;
  private frame = 0;
  private last = 0;
  private time = 0;

  constructor(front: HTMLCanvasElement, back: HTMLCanvasElement, still: boolean) {
    this.front = front.getContext("2d")!;
    this.back = back.getContext("2d")!;
    this.still = still;
    const small = window.innerWidth < 640;
    this.ground = new Surface({ maxHeight: small ? 24 : 40, maxPieces: small ? 46 : 110, taper: false });
    this.watcher = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        for (const ledge of this.ledges) {
          if (ledge.card === entry.target) ledge.visible = entry.isIntersecting;
        }
      }
    });
    window.addEventListener("resize", this.measure);
    window.addEventListener("pointermove", this.onPointer, { passive: true });
    document.addEventListener("visibilitychange", this.onVisibility);
    this.measure();
  }

  destroy(): void {
    this.stop();
    this.watcher.disconnect();
    window.removeEventListener("resize", this.measure);
    window.removeEventListener("pointermove", this.onPointer);
    document.removeEventListener("visibilitychange", this.onVisibility);
  }

  /** `null` turns everything off and sweeps the page clean. */
  show(scene: Scene | null): void {
    this.scene = scene;
    this.flying = [];
    this.splashes = [];
    this.fireworks.reset();
    const settle = settleFor(scene);
    this.ground.reset(settle, this.width, this.still ? 0.75 : 0.34);
    this.meadow.reset(
      this.width,
      scene?.id === "spring" ? "spring" : scene?.id === "summer" ? "summer" : "none",
    );
    for (const ledge of this.ledges) this.clearLedge(ledge, settle);

    if (!scene) {
      this.stop();
      this.wipe();
      return;
    }
    if (this.still) {
      this.paintStill(scene);
      return;
    }
    for (let i = 0; i < this.wanted(scene); i++) this.flying.push(this.launch(scene, true));
    this.start();
  }

  addLedge(card: HTMLElement, canvas: HTMLCanvasElement): () => void {
    const ledge: Ledge = {
      card,
      canvas,
      surface: new Surface({ maxHeight: LEDGE_HEIGHT, maxPieces: 9, taper: true }),
      box: card.getBoundingClientRect(),
      visible: false,
      dirty: true,
    };
    this.ledges.add(ledge);
    this.watcher.observe(card);
    this.clearLedge(ledge, settleFor(this.scene));
    return () => {
      this.watcher.unobserve(card);
      this.ledges.delete(ledge);
    };
  }

  // ---- Running --------------------------------------------------------------

  private start(): void {
    if (this.frame !== 0 || document.hidden) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  private stop(): void {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  private onVisibility = (): void => {
    if (document.hidden) this.stop();
    else if (this.scene && !this.still) this.start();
  };

  private measure = (): void => {
    const ratio = Math.min(MAX_PIXEL_RATIO, window.devicePixelRatio || 1);
    const width = document.documentElement.clientWidth;
    const height = window.innerHeight;
    // Phones change the height when the address bar hides. Nothing needs redoing then.
    for (const context of [this.front, this.back]) {
      const { canvas } = context;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    const widthChanged = width !== this.width;
    this.width = width;
    this.height = height;
    if (!widthChanged) return;
    this.ground.resize(width);
    for (const ledge of this.ledges) this.sizeLedge(ledge);
    if (this.still && this.scene) this.paintStill(this.scene);
  };

  private wipe(): void {
    this.front.clearRect(0, 0, this.width, this.height);
    this.back.clearRect(0, 0, this.width, this.height);
  }

  private tick = (now: number): void => {
    this.frame = requestAnimationFrame(this.tick);
    const scene = this.scene;
    if (!scene) return;
    const seconds = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.time += seconds;

    this.wipe();

    for (const ledge of this.ledges) {
      if (ledge.visible) ledge.box = ledge.card.getBoundingClientRect();
    }

    const wanted = this.wanted(scene);
    if (this.flying.length < wanted && Math.random() < 0.4) this.flying.push(this.launch(scene, false));

    this.flying = this.flying.filter((piece) => {
      const before = piece.y;
      this.move(piece, seconds);
      const landed = this.land(piece, before);
      const gone = landed || piece.x < -40 || piece.x > this.width + 40 || piece.y < -60;
      if (!gone) {
        paint(HIDES_NOTHING.has(piece.kind) ? this.front : this.back, piece);
        return true;
      }
      if (this.flying.length > wanted) return false;
      Object.assign(piece, this.launch(scene, false));
      return true;
    });

    if (scene.fireworks) {
      this.fireworks.paint(this.back, seconds, this.width, this.height, scene.colors, this.calm() > 0.9);
    }
    this.paintSplashes(seconds);
    this.paintGround(seconds);

    for (const ledge of this.ledges) if (ledge.dirty && ledge.visible) this.paintLedge(ledge);
  };

  private paintGround(seconds: number): void {
    const c = this.front;
    c.save();
    c.translate(0, this.height);
    this.meadow.paint(c, seconds, this.time);
    this.ground.paint(c, this.time);
    c.restore();
  }

  // ---- In the air -----------------------------------------------------------

  /** 1 at the top of the page, easing down to 0.35 once the visitor is reading. */
  private calm(): number {
    const read = window.scrollY / Math.max(1, this.height) - 0.35;
    return 1 - 0.65 * Math.min(1, Math.max(0, read));
  }

  private wanted(scene: Scene): number {
    const area = this.width * this.height;
    const per = { snow: 15000, party: 24000, petals: 30000, leaves: 34000, rain: 14000, stars: 36000, seeds: 90000 };
    const count = (area / per[scene.air]) * scene.strength * this.calm();
    return Math.round(Math.min(100, Math.max(6, count)));
  }

  private launch(scene: Scene, anywhere: boolean): Flying {
    const kind = this.kindFor(scene);
    const shape = SHAPES[kind];
    const size = between(shape.size[0], shape.size[1]);
    const fromSide = kind === "seed";
    return {
      kind,
      size,
      color: kind === "flake" ? "#FFFFFF" : pick(scene.colors),
      x: fromSide && !anywhere ? -20 : between(-20, this.width + 20),
      y: anywhere
        ? between(-20, this.height * 0.92)
        : kind === "star"
          ? this.height * between(0.85, 1.02)
          : fromSide
            ? between(this.height * 0.15, this.height * 0.8)
            : between(-60, -14),
      turn: kind === "drop" ? 0.16 : shape.spins ? between(0, Math.PI * 2) : 0,
      phase: between(0, Math.PI * 2),
      speed: between(shape.speed[0], shape.speed[1]) * (kind === "flake" ? 0.7 + size / 9 : 1),
      drift: between(-1, 1),
      spin: shape.spins ? between(-1.4, 1.4) : 0,
      flutter: between(0.8, 1.8),
    };
  }

  private kindFor(scene: Scene): Kind {
    switch (scene.air) {
      case "snow":
        if (scene.fireworks && Math.random() < 0.3) return "paper";
        return Math.random() < 0.34 ? "crystal" : "flake";
      case "party":
        return "paper";
      case "petals":
        return "petal";
      case "leaves":
        return "leaf";
      case "rain":
        return "drop";
      case "stars":
        return "star";
      case "seeds":
        return "seed";
    }
  }

  private move(piece: Flying, seconds: number): void {
    piece.phase += piece.flutter * seconds * (piece.kind === "paper" ? 3.2 : 1);
    piece.turn += piece.spin * seconds;
    switch (piece.kind) {
      case "star":
        piece.y -= piece.speed * seconds;
        piece.x += Math.sin(piece.phase * 0.6) * 5 * seconds;
        break;
      case "seed":
        piece.x += piece.speed * seconds;
        piece.y += Math.sin(piece.phase) * 14 * seconds;
        piece.turn = Math.sin(piece.phase * 0.8) * 0.25;
        break;
      case "drop":
        piece.y += piece.speed * seconds;
        piece.x -= piece.speed * 0.16 * seconds;
        break;
      default: {
        const swing = piece.kind === "leaf" || piece.kind === "petal" ? 46 : 20;
        piece.y += piece.speed * seconds;
        piece.x += (piece.drift * 12 + Math.sin(piece.phase) * swing) * seconds;
      }
    }
  }

  private land(piece: Flying, before: number): boolean {
    if (piece.kind === "star" || piece.kind === "seed") return false;

    for (const ledge of this.ledges) {
      const { box } = ledge;
      if (!ledge.visible || piece.x < box.left || piece.x > box.right) continue;
      const top = box.top - ledge.surface.heightAt(piece.x - box.left);
      if (before > top || piece.y < top) continue;
      if (piece.kind === "drop") {
        this.splashes.push({ x: piece.x, y: box.top, age: 0 });
        return true;
      }
      if (ledge.surface.catch(piece, piece.x - box.left)) {
        ledge.dirty = true;
        return true;
      }
    }

    const floor = this.height - this.ground.heightAt(piece.x);
    if (piece.y < floor) return false;
    this.ground.catch(piece, piece.x);
    if (piece.kind === "drop") this.splashes.push({ x: piece.x, y: floor, age: 0 });
    return true;
  }

  private paintSplashes(seconds: number): void {
    const c = this.front;
    this.splashes = this.splashes.filter((splash) => (splash.age += seconds) < 0.22);
    c.strokeStyle = "#2563EB";
    c.lineWidth = 2;
    c.lineCap = "round";
    for (const { x, y, age } of this.splashes) {
      const spread = 3 + age * 34;
      c.beginPath();
      c.moveTo(x - spread * 0.5, y - 2);
      c.lineTo(x - spread, y - 3 - spread * 0.55);
      c.moveTo(x + spread * 0.5, y - 2);
      c.lineTo(x + spread, y - 3 - spread * 0.55);
      c.stroke();
    }
  }

  /** Brushing the bottom of the screen clears the snow and kicks some up. */
  private onPointer = (event: PointerEvent): void => {
    if (!this.scene || this.still || event.clientY < this.height - 64) return;
    const moved = this.ground.brush(event.clientX, 46);
    if (moved < 9 || this.flying.length > 130) return;
    const flake = this.launch(this.scene, false);
    if (flake.kind !== "flake") return;
    flake.x = event.clientX + between(-24, 24);
    flake.y = this.height - between(34, 78);
    this.flying.push(flake);
  };

  // ---- On the cards ---------------------------------------------------------

  private clearLedge(ledge: Ledge, settle: Settle): void {
    const allowed = settle === "water" ? "nothing" : settle;
    ledge.surface.reset(allowed, ledge.card.offsetWidth, this.still ? 0.7 : 0.22);
    this.sizeLedge(ledge);
  }

  private sizeLedge(ledge: Ledge): void {
    const ratio = Math.min(MAX_PIXEL_RATIO, window.devicePixelRatio || 1);
    const width = ledge.card.offsetWidth;
    ledge.canvas.width = Math.round(width * ratio);
    ledge.canvas.height = Math.round(LEDGE_CANVAS * ratio);
    ledge.canvas.style.width = `${width}px`;
    ledge.canvas.style.height = `${LEDGE_CANVAS}px`;
    ledge.surface.resize(width);
    this.paintLedge(ledge);
  }

  private paintLedge(ledge: Ledge): void {
    const c = ledge.canvas.getContext("2d")!;
    const ratio = ledge.canvas.width / Math.max(1, ledge.card.offsetWidth);
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    c.clearRect(0, 0, ledge.card.offsetWidth, LEDGE_CANVAS);
    c.translate(0, LEDGE_CANVAS);
    ledge.surface.paint(c, 0);
    ledge.dirty = false;
  }

  // ---- Less motion ----------------------------------------------------------

  /** One still picture: settled snow or flowers, and nothing moving. */
  private paintStill(scene: Scene): void {
    this.wipe();
    const settle = settleFor(scene);
    if (settle === "pieces") {
      for (let i = 0; i < 60; i++) {
        const piece = this.launch(scene, true);
        this.ground.catch(piece, piece.x);
      }
    }
    this.meadow.finish();
    this.paintGround(0);
  }
}

/** Too small or too fast to get in the way of reading, so these fall in front. */
const HIDES_NOTHING = new Set<Kind>(["flake", "drop"]);

const SHAPES: Record<
  Kind,
  { size: [number, number]; speed: [number, number]; spins: boolean }
> = {
  flake: { size: [1.6, 3.8], speed: [38, 72], spins: false },
  crystal: { size: [5, 9.5], speed: [34, 52], spins: true },
  paper: { size: [6, 10], speed: [60, 105], spins: true },
  petal: { size: [5, 8], speed: [38, 62], spins: true },
  leaf: { size: [7, 11], speed: [42, 70], spins: true },
  drop: { size: [6, 11], speed: [620, 860], spins: false },
  star: { size: [3.5, 8], speed: [6, 14], spins: false },
  seed: { size: [6, 9], speed: [22, 40], spins: false },
};

function settleFor(scene: Scene | null): Settle {
  switch (scene?.air) {
    case "snow":
      return "snow";
    case "party":
    case "petals":
    case "leaves":
      return "pieces";
    case "rain":
      return "water";
    default:
      return "nothing";
  }
}
