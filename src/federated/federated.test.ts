import assert from "node:assert/strict";
import { test } from "node:test";
import { createHospitalRecords, createTestRecords, HOSPITAL_COUNT, sliceOf } from "./eye.ts";
import { average, createWeights, WEIGHT_COUNT } from "./network.ts";
import { seededRandom } from "../shared/random.ts";
import { Simulation } from "./simulation.ts";

function train(simulation: Simulation, rounds: number): Simulation {
  for (let round = 0; round < rounds; round++) simulation.step();
  return simulation;
}

test("each hospital only has records from its own slice", () => {
  const records = createHospitalRecords();
  assert.equal(records.length, HOSPITAL_COUNT);
  records.forEach((samples, hospital) => {
    assert.ok(samples.length > 0);
    assert.ok(samples.every((sample) => sliceOf(sample.x, sample.y) === hospital));
  });
});

test("accuracy is measured on points no hospital has", () => {
  const known = new Set(createHospitalRecords().flat().map((s) => `${s.x},${s.y}`));
  assert.ok(createTestRecords().every((s) => !known.has(`${s.x},${s.y}`)));
});

test("averaging weights gives their mean", () => {
  const a = createWeights(seededRandom(1));
  const b = createWeights(seededRandom(2));
  const mean = average([a, b]);
  assert.equal(mean.length, WEIGHT_COUNT);
  assert.ok(mean.every((value, i) => Math.abs(value - (a[i] + b[i]) / 2) < 1e-12));
});

test("together the hospitals learn what none of them can alone", () => {
  const simulation = train(new Simulation(), 80);
  assert.ok(simulation.together() > 0.92, `together: ${simulation.together()}`);
  assert.ok(simulation.aloneAtBest() < 0.6, `alone: ${simulation.aloneAtBest()}`);
});

test("it also works with no server in the middle, only slower", () => {
  const ring = new Simulation();
  ring.restart("ring");
  train(ring, 40);
  const server = train(new Simulation(), 40);
  assert.ok(ring.together() < server.together());
  train(ring, 90);
  assert.ok(ring.together() > 0.84, `ring: ${ring.together()}`);
});

test("a hospital that was never plugged in leaves a hole in what the model knows", () => {
  const all = train(new Simulation(), 90);
  const four = new Simulation();
  four.plugged[1] = false;
  train(four, 90);
  assert.ok(four.together() < all.together() - 0.03);
});
