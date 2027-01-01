/**
 * A tiny neural network, written from scratch so the demo has no dependencies.
 *
 *   2 inputs (x, y) -> 20 tanh -> 20 tanh -> 4 softmax classes
 *
 * All weights live in one Float64Array. That makes federated averaging a plain
 * average of arrays, and makes "the message" a hospital sends easy to picture:
 * it is this array, and nothing else.
 */

export const CLASS_COUNT = 4;

const IN = 2;
const HIDDEN = 20;

const W1 = 0;
const B1 = W1 + IN * HIDDEN;
const W2 = B1 + HIDDEN;
const B2 = W2 + HIDDEN * HIDDEN;
const W3 = B2 + HIDDEN;
const B3 = W3 + HIDDEN * CLASS_COUNT;

export const WEIGHT_COUNT = B3 + CLASS_COUNT;

export type Weights = Float64Array;

export interface Sample {
  x: number;
  y: number;
  label: number;
}

/** Small seeded generator, so every visitor sees the same demo. */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createWeights(random: () => number): Weights {
  const weights = new Float64Array(WEIGHT_COUNT);
  const fill = (from: number, count: number, scale: number) => {
    for (let i = 0; i < count; i++) weights[from + i] = (random() * 2 - 1) * scale;
  };
  // The first layer starts wide so the curves of the picture are within reach.
  fill(W1, IN * HIDDEN, 2.6);
  fill(B1, HIDDEN, 1.2);
  fill(W2, HIDDEN * HIDDEN, 1.1 / Math.sqrt(HIDDEN));
  fill(W3, HIDDEN * CLASS_COUNT, 0.4);
  return weights;
}

const a1 = new Float64Array(HIDDEN);
const a2 = new Float64Array(HIDDEN);
const out = new Float64Array(CLASS_COUNT);

/** Runs one point through the network; `out` holds the class probabilities. */
function forward(w: Weights, x: number, y: number): void {
  for (let j = 0; j < HIDDEN; j++) {
    a1[j] = Math.tanh(w[W1 + j] * x + w[W1 + HIDDEN + j] * y + w[B1 + j]);
  }
  for (let j = 0; j < HIDDEN; j++) {
    let sum = w[B2 + j];
    for (let i = 0; i < HIDDEN; i++) sum += w[W2 + i * HIDDEN + j] * a1[i];
    a2[j] = Math.tanh(sum);
  }
  let max = -Infinity;
  for (let k = 0; k < CLASS_COUNT; k++) {
    let sum = w[B3 + k];
    for (let j = 0; j < HIDDEN; j++) sum += w[W3 + j * CLASS_COUNT + k] * a2[j];
    out[k] = sum;
    if (sum > max) max = sum;
  }
  let total = 0;
  for (let k = 0; k < CLASS_COUNT; k++) {
    out[k] = Math.exp(out[k] - max);
    total += out[k];
  }
  for (let k = 0; k < CLASS_COUNT; k++) out[k] /= total;
}

export function predict(weights: Weights, x: number, y: number): number {
  forward(weights, x, y);
  let best = 0;
  for (let k = 1; k < CLASS_COUNT; k++) if (out[k] > out[best]) best = k;
  return best;
}

export function accuracy(weights: Weights, samples: readonly Sample[]): number {
  let right = 0;
  for (const s of samples) if (predict(weights, s.x, s.y) === s.label) right++;
  return samples.length === 0 ? 0 : right / samples.length;
}

/** Adam keeps a little memory per hospital. It never leaves that hospital. */
export interface Optimizer {
  m: Float64Array;
  v: Float64Array;
  step: number;
}

export function createOptimizer(): Optimizer {
  return { m: new Float64Array(WEIGHT_COUNT), v: new Float64Array(WEIGHT_COUNT), step: 0 };
}

const grad = new Float64Array(WEIGHT_COUNT);
const d2 = new Float64Array(HIDDEN);
const d1 = new Float64Array(HIDDEN);

const BETA1 = 0.9;
const BETA2 = 0.99;

/** A few full passes over one hospital's own records. Changes `weights`. */
export function trainLocally(
  weights: Weights,
  samples: readonly Sample[],
  optimizer: Optimizer,
  passes: number,
  learningRate: number,
): void {
  const { m, v } = optimizer;
  for (let pass = 0; pass < passes; pass++) {
    grad.fill(0);
    for (const s of samples) {
      forward(weights, s.x, s.y);
      d2.fill(0);
      for (let k = 0; k < CLASS_COUNT; k++) {
        const error = out[k] - (k === s.label ? 1 : 0);
        grad[B3 + k] += error;
        for (let j = 0; j < HIDDEN; j++) {
          const index = W3 + j * CLASS_COUNT + k;
          grad[index] += error * a2[j];
          d2[j] += error * weights[index];
        }
      }
      d1.fill(0);
      for (let j = 0; j < HIDDEN; j++) {
        const delta = d2[j] * (1 - a2[j] * a2[j]);
        grad[B2 + j] += delta;
        for (let i = 0; i < HIDDEN; i++) {
          const index = W2 + i * HIDDEN + j;
          grad[index] += delta * a1[i];
          d1[i] += delta * weights[index];
        }
      }
      for (let j = 0; j < HIDDEN; j++) {
        const delta = d1[j] * (1 - a1[j] * a1[j]);
        grad[B1 + j] += delta;
        grad[W1 + j] += delta * s.x;
        grad[W1 + HIDDEN + j] += delta * s.y;
      }
    }
    optimizer.step++;
    const fix1 = 1 - Math.pow(BETA1, optimizer.step);
    const fix2 = 1 - Math.pow(BETA2, optimizer.step);
    for (let i = 0; i < WEIGHT_COUNT; i++) {
      const g = grad[i] / samples.length;
      m[i] = BETA1 * m[i] + (1 - BETA1) * g;
      v[i] = BETA2 * v[i] + (1 - BETA2) * g * g;
      weights[i] -= (learningRate * (m[i] / fix1)) / (Math.sqrt(v[i] / fix2) + 1e-8);
    }
  }
}

/** Federated averaging (FedAvg): the shared model is the mean of the copies. */
export function average(copies: readonly Weights[]): Weights {
  const mean = new Float64Array(WEIGHT_COUNT);
  if (copies.length === 0) return mean;
  for (const copy of copies) for (let i = 0; i < WEIGHT_COUNT; i++) mean[i] += copy[i];
  for (let i = 0; i < WEIGHT_COUNT; i++) mean[i] /= copies.length;
  return mean;
}
