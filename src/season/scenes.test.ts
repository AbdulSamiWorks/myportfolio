import assert from "node:assert/strict";
import { test } from "node:test";
import { hijriDate, sceneFor, seasonOf } from "./scenes.ts";
import type { Sky } from "./sky.ts";

const day = (text: string) => new Date(`${text}T12:00:00`);
const near = (temperature: number, code: number, southern = false): Sky => ({
  near: { temperature, code, isDay: true, southern },
});

test("knows the Islamic calendar without any dates being typed in", () => {
  // Published Umm al-Qura dates.
  assert.deepEqual(hijriDate(day("2026-02-18")), { month: 9, day: 1 });
  assert.deepEqual(hijriDate(day("2026-03-20")), { month: 10, day: 1 });
  assert.deepEqual(hijriDate(day("2026-05-27")), { month: 12, day: 10 });
});

test("special days come before weather and season", () => {
  assert.equal(sceneFor(day("2027-01-01"), null), "new-year");
  assert.equal(sceneFor(day("2026-12-31"), near(35, 0)), "new-year");
  assert.equal(sceneFor(day("2027-12-25"), near(12, 61)), "christmas");
  assert.equal(sceneFor(day("2027-08-14"), near(30, 63)), "independence-day");
  assert.equal(sceneFor(day("2026-02-25"), null), "ramadan");
  assert.equal(sceneFor(day("2026-03-20"), null), "eid-al-fitr");
  assert.equal(sceneFor(day("2026-05-27"), null), "eid-al-adha");
});

test("Eid also covers Pakistan, where the moon is usually seen a day later", () => {
  assert.equal(sceneFor(day("2026-03-21"), null), "eid-al-fitr");
  assert.equal(sceneFor(day("2026-05-28"), null), "eid-al-adha");
});

test("the weather near the visitor comes before the season", () => {
  assert.equal(sceneFor(day("2027-04-10"), near(-2, 73)), "snow");
  assert.equal(sceneFor(day("2027-07-20"), near(27, 80)), "rain");
  assert.equal(sceneFor(day("2027-04-10"), near(36, 0)), "summer");
  assert.equal(sceneFor(day("2027-11-10"), near(-4, 0)), "winter");
});

test("seasons follow the month, and flip south of the equator", () => {
  assert.equal(seasonOf(day("2027-01-20"), false), "winter");
  assert.equal(seasonOf(day("2027-04-20"), false), "spring");
  assert.equal(seasonOf(day("2027-07-20"), false), "summer");
  assert.equal(seasonOf(day("2027-10-20"), false), "autumn");
  assert.equal(seasonOf(day("2027-01-20"), true), "summer");
  assert.equal(sceneFor(day("2027-07-20"), near(12, 1, true)), "winter");
});

test("without weather the site still follows the calendar", () => {
  assert.equal(sceneFor(day("2027-10-20"), null), "autumn");
  assert.equal(sceneFor(day("2027-10-20"), {}), "autumn");
});
