import { readLook, whenLookChanges, type Look } from "../shared/draw.ts";
import { paint, type Kind, type Piece } from "./paint.ts";
import type { Scene } from "./scenes.ts";
import { Surface, type Settle } from "./surface.ts";

/**
 * Runs the falling and settling on two canvases. Small flakes and rain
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

const LEDGE_HEIGHT = 9;
const LEDGE_CANVAS = 16;
const MAX_PIXEL_RATIO = 2;

const between = (low: number, high: number) => low + Math.random() * (high - low);
const pick = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];

export class SeasonEngine {
  private readonly front: CanvasRenderingContext2D;
  private readonly back: CanvasRenderingContext2D;
  private readonly still: boolean;
  private readonly ground: Surface;
  private readonly ledges = new Set<Ledge>();
  private readonly watcher: IntersectionObserver;

  private scene: Scene | null = null;
  private flying: Flying[] = [];
  private splashes: Splash[] = [];
  private width = 0;
  private height = 0;
  private frame = 0;
  private last = 0;
  private look: Look = readLook();
  private readonly forgetLook: () => void;

  constructor(front: HTMLCanvasElement, back: HTMLCanvasElement, still: boolean) {
    this.front = front.getContext("2d")!;
    this.back = back.getContext("2d")!;
    this.still = still;
    const small = window.innerWidth < 640;
    this.ground = new Surface({ maxHeight: small ? 18 : 28, maxPieces: small ? 16 : 40, taper: false });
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
    this.forgetLook = whenLookChanges(() => {
      this.look = readLook();
      this.show(this.scene);
    });
    this.measure();
  }

  destroy(): void {
    this.stop();
    this.forgetLook();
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
    const settle = settleFor(scene);
    this.ground.reset(settle, this.width, this.still ? 0.75 : 0.34);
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
      surface: new Surface({ maxHeight: LEDGE_HEIGHT, maxPieces: 5, taper: true }),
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

    this.paintSplashes(seconds);
    this.paintGround();

    for (const ledge of this.ledges) if (ledge.dirty && ledge.visible) this.paintLedge(ledge);
  };

  private paintGround(): void {
    const c = this.front;
    c.save();
    c.translate(0, this.height);
    this.ground.paint(c, this.snow());
    c.restore();
  }

  private snow() {
    return { snow: this.look.snow, edge: this.look["snow-edge"] };
  }

  // ---- In the air -----------------------------------------------------------

  /** 1 at the top of the page, easing down to 0.35 once the visitor is reading. */
  private calm(): number {
    const read = window.scrollY / Math.max(1, this.height) - 0.35;
    return 1 - 0.65 * Math.min(1, Math.max(0, read));
  }

  private wanted(scene: Scene): number {
    const area = this.width * this.height;
    const per = { snow: 15000, petals: 46000, leaves: 52000, jasmine: 46000, rain: 16000, stars: 34000, seeds: 110000 };
    const count = (area / per[scene.air]) * scene.strength * this.calm();
    return Math.round(Math.min(90, Math.max(4, count)));
  }

  private launch(scene: Scene, anywhere: boolean): Flying {
    const kind = this.kindFor(scene);
    const shape = SHAPES[kind];
    const size = between(shape.size[0], shape.size[1]);
    const fromSide = kind === "seed";
    return {
      kind,
      size,
      color: this.colorFor(kind, scene),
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

  private colorFor(kind: Kind, scene: Scene): string {
    if (kind === "flake" || kind === "crystal" || kind === "drop") return this.look.flake;
    if (kind === "seed") return this.look.soft;
    return pick(scene.colors);
  }

  private kindFor(scene: Scene): Kind {
    switch (scene.air) {
      case "snow":
        return Math.random() < 0.14 ? "crystal" : "flake";
      case "jasmine":
        return "jasmine";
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
    piece.phase += piece.flutter * seconds;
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
        const swing = piece.kind === "flake" || piece.kind === "crystal" ? 16 : 40;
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
    c.strokeStyle = this.look.flake;
    c.lineWidth = 1.1;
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
    ledge.surface.reset(settle, ledge.card.offsetWidth, this.still ? 0.7 : 0.25);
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
    ledge.surface.paint(c, this.snow());
    ledge.dirty = false;
  }

  // ---- Less motion ----------------------------------------------------------

  /** One still picture: settled snow, leaves or petals, and nothing moving. */
  private paintStill(scene: Scene): void {
    this.wipe();
    const settle = settleFor(scene);
    if (settle === "pieces") {
      for (let i = 0; i < 24; i++) {
        const piece = this.launch(scene, true);
        this.ground.catch(piece, piece.x);
      }
    }
    this.paintGround();
  }
}

/** Too small or too fast to get in the way of reading, so these fall in front. */
const HIDES_NOTHING = new Set<Kind>(["flake", "drop"]);

const SHAPES: Record<
  Kind,
  { size: [number, number]; speed: [number, number]; spins: boolean }
> = {
  flake: { size: [1.1, 3.3], speed: [26, 54], spins: false },
  crystal: { size: [4, 7], speed: [24, 38], spins: true },
  petal: { size: [4, 6.5], speed: [26, 44], spins: true },
  leaf: { size: [5.5, 9], speed: [30, 50], spins: true },
  jasmine: { size: [5, 7.5], speed: [26, 42], spins: true },
  drop: { size: [5, 9], speed: [560, 780], spins: false },
  star: { size: [2.5, 5.5], speed: [3, 8], spins: false },
  seed: { size: [5, 8], speed: [18, 32], spins: false },
};

function settleFor(scene: Scene | null): Settle {
  switch (scene?.air) {
    case "snow":
      return "snow";
    case "petals":
    case "leaves":
    case "jasmine":
      return "pieces";
    default:
      return "nothing";
  }
}
