import assert from "node:assert/strict";
import { test } from "node:test";
import { CACHE_SIZE, DATABASE_SLOTS, SERVER_COUNT, SERVER_SLOTS, Simulation } from "./simulation.ts";

/** Runs the app's clock forward and checks its rules on the way. */
function run(app: Simulation, milliseconds: number): Simulation {
  for (let time = 0; time < milliseconds; time += 1.5) {
    app.step(1.5);
    for (let server = 0; server < SERVER_COUNT; server++) assert.ok(app.busy(server) <= SERVER_SLOTS);
    assert.ok(app.count("querying") <= DATABASE_SLOTS);
    assert.ok(app.cells.length <= CACHE_SIZE);
  }
  return app;
}

/** Long enough for the cache to fill up. */
const warm = () => run(new Simulation(), 3000);

test("pages get quicker once the cache has filled up", () => {
  const cold = run(new Simulation(), 500).waits().typical;
  const later = warm().waits().typical;
  assert.ok(later < cold * 0.7, `${later} ms should be well under ${cold} ms`);
});

test("one crash costs nobody a page, and the server comes back by itself", () => {
  const app = warm();
  app.crash(1);
  run(app, 200);
  assert.equal(app.up(), 2);
  run(app, 600);
  assert.equal(app.up(), SERVER_COUNT);
  assert.equal(app.lost, 0);
});

test("with the cache, a rush is slower but nobody is turned away", () => {
  const app = warm();
  app.rush();
  run(app, 1500);
  assert.equal(app.lost, 0);
  assert.ok(app.waits().typical < 400);
});

test("without the cache, the same rush overwhelms the database", () => {
  const app = warm();
  app.switchCache(false);
  app.rush();
  run(app, 1800);
  assert.ok(app.lost > 20, `${app.lost} lost`);
  assert.ok(app.waits().typical > 600);
});

test("with every server down shoppers see errors, until the servers restart", () => {
  const app = warm();
  for (let server = 0; server < SERVER_COUNT; server++) app.crash(server);
  run(app, 300);
  const lost = app.lost;
  assert.ok(lost > 0);
  run(app, 3000);
  const after = app.lost;
  run(app, 1000);
  assert.equal(app.lost, after, "nobody is lost once it is back");
  assert.ok(app.waits().typical < 250);
});

test("every shopper is answered, turned away or still on the way", () => {
  const app = warm();
  app.crash(0);
  app.rush();
  app.switchCache(false);
  run(app, 2500);
  const onTheWay = app.requests.filter((request) => request.stage !== "lost").length;
  const everyone = Math.max(...app.requests.map((request) => request.id));
  assert.equal(app.answered + app.lost + onTheWay, everyone);
});
