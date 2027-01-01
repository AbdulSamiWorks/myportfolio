import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { gunzipSync } from "node:zlib";
import { EXAM, OFF_TOPIC, SCORE } from "./exam.ts";
import { readMeaning } from "./meaning.ts";
import { PASSAGES } from "./passages.ts";
import { answer, rank, search } from "./search.ts";

const read = (name: string) => readFileSync(new URL(name, import.meta.url));
const json = (name: string) => JSON.parse(read(name).toString());
const meaning = readMeaning(new Uint8Array(gunzipSync(read("./words.bin.gz"))).buffer);
const examples: Record<string, string[]> = json("./training/examples.json");

const firstThree = (question: string) =>
  rank(question, meaning)
    .map(({ id }) => id)
    .filter((id) => id !== "none")
    .slice(0, 3);

test("the score on the site is the score on questions it has never seen", () => {
  const score = { first: 0, firstThree: 0, of: EXAM.length };
  for (const [question, right] of EXAM) {
    if (answer(question, meaning).how !== "unknown" && right.includes(rank(question, meaning)[0].id)) score.first++;
    if (firstThree(question).some((id) => right.includes(id))) score.firstThree++;
  }
  assert.deepEqual(score, SCORE);
});

test("it has never seen the exam", () => {
  const seen = new Set(Object.values(examples).flat().map((question) => question.toLowerCase()));
  assert.deepEqual(EXAM.filter(([question]) => seen.has(question.toLowerCase())), []);
});

test("it finds nearly everything it was trained on", () => {
  const all = Object.entries(examples).flatMap(([id, questions]) => questions.map((question) => [id, question]));
  const right = all.filter(([id, question]) => rank(question, meaning)[0].id === id).length;
  assert.ok(right / all.length > 0.95, `${right} of ${all.length}`);
});

test("it says so when it doesn't know", () => {
  for (const question of ["", "   ", "?!", "Write me a poem", "What is the capital of France?", "asdf qwer"]) {
    assert.equal(answer(question, meaning).how, "unknown", question);
    assert.equal(answer(question).how, "unknown", question);
  }
  const refused = OFF_TOPIC.filter((question) => answer(question, meaning).how === "unknown").length;
  assert.ok(refused >= 7, `${refused} of ${OFF_TOPIC.length}`);
});

test("a skill he can't show yet is named, not dressed up", () => {
  for (const table of [null, meaning]) {
    assert.match(answer("Do you know Kubernetes?", table).text, /^Kubernetes isn't on this site yet/);
  }
});

test("before the table arrives, words alone answer the usual questions", () => {
  const first = (question: string) => search(question, 1)[0]?.passage.id;
  assert.equal(first("How do you test AI answers?"), "evaluation");
  assert.equal(first("what about halucinations"), "hallucination");
  assert.equal(first("DO YOU HAVE ANY PUBLICATONS"), "papers");
  assert.equal(first("What if a server dies?"), "performance");
  assert.equal(first("Can I see your résumé?"), "resume");
});

test("every answer is short, and says where to check it", () => {
  for (const { id, text, source } of PASSAGES) {
    assert.ok(text.length < 330, `${id} is too long to read at a glance`);
    assert.match(source.href, /^(\/|https:\/\/|mailto:)/, id);
  }
});

test("the table, the picture and the passages know the same answers", () => {
  const ids = PASSAGES.map(({ id }) => id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual([...meaning.weigh("hello").keys()], [...ids, "none"]);
  assert.deepEqual(Object.keys(json("./space.json")), ids);
  assert.deepEqual(Object.keys(examples).sort(), [...ids].sort());
});
