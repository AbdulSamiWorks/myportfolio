import assert from "node:assert/strict";
import { test } from "node:test";
import { findSkills, fromAddress, inWords, isUsed, readPost, roleIn, tidyName, toAddress, whereToLook } from "./match.ts";
import { PLACES } from "./places.ts";
import { SAMPLES } from "./samples.ts";
import { SKILLS } from "./skills.ts";

const idsIn = (text: string) => [...new Set(findSkills(text).map(({ skill }) => skill.id))];

test("finds the skills in an ordinary job post", () => {
  const { answer } = readPost(SAMPLES.software[0].post);
  const have = answer.have.map(({ id }) => id);
  for (const id of ["llm", "python", "rag", "vector", "langchain", "evaluation", "pytorch", "self-hosted"]) {
    assert.ok(have.includes(id), id);
  }
  assert.deepEqual(answer.gaps.map(({ id }) => id), ["kubernetes"]);
});

test("every sample also asks for something he can't show", () => {
  for (const { label, post } of Object.values(SAMPLES).flat()) {
    const { answer } = readPost(post);
    assert.ok(answer.gaps.length > 0, `${label} has no gap`);
    assert.ok(answer.have.length >= 7, `${label} finds only ${answer.have.length}`);
  }
});

test("everyday words are not skills", () => {
  const innocent = [
    "You react quickly and express interest in our product.",
    "React to changes fast. Go the extra mile. Express your ideas.",
    "Join us in Spring 2027 and rest assured, we go to market in swift steps.",
    "Medical, dental and vision insurance. Health insurance. Medical insurance from day one.",
    "At American Express, our R&D team sparks joy.",
    "A rusty bike, a node of the network, a flash of unity.",
  ];
  for (const text of innocent) assert.deepEqual(idsIn(text), [], text);
});

test("reads the wording of real posts", () => {
  const cases: [text: string, ids: string[]][] = [
    ["Build frontend interfaces in React to power AI workflows", ["react"]],
    ["Integrate, evaluate, and optimize AI models for production", ["evaluation"]],
    ["Hands-on experience with RAG, multi-agent architectures and modern agent protocols", ["rag", "agents"]],
    ["GraphQL on Node.js, in a federated servers architecture", ["graphql", "node"]],
    ["Experience with relational and NoSQL databases (Postgres, MySQL)", ["sql", "mongodb", "postgres", "mysql"]],
    ["privacy-preserving federated approaches for medical imaging", ["privacy", "federated", "medical"]],
    ["document-based AI systems and enterprise-grade conversational systems", ["documents", "chatbots"]],
    ["AWS serverless services including Lambda, ECS and SQS", ["aws", "serverless"]],
  ];
  for (const [text, ids] of cases) assert.deepEqual(idsIn(text), ids, text);
});

test("a bachelor's degree doesn't pass for a master's", () => {
  assert.deepEqual(idsIn("Master's degree in computer science or a related discipline"), ["masters"]);
  assert.deepEqual(idsIn("You have graduated at Master’s level in biomedical engineering"), ["masters"]);
  assert.deepEqual(idsIn("Bachelor's or Master's degree in Computer Science"), ["degree"]);
  assert.deepEqual(idsIn("Send us your master’s thesis"), []);
});

test("names inside longer names are not counted twice", () => {
  assert.deepEqual(idsIn("JavaScript"), ["javascript"]);
  assert.deepEqual(idsIn("Java"), ["java"]);
  assert.deepEqual(idsIn("React Native"), ["react-native"]);
  assert.deepEqual(idsIn("PostgreSQL"), ["postgres"]);
  assert.deepEqual(idsIn("GitHub Actions"), ["cicd"]);
  assert.deepEqual(idsIn("LlamaIndex"), ["llamaindex"]);
  assert.deepEqual(idsIn("A/B testing"), ["ab-tests"]);
  assert.deepEqual(idsIn("regression testing"), ["testing"]);
});

test("short and odd names are found", () => {
  assert.deepEqual(idsIn("C++, C#, .NET, Go, R and Node.js"), ["cpp", "dotnet", "go", "r", "node"]);
  assert.deepEqual(idsIn("CI/CD with HTML/CSS"), ["cicd", "css"]);
});

test("the marks point at the words", () => {
  const text = "We use Python, and vector databases.";
  assert.deepEqual(
    findSkills(text).map(({ start, end }) => text.slice(start, end)),
    ["Python", "vector databases"],
  );
});

test("says so when the post asks for more years than he has", () => {
  assert.equal(readPost("5+ years of software engineering experience with Python").answer.years, 5);
  assert.equal(readPost("3-5 years experience, Python").answer.years, 3);
  assert.equal(readPost("At least 2 years of experience with React").answer.years, null);
  assert.equal(readPost("We are 10 years old. Python.").answer.years, null);
});

test("the place that shows the most comes first, and learned skills come last", () => {
  const { answer } = readPost(SAMPLES.software[0].post);
  const places = whereToLook(answer.have);
  assert.equal(places[0].id, "pak-law-ai");
  const weakFrom = places.findIndex(({ place }) => place.weak);
  assert.ok(weakFrom > 0);
  assert.ok(places.slice(weakFrom).every(({ place }) => place.weak));
});

test("shows the fewest places that cover everything", () => {
  for (const { label, post } of Object.values(SAMPLES).flat()) {
    const { answer } = readPost(post);
    const places = whereToLook(answer.have);
    const covered = new Set(places.flatMap(({ skills }) => skills.map(({ name }) => name)));
    assert.deepEqual(answer.have.filter(({ name }) => !covered.has(name)), [], label);
    assert.ok(places.length <= 6, `${label} needs ${places.length} places`);
    assert.ok(places.every(({ skills }) => skills.length > 0), label);
  }
});

test("paid work is shown even when a side project shows the same skills", () => {
  const placesFor = (post: string) => whereToLook(readPost(post).answer.have).map(({ id }) => id);
  assert.deepEqual(placesFor("Python, LLMs and RAG"), ["pak-law-ai", "text-to-design"]);
  // With nothing else to add, his job alone is enough.
  assert.deepEqual(placesFor("Python and LLMs"), ["text-to-design"]);
});

test("a skill he has used is not listed again as only learned", () => {
  const places = whereToLook(readPost("machine learning and statistics").answer.have);
  const courses = places.find(({ id }) => id === "courses");
  assert.deepEqual(courses?.skills.map(({ name }) => name), ["Statistics"]);
});

test("knows what he has used from what he has only learned", () => {
  const { answer } = readPost("React, AWS and Docker");
  assert.deepEqual(answer.have.filter(isUsed).map(({ name }) => name), ["React"]);
});

test("a link carries the same answer", () => {
  for (const { post } of Object.values(SAMPLES).flat()) {
    const { answer } = readPost(`${post}\n6+ years of experience`);
    const back = fromAddress(toAddress({ name: "AI Engineer at Acme", answer }));
    assert.deepEqual(back, { name: "AI Engineer at Acme", answer });
  }
});

test("a made-up link can't put anything strange on the page", () => {
  assert.equal(fromAddress(""), null);
  assert.equal(fromAddress("?ask=nonsense.__proto__.constructor"), null);
  const request = fromAddress("?ask=python.python.hack&years=999&for=%3Cscript%3Ealert(1)%3C%2Fscript%3E%20https%3A%2F%2Fevil.example%20" + "x".repeat(200));
  assert.equal(request?.answer.have.length, 1);
  assert.equal(request?.answer.years, null);
  assert.ok(!/[<>:"]/.test(request!.name));
  assert.ok(request!.name.length <= 60);
});

test("the role comes from the first line", () => {
  assert.equal(roleIn("Job title: Senior AI Engineer\nAbout us"), "Senior AI Engineer");
  assert.equal(roleIn("\n\n  AI Engineer (Remote)\nText"), "AI Engineer (Remote)");
  assert.equal(roleIn("We are a fast growing company that builds wonderful things for people everywhere."), "");
  assert.equal(tidyName("  Acme,  Inc.  "), "Acme, Inc");
});

test("the list is in order: no double ids, and every claim has a real place", () => {
  assert.equal(new Set(SKILLS.map(({ id }) => id)).size, SKILLS.length);
  for (const { id, words, exact, proof } of SKILLS) {
    assert.match(id, /^[a-z-]+$/);
    assert.ok(words || exact, id);
    for (const place of Object.keys(proof ?? {})) assert.ok(place in PLACES, `${id}: ${place}`);
  }
});

test("a very long text stays quick", () => {
  const started = performance.now();
  readPost("Python, React and RAG with a vector database. ".repeat(2000));
  assert.ok(performance.now() - started < 1500);
});

test("reads a list aloud", () => {
  assert.equal(inWords(["A"]), "A");
  assert.equal(inWords(["A", "B", "C"]), "A, B and C");
});
