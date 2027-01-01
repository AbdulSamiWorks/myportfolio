import assert from "node:assert/strict";
import { test } from "node:test";
import { seededRandom } from "../shared/random.ts";
import { OfflineExam, PHONES, QUESTIONS, TRIP } from "./offlineExam.ts";

const ALL = PHONES * QUESTIONS;

/** Every answer a student gave is on the server or still on the phone. Always. */
function nothingIsLost(exam: OfflineExam): void {
  exam.phones.forEach(({ answered, confirmed }, phone) => {
    for (let answer = 0; answer < answered; answer++) {
      assert.ok(answer >= confirmed || exam.saved[phone].has(answer), `phone ${phone} forgot answer ${answer} too early`);
    }
  });
}

function run(exam: OfflineExam, milliseconds: number, until = () => false): void {
  for (let time = 0; time < milliseconds && !until(); time += 16) {
    exam.step(16);
    nothingIsLost(exam);
  }
}

test("with a connection, every answer reaches the server", () => {
  const exam = new OfflineExam(seededRandom(1));
  run(exam, 90_000, () => exam.over);
  assert.equal(exam.onServer, ALL);
  assert.equal(exam.repeats, 0);
});

test("without one, students go on and their answers wait on the phones", () => {
  const exam = new OfflineExam(seededRandom(2));
  exam.connect(false);
  run(exam, 30_000);
  assert.equal(exam.answered, ALL);
  assert.equal(exam.onServer, 0);
});

test("when it comes back, all of them arrive, in the order they were given", () => {
  const exam = new OfflineExam(seededRandom(3));
  exam.connect(false);
  run(exam, 30_000);
  exam.connect(true);
  const order: number[] = [];
  run(exam, 90_000, () => {
    if (exam.saved[0].size > order.length) order.push([...exam.saved[0]].at(-1)!);
    return exam.over;
  });
  assert.deepEqual(order, Array.from({ length: QUESTIONS }, (_, answer) => answer));
  assert.equal(exam.onServer, ALL);
});

test("an answer that was on the way when it broke is sent again", () => {
  const exam = new OfflineExam(seededRandom(4));
  run(exam, 30_000, () => exam.phones[0].trip?.way === "there");
  exam.connect(false);
  assert.equal(exam.falling.length > 0, true);
  assert.equal(exam.saved[0].size, 0);
  exam.connect(true);
  run(exam, TRIP * 3);
  assert.ok(exam.saved[0].has(0));
});

test("an answer that arrives twice counts once", () => {
  const exam = new OfflineExam(seededRandom(5));
  run(exam, 30_000, () => exam.phones[0].trip?.way === "back");
  exam.connect(false);
  exam.connect(true);
  run(exam, TRIP * 1.5);
  assert.equal(exam.repeats, 1);
  assert.equal(exam.saved[0].size, 1);
});

test("nothing is lost however often the connection breaks", () => {
  const random = seededRandom(6);
  const exam = new OfflineExam(random);
  for (let round = 0; round < 400 && !exam.over; round++) {
    exam.connect(!exam.online);
    run(exam, 200 + random() * 2600, () => exam.over);
  }
  assert.equal(exam.onServer, ALL);
});
