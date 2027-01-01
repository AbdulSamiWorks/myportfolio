import { PLACES, type Place, type PlaceId } from "./places.ts";
import { NOT_SKILLS, SKILLS, type Skill } from "./skills.ts";

/** Years of development, as on the résumé. */
export const YEARS = 2;

/** Longer texts are cut. No job post needs more, and the page stays quick. */
const LONGEST_POST = 15_000;

/** One skill, found in the text. */
export interface Mark {
  start: number;
  end: number;
  skill: Skill;
}

export interface Answer {
  /** Skills in the text that he can show, in the order they came up. */
  have: Skill[];
  /** Skills in the text that this site doesn't show. */
  gaps: Skill[];
  /** The experience the post asks for, when that is more than he has. */
  years: number | null;
}

const BY_ID = new Map(SKILLS.map((skill) => [skill.id, skill]));

/** Whole words only. Not with a lookbehind: iPhones before iOS 16.4 can't read those. */
function wholeWords(inside: string, flags: string): RegExp {
  return new RegExp(`(^|[^A-Za-z0-9])(${inside})(?![A-Za-z0-9])`, flags);
}

interface Pattern {
  skill: Skill | null;
  find: RegExp;
}

function patternsFor(skill: Skill | null, { words, exact }: { words?: string; exact?: string }): Pattern[] {
  return [
    ...(words ? [{ skill, find: wholeWords(words, "gi") }] : []),
    ...(exact ? [{ skill, find: wholeWords(exact, "g") }] : []),
  ];
}

const PATTERNS = [...patternsFor(null, NOT_SKILLS), ...SKILLS.flatMap((skill) => patternsFor(skill, skill))];

/** Every skill in the text and where it stands. Where two overlap, the longer one is meant. */
export function findSkills(text: string): Mark[] {
  const found: { start: number; end: number; skill: Skill | null }[] = [];
  for (const { skill, find } of PATTERNS) {
    for (const match of text.matchAll(find)) {
      const start = match.index! + match[1].length;
      found.push({ start, end: start + match[2].length, skill });
    }
  }
  found.sort((a, b) => b.end - b.start - (a.end - a.start) || a.start - b.start);
  const kept: typeof found = [];
  for (const next of found) {
    if (kept.every((other) => next.end <= other.start || next.start >= other.end)) kept.push(next);
  }
  return kept.filter((mark): mark is Mark => mark.skill !== null).sort((a, b) => a.start - b.start);
}

/** "5+ years", "3-5 years" or "two years" of experience: the most the post asks for. */
function yearsAsked(text: string): number | null {
  const pattern = /(\d{1,2})\s*\+?\s*(?:(?:-|–|to)\s*\d{1,2}\s*\+?\s*)?(?:years?|yrs?)\b(?=[^.\n]{0,80}experience)|experience[^.\n]{0,40}?(\d{1,2})\s*\+?\s*(?:years?|yrs?)\b/gi;
  const asked = [...text.matchAll(pattern)].map((match) => Number(match[1] ?? match[2]));
  return asked.length > 0 ? Math.max(...asked) : null;
}

export function readPost(post: string): { text: string; marks: Mark[]; answer: Answer } {
  const text = post.slice(0, LONGEST_POST).trim();
  const marks = findSkills(text);
  const skills = [...new Set(marks.map((mark) => mark.skill))];
  const years = yearsAsked(text);
  return { text, marks, answer: answerFor(skills, years) };
}

function answerFor(skills: Skill[], years: number | null): Answer {
  return {
    have: skills.filter((skill) => skill.proof),
    gaps: skills.filter((skill) => !skill.proof),
    years: years !== null && years > YEARS ? years : null,
  };
}

/** True when he has used it in something on this site, not only learned it. */
export function isUsed({ proof = {} }: Skill): boolean {
  return (Object.keys(proof) as PlaceId[]).some((id) => !(PLACES[id] as Place).weak);
}

export interface Proof {
  id: PlaceId;
  place: Place;
  skills: { name: string; detail: string }[];
}

const ORDER = Object.keys(PLACES) as PlaceId[];

/**
 * The fewest places that show every skill, so nobody opens five things to check
 * the same one. It takes the place that shows the most, then the one that adds
 * the most to it, and so on. Paid work with two or more of the skills is always
 * there. Skills he has only learned or listed come last.
 */
export function whereToLook(have: Skill[]): Proof[] {
  const all = ORDER.map((id): Proof => ({
    id,
    place: PLACES[id],
    skills: have.flatMap(({ name, proof = {} }) => (proof[id] === undefined ? [] : [{ name, detail: proof[id] }])),
  })).filter(({ skills }) => skills.length > 0);

  const shown = new Set<string>();
  const adds = ({ skills }: Proof) => skills.filter(({ name }) => !shown.has(name)).length;
  const take = (from: Proof[]): Proof[] => {
    const taken: Proof[] = [];
    for (;;) {
      const best = from.reduce((a, b) => (adds(b) > adds(a) ? b : a), from[0]);
      if (!best || adds(best) === 0) return taken;
      for (const { name } of best.skills) shown.add(name);
      taken.push(best);
    }
  };

  const strong = take(all.filter(({ place }) => !place.weak));
  const work = all.filter((proof) => proof.place.work && proof.skills.length > 1 && !strong.includes(proof));
  const used = new Set(shown);
  const weak = take(all.filter(({ place }) => place.weak)).map((proof) => ({
    ...proof,
    skills: proof.skills.filter(({ name }) => !used.has(name)),
  }));
  return [...[...strong, ...work].sort((a, b) => b.skills.length - a.skills.length), ...weak];
}

/** The first line of a post is nearly always the role. */
export function roleIn(post: string): string {
  const line = post.trim().split("\n")[0].replace(/^(?:job title|title|role|position)\s*:\s*/i, "");
  return tidyName(line.length <= 60 ? line : "");
}

const LONGEST_NAME = 60;

/** Comes from an address that anyone can write, so only plain words get through. */
export function tidyName(name: string): string {
  return name
    .replace(/[^\p{L}\p{N} .,&'’+#/()-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, LONGEST_NAME)
    .replace(/[\s.,:-]+$/, "");
}

/** What someone asked for, as part of an address: ?for=AI+Engineer+at+Acme&ask=python.rag&years=5 */
export interface Request {
  name: string;
  answer: Answer;
}

export function toAddress({ name, answer }: Request): string {
  const query = new URLSearchParams();
  if (tidyName(name)) query.set("for", tidyName(name));
  query.set("ask", [...answer.have, ...answer.gaps].map((skill) => skill.id).join("."));
  if (answer.years !== null) query.set("years", String(answer.years));
  return `?${query}`;
}

export function fromAddress(search: string): Request | null {
  const query = new URLSearchParams(search);
  const ids = new Set((query.get("ask") ?? "").split("."));
  const skills = [...ids].flatMap((id) => BY_ID.get(id) ?? []);
  if (skills.length === 0) return null;
  const years = Number.parseInt(query.get("years") ?? "", 10);
  return {
    name: tidyName(query.get("for") ?? ""),
    answer: answerFor(skills, Number.isInteger(years) && years <= 40 ? years : null),
  };
}

/** "Python, React and Docker" */
export function inWords(names: string[]): string {
  return names.length < 2 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}
