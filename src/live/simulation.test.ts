import assert from "node:assert/strict";
import { test } from "node:test";
import { CACHE_SIZE, MODEL_SLOTS, RESTART, SERVER_COUNT, SERVER_SLOTS, Simulation } from "./simulation.ts";

/** Runs the clock forward and checks the system's rules on the way. */
function run(app: Simulation, seconds: number): Simulation {
  for (let time = 0; time < seconds * 1000; time += 16) {
    app.step(16);
    for (let server = 0; server < SERVER_COUNT; server++) assert.ok(app.busy(server) <= SERVER_SLOTS);
    assert.ok(app.count("thinking") <= MODEL_SLOTS);
    assert.ok(app.cells.length <= CACHE_SIZE);
  }
  return app;
}

/** Long enough for the cache to fill up. */
const warm = () => run(new Simulation(), 60);

/** Waits for the visitor's question and says what became of it. */
function outcomeOf(app: Simulation, topic: number) {
  const id = app.ask(topic);
  for (let time = 0; time < 30_000 && app.outcome?.id !== id; time += 16) app.step(16);
  assert.equal(app.outcome?.id, id);
  return app.outcome!;
}

test("answers get quicker once the cache has filled up", () => {
  const cold = run(new Simulation(), 8).waits().typical;
  const later = warm().waits().typical;
  assert.ok(later < cold * 0.75, `${later} ms should be well under ${cold} ms`);
});

test("one crash loses nobody, and the server comes back by itself", () => {
  const app = warm();
  app.crash(1);
  run(app, 2);
  assert.equal(app.up(), SERVER_COUNT - 1);
  run(app, RESTART / 1000);
  assert.equal(app.up(), SERVER_COUNT);
  assert.equal(app.lost, 0);
});

test("with the cache, a rush is slower but nobody is turned away", () => {
  const app = warm();
  app.rush();
  run(app, 20);
  assert.equal(app.lost, 0);
});

test("without the cache, the same rush overwhelms the model", () => {
  const app = warm();
  app.switchCache(false);
  app.rush();
  run(app, 24);
  assert.ok(app.lost > 20, `${app.lost} lost`);
});

test("with every server down questions get lost, until the servers restart", () => {
  const app = warm();
  for (let server = 0; server < SERVER_COUNT; server++) app.crash(server);
  run(app, 3);
  assert.ok(app.lost > 0);
  run(app, RESTART / 1000);
  const after = app.lost;
  run(app, 10);
  assert.equal(app.lost, after, "nobody is lost once it is back");
});

test("the visitor's question comes from the cache the second time, and sooner", () => {
  const app = warm();
  const first = outcomeOf(app, 1001);
  const second = outcomeOf(app, 1001);
  assert.deepEqual([first.lost, first.remembered, second.remembered], [false, false, true]);
  assert.ok(second.wait < first.wait * 0.7, `${second.wait} ms after ${first.wait} ms`);
  assert.ok(first.wait < 5000, `${first.wait} ms`);
});

test("the visitor's question is lost when nothing is running, and the site can say so", () => {
  const app = warm();
  for (let server = 0; server < SERVER_COUNT; server++) app.crash(server);
  run(app, 0.5);
  assert.equal(outcomeOf(app, 1002).lost, true);
});

test("every question is answered, lost or still on the way", () => {
  const app = warm();
  app.crash(0);
  app.rush();
  app.switchCache(false);
  run(app, 15);
  const onTheWay = app.questions.filter(({ stage }) => stage !== "lost").length;
  const everyone = Math.max(...app.questions.map(({ id }) => id));
  assert.equal(app.answered + app.lost + onTheWay, everyone);
});
