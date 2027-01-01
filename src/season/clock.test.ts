import assert from "node:assert/strict";
import { test } from "node:test";
import { clockInIslamabad, hourInIslamabad } from "./clock.ts";

test("the clock agrees with the browser's own, at every half hour of a year", () => {
  const official = new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Karachi" });
  for (let time = Date.UTC(2027, 0, 1); time < Date.UTC(2028, 0, 1); time += 30 * 60_000) {
    const date = new Date(time);
    assert.equal(clockInIslamabad(date), official.format(date).replace(/\s/g, " "));
  }
});

test("midnight, noon and half past two", () => {
  assert.equal(clockInIslamabad(new Date("2027-01-01T19:00:00Z")), "12:00 AM");
  assert.equal(clockInIslamabad(new Date("2027-01-01T07:05:00Z")), "12:05 PM");
  assert.equal(hourInIslamabad(new Date("2027-01-01T09:30:00Z")), 14.5);
});
