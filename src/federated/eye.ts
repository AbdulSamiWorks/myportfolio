import type { Sample } from "./network.ts";
import { seededRandom } from "../shared/random.ts";

/**
 * The picture the hospitals learn together: an eye, in the colours of the site.
 * 0 = skin, 1 = white, 2 = iris, 3 = pupil.
 *
 * The points are made up. They stand in for patient records, and each hospital
 * only has points from its own slice, so none of them can see the whole eye.
 */
export const HALF_WIDTH = 1;
export const HALF_HEIGHT = 0.64;

export const HOSPITAL_COUNT = 5;
const POINTS_PER_CLASS = 22;
const TEST_POINTS_PER_CLASS = 150;

export function eyeClass(x: number, y: number): number {
  const lid = 0.5 * (1 - (x / 0.9) ** 2);
  if (Math.abs(y) > lid) return 0;
  const r = Math.hypot(x, y);
  if (r < 0.155) return 3;
  if (r < 0.37) return 2;
  return 1;
}

/** Which hospital's slice a point falls in, counted clockwise from the top. */
export function sliceOf(x: number, y: number): number {
  const angle = Math.atan2(y / HALF_HEIGHT, x / HALF_WIDTH) + Math.PI / 2;
  const turn = (angle / (2 * Math.PI) + 1 + 0.5 / HOSPITAL_COUNT) % 1;
  return Math.floor(turn * HOSPITAL_COUNT) % HOSPITAL_COUNT;
}

function samplePoint(random: () => number): Sample {
  const x = (random() * 2 - 1) * HALF_WIDTH;
  const y = (random() * 2 - 1) * HALF_HEIGHT;
  return { x, y, label: eyeClass(x, y) };
}

function samplePoints(
  random: () => number,
  perClass: number,
  accept: (sample: Sample) => boolean,
): Sample[] {
  const counts = [0, 0, 0, 0];
  const samples: Sample[] = [];
  while (samples.length < perClass * counts.length) {
    const sample = samplePoint(random);
    if (counts[sample.label] >= perClass || !accept(sample)) continue;
    counts[sample.label]++;
    samples.push(sample);
  }
  return samples;
}

export function createHospitalRecords(seed = 11): Sample[][] {
  const random = seededRandom(seed);
  return Array.from({ length: HOSPITAL_COUNT }, (_, hospital) =>
    samplePoints(random, POINTS_PER_CLASS, (s) => sliceOf(s.x, s.y) === hospital),
  );
}

/** Points no hospital has. Every accuracy on screen is measured on these. */
export function createTestRecords(seed = 99): Sample[] {
  return samplePoints(seededRandom(seed), TEST_POINTS_PER_CLASS, () => true);
}
