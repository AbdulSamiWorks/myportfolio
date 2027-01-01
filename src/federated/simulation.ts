import {
  accuracy,
  average,
  createOptimizer,
  createWeights,
  trainLocally,
  type Optimizer,
  type Sample,
  type Weights,
} from "./network.ts";
import { createHospitalRecords, createTestRecords, HOSPITAL_COUNT } from "./eye.ts";
import { seededRandom } from "../shared/random.ts";

/**
 * Federated learning, for real, on five pretend hospitals.
 *
 * With a server: everyone starts from the shared model, trains on their own
 * records, sends back the new weights, and the server averages them.
 *
 * Without one: each hospital keeps its own copy and averages it with the two
 * hospitals next to it. Slower, but nothing sits in the middle.
 */
export type Topology = "server" | "ring";

const FIRST_WEIGHTS_SEED = 2;
const PASSES = 2;
const LEARNING_RATE = 0.03;
/** After this many rounds a hospital on its own has learned all it can. */
const ALONE_ROUNDS = 60;

export class Simulation {
  readonly records: readonly Sample[][] = createHospitalRecords();
  private readonly test = createTestRecords();

  round = 0;
  topology: Topology = "server";
  readonly plugged: boolean[] = Array(HOSPITAL_COUNT).fill(true);

  private shared!: Weights;
  private copies!: Weights[];
  private optimizers!: Optimizer[];
  private alone!: Weights[];
  private aloneOptimizers!: Optimizer[];
  private aloneBest = 0;

  constructor() {
    this.restart();
  }

  restart(topology: Topology = this.topology): void {
    const first = () => createWeights(seededRandom(FIRST_WEIGHTS_SEED));
    const each = <T>(make: () => T) => Array.from({ length: HOSPITAL_COUNT }, make);
    this.topology = topology;
    this.round = 0;
    this.shared = first();
    this.copies = each(first);
    this.optimizers = each(createOptimizer);
    this.alone = each(first);
    this.aloneOptimizers = each(createOptimizer);
    this.aloneBest = accuracy(this.alone[0], this.test);
  }

  /** One round of training. Hospitals that are unplugged take no part. */
  step(): void {
    this.round++;
    const online = this.online();
    if (online.length > 0) {
      if (this.topology === "server") this.serverRound(online);
      else this.ringRound(online);
    }
    if (this.round <= ALONE_ROUNDS) this.trainAlone();
  }

  /** The model to draw: the shared one, or one hospital's copy when there is no server. */
  model(): Weights {
    return this.topology === "server" ? this.shared : this.copies[this.online()[0] ?? 0];
  }

  /** How often the model is right on points that no hospital has. */
  together(): number {
    return accuracy(this.model(), this.test);
  }

  /** The best any single hospital manages without the others. */
  aloneAtBest(): number {
    return this.aloneBest;
  }

  online(): number[] {
    return this.plugged.flatMap((on, hospital) => (on ? [hospital] : []));
  }

  /** The next plugged-in hospital around the ring. */
  neighbour(hospital: number, direction: 1 | -1): number {
    for (let step = 1; step < HOSPITAL_COUNT; step++) {
      const other = (hospital + direction * step + HOSPITAL_COUNT * step) % HOSPITAL_COUNT;
      if (this.plugged[other]) return other;
    }
    return hospital;
  }

  private serverRound(online: number[]): void {
    const trained = online.map((hospital) => {
      const weights = this.shared.slice();
      this.trainHospital(hospital, weights);
      return weights;
    });
    this.shared = average(trained);
    for (const hospital of online) this.copies[hospital] = this.shared;
  }

  private ringRound(online: number[]): void {
    const trained = new Map<number, Weights>();
    for (const hospital of online) {
      const weights = this.copies[hospital].slice();
      this.trainHospital(hospital, weights);
      trained.set(hospital, weights);
    }
    for (const hospital of online) {
      const group = new Set([hospital, this.neighbour(hospital, 1), this.neighbour(hospital, -1)]);
      this.copies[hospital] = average([...group].map((member) => trained.get(member)!));
    }
  }

  private trainHospital(hospital: number, weights: Weights): void {
    trainLocally(weights, this.records[hospital], this.optimizers[hospital], PASSES, LEARNING_RATE);
  }

  private trainAlone(): void {
    this.alone.forEach((weights, hospital) => {
      trainLocally(weights, this.records[hospital], this.aloneOptimizers[hospital], PASSES, LEARNING_RATE);
    });
    if (this.round % 4 === 0 || this.round === 1) {
      this.aloneBest = Math.max(...this.alone.map((weights) => accuracy(weights, this.test)));
    }
  }
}
