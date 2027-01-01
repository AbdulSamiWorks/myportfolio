import { findSkills } from "../match/match.ts";
import { PLACES, type Place, type PlaceId } from "../match/places.ts";
import type { Meaning } from "./meaning.ts";
import { PASSAGES, type Passage } from "./passages.ts";

/**
 * Finds the answer to a visitor's question. This file is the half that compares
 * words: rare ones weigh more than common ones (BM25), and endings and typing
 * mistakes are forgiven. It works at once. The other half compares meaning
 * (meaning.ts) and joins as soon as its table has arrived. Nothing leaves the browser.
 */

/** Everyday words. They say nothing about what someone is after. */
const STOP = new Set(
  `a about actually after again all also always am an and another any anyone anything are around as ask at away back base be because been before being best better between big both but by came can come comes correct could currently day did different do does doing done down during each else enough ever every everything exactly example experience experienced explain far few find first follow for found from further general get getting give given go goes going good got great greatest had handle happen happens has have having he help her here him his how i i'm if important in instead interested into is isn't it it'd it's its itself just keep kind know large last later least let let's like little ll long look looking lot made main make makes making many may maybe me mean meet might more most mostly much must my need needed needs never new next nice no not nothing now of off often ok on once one only open or other others our out over own part particular perhaps person personal place please point possible pretty quite rather ready real really reduce regarding right run same say see seem send several shall she should show since small so some someone something sometimes somewhere soon specific still stuff such sure take taken taking tell than that that's the their them then there there's these they thing things think this those thought three through time times to today together told too took top true try trying two type u under understand until up upon us use used useful user uses using usually various very ve want wanted wants was way ways we well were what what's whats when where whether which while who who's whole why will wish with within without wonder work worked working works would write writes year yes yet you you'd you'll you're you've your yours yourself care careful cares seeing seen sees survive survives lose loses losing lost moment pretty bring brings deal deals dealing involve involved mention describe discuss share handle handled handles learn learned learning choose chose chosen decide decided`.split(
    /\s+/,
  ),
);

/** Different words for the same thing. Both sides are found by either. */
const SAME: Record<string, string> = {
  cv: "resume", company: "employer", companies: "employer", employed: "employer", employment: "employer", firm: "employer",
  coding: "programming", coded: "programming", programmer: "programming", pages: "website", wifi: "internet", network: "internet", wireless: "internet",
  spike: "traffic", spikes: "traffic", surge: "traffic", home: "remote", template: "website", page: "website", patient: "medical", patients: "medical",
  doctor: "medical", clinic: "medical", dies: "crash", die: "crash", dead: "crash", outage: "crash", downtime: "crash", hey: "hello", hi: "hello", salam: "hello", bye: "thanks", thank: "thanks", developer: "software", speed: "fast", money: "cost", pricing: "cost", inference: "model", prize: "awards", prizes: "awards", ecommerce: "commerce", "e-commerce": "commerce", llms: "llm", gpt4: "gpt", postgres: "sql",
  postgresql: "sql", mysql: "sql", backend: "server", api: "server", apis: "server", ui: "frontend", ux: "frontend", js: "javascript",
  ts: "typescript", uni: "university", grade: "gpa", cgpa: "gpa", phone: "phone", mail: "email", salary: "salary", pay: "salary",
  price: "cost", quick: "fast", quickly: "fast", slow: "fast", article: "writing", blog: "writing",
  cert: "certificate", certified: "certificate", certification: "certificate", course: "certificate", paper: "publication", papers: "publication",
};

/** "deployed", "deploying" and "deployments" all become "deploy". */
function stem(word: string): string {
  let root = word;
  for (const end of ["ations", "ation", "ating", "ative", "ated", "ates", "ate", "ments", "ment", "ings", "ing", "ies", "ers", "er", "ed", "es", "s", "ly", "e"]) {
    if (root.length - end.length >= 3 && root.endsWith(end)) {
      root = root.slice(0, -end.length);
      break;
    }
  }
  return root.length > 3 && root.endsWith(root[root.length - 1].repeat(2)) ? root.slice(0, -1) : root;
}

/** Lower case, no accents, no punctuation. */
function plain(text: string): string {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/’/g, "'");
}

function split(text: string): string[] {
  return (plain(text).match(/[a-z0-9][a-z0-9+#.'-]*[a-z0-9+#]|[a-z0-9]/g) ?? [])
    .flatMap((word) => (/^[a-z]+(-[a-z]+)+$/.test(word) ? [word.replace(/-/g, ""), ...word.split("-")] : [word.replace(/\.js$/, "")]))
    .filter((word) => !STOP.has(word));
}

const rootOf = (word: string): string => stem(SAME[word] ?? word);
const wordsOf = (text: string): string[] => split(text).map(rootOf);

/** One letter wrong, missing, extra or swapped. */
function nearly(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const rest = (x: string, from: number) => x.slice(from);
  return (
    rest(a, i + 1) === rest(b, i + 1) ||
    rest(a, i) === rest(b, i + 1) ||
    rest(a, i + 1) === rest(b, i) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && rest(a, i + 2) === rest(b, i + 2))
  );
}

/** Every number that decides what wins. They were tuned together, on the practice questions. */
export const KNOBS = {
  /** Words people ask with count more than words in the answer. */
  asked: 3,
  /** The first words in `asked` name the subject, so they count the most. */
  subject: 3,
  /** How quickly a repeated word stops adding anything. */
  repeat: 1.2,
  /** How much a long passage has to give way, from 0 to 1. */
  length: 0.3,
  /** What each word of a whole phrase adds. */
  phrase: 1.6,
  /** How much a word that nothing here knows weighs against an answer. */
  unknown: 3.2,
  /** The share of that weight that stays when the question names the subject itself. */
  onSubject: 0.5,
  /** Below this it says that it doesn't know. */
  weakest: 2.1,
};

export interface Hit {
  passage: Passage;
  score: number;
}

interface Entry {
  passage: Passage;
  /** How much each word counts in it. */
  words: Map<string, number>;
  length: number;
  /** Whole phrases people ask with, like "how does this work". */
  phrases: string[];
  /** What the passage is about, in a word or two. */
  subject: Set<string>;
}

/** Reads all passages once and returns the search over them. */
export function createSearch(knobs: typeof KNOBS) {
  const entries: Entry[] = PASSAGES.map((passage) => {
    const asked = plain(passage.asked).split(", ");
    const words = new Map<string, number>();
    const add = (text: string, weight: number) => {
      for (const word of wordsOf(text)) words.set(word, (words.get(word) ?? 0) + weight);
    };
    add(passage.text, 1);
    add(passage.asked, knobs.asked);
    add(asked[0], knobs.subject);
    return {
      passage,
      words,
      length: [...words.values()].reduce((sum, weight) => sum + weight, 0),
      phrases: asked.filter((phrase) => phrase.includes(" ")),
      subject: new Set(wordsOf(asked[0])),
    };
  });
  const average = entries.reduce((sum, { length }) => sum + length, 0) / entries.length;

  /** In how many passages each word is. Rare words say more. */
  const spread = new Map<string, number>();
  for (const { words } of entries) for (const word of words.keys()) spread.set(word, (spread.get(word) ?? 0) + 1);
  const rarity = (word: string): number => {
    const inHowMany = spread.get(word) ?? 0;
    return Math.log(1 + (entries.length - inHowMany + 0.5) / (inHowMany + 0.5));
  };

  /** Every word as it is written, to compare typing mistakes with. */
  const spelled = [...new Set(PASSAGES.flatMap(({ text, asked }) => split(`${text} ${asked}`)))].filter((word) => word.length >= 5);

  /** The root a word stands for, or null when nothing here is like it. */
  const understood = (word: string): string | null => {
    const root = rootOf(word);
    if (spread.has(root)) return root;
    if (word.length < 5) return null;
    const meant = spelled.find((known) => nearly(word, known));
    if (meant) return rootOf(meant);
    return (root.length >= 5 && [...spread.keys()].find((known) => known.length >= 5 && nearly(root, known))) || null;
  };

  /**
   * The passages that fit best, best first. Normally a strange word can make it
   * refuse. `open` leaves that decision to someone else.
   */
  return function search(question: string, most = 3, open = false): Hit[] {
    const asked = [...new Set(split(question))];
    const words = [...new Set(asked.map(understood))].filter((word) => word !== null);
    const said = ` ${plain(question).replace(/[^a-z0-9+#' -]/g, " ").replace(/\s+/g, " ").trim()} `;
    // A short word nobody knows is often just a typing mistake, so it weighs less.
    const strange = asked
      .filter((word) => understood(word) === null)
      .reduce((sum, word) => sum + knobs.unknown * (word.length < 5 ? 0.5 : 1), 0);

    return entries
      .map(({ passage, words: inside, length, phrases, subject }) => {
        const longest = Math.max(0, ...phrases.filter((phrase) => said.includes(` ${phrase} `)).map((phrase) => phrase.split(" ").length));
        let score = longest * knobs.phrase;
        let known = score;
        for (const word of words) {
          const count = inside.get(word) ?? 0;
          if (count === 0) continue;
          const room = knobs.repeat * (1 - knobs.length + (knobs.length * length) / average);
          score += (rarity(word) * count * (knobs.repeat + 1)) / (count + room);
          known += rarity(word);
        }
        // "Write me a poem": one word fits, the one that matters doesn't. When the
        // question names the subject itself, a strange word or two is no reason to refuse.
        const onSubject = words.some((word) => subject.has(word));
        return { passage, score: open || known > strange * (onSubject ? knobs.onSubject : 1.1) ? score : 0 };
      })
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, most);
  };
}

export const search = createSearch(KNOBS);

export interface Reply {
  text: string;
  source: Passage["source"] | null;
  /** "unsure" is the closest thing there is, and the page says so. */
  how: "sure" | "unsure" | "unknown";
  /** The passages that fit best, best first. The picture shows them. */
  found: string[];
  /** What else the visitor could have meant. */
  others: { id: string; title: string }[];
}

/** How much the words count next to the meaning. Found on the practice questions. */
const WORDS = 6;
const WORDS_TOP = 12;
/** A word from one of the answers speaks against "nothing here fits". */
const AGAINST_NONE = 4;
/** Below the first it says that it doesn't know. Below the second it says that it isn't sure. */
const KNOWS = 0.2;
const SURE = 0.42;

interface Fit {
  id: string;
  share: number;
}

/**
 * Meaning and words together, which is how search for AI is usually built: meaning
 * understands what someone is after, words get names and terms exactly right.
 */
export function rank(question: string, meaning: Meaning): Fit[] {
  const words = new Map(
    search(question, PASSAGES.length, true).map(({ passage, score }) => [passage.id, Math.min(score, WORDS_TOP) / WORDS_TOP]),
  );
  const strongest = Math.max(0, ...words.values());
  const scores = [...meaning.weigh(question)].map(
    ([id, score]) => [id, score + (id === "none" ? -AGAINST_NONE * strongest : WORDS * (words.get(id) ?? 0))] as const,
  );
  const highest = Math.max(...scores.map(([, score]) => score));
  const shares = scores.map(([id, score]) => ({ id, share: Math.exp(score - highest) }));
  const all = shares.reduce((sum, { share }) => sum + share, 0);
  return shares.map(({ id, share }) => ({ id, share: share / all })).sort((a, b) => b.share - a.share);
}

const passage = (id: string): Passage | undefined => PASSAGES.find((known) => known.id === id);
const WRITE_TO_ME = passage("contact")!.source;

/** One passage by its name, when the visitor says what they meant. */
export function open(id: string): Reply {
  const { text, source } = passage(id)!;
  return { text, source, how: "sure", found: [id], others: [] };
}

/** Small talk is an answer, but nobody means it. */
const SMALL_TALK = new Set(["hello", "thanks"]);

/** The passage that fits best, or an honest "I don't have that here". */
export function answer(question: string, meaning: Meaning | null = null): Reply {
  const skills = [...new Set(findSkills(question).map(({ skill }) => skill))];
  const [byWords] = search(question, 1);
  const found = (meaning ? rank(question, meaning) : search(question, 4).map(({ passage: { id } }) => ({ id, share: 1 })))
    .map(({ id }) => id)
    .filter((id) => id !== "none")
    .slice(0, 4);

  const others = (answered?: string) =>
    found
      .filter((id) => id !== answered && !SMALL_TALK.has(id))
      .slice(0, 2)
      .map((id) => ({ id, title: passage(id)!.title }));

  // A skill he can't show is named, not dressed up as something else.
  const gap = skills.length === 1 && !skills[0].proof ? skills[0] : undefined;
  if (gap && (!byWords || byWords.score < KNOBS.weakest * 2)) {
    return { text: `${gap.name} isn't on this site yet. Ask me about it, or about what comes close.`, source: WRITE_TO_ME, how: "sure", found, others: others() };
  }

  const best = meaning ? rank(question, meaning)[0] : byWords && byWords.score >= KNOBS.weakest ? { id: byWords.passage.id, share: 1 } : undefined;
  const fits = best && best.share >= KNOWS ? passage(best.id) : undefined;
  if (fits) {
    const { id, text, source } = fits;
    return { text, source, how: best!.share >= SURE ? "sure" : "unsure", found, others: SMALL_TALK.has(id) ? [] : others(id) };
  }

  const skill = skills.find(({ proof }) => proof);
  if (skill) {
    const place: Place = PLACES[Object.keys(skill.proof!)[0] as PlaceId];
    return {
      text: place.weak ? `${skill.name}: ${place.fact.toLowerCase()}.` : `Yes, ${skill.name} is in something you can check here.`,
      source: { label: place.title, href: place.href },
      how: "sure",
      found,
      others: others(),
    };
  }
  return { text: "I don't have that here, and I'd rather not guess. Try other words, or write to me.", source: WRITE_TO_ME, how: "unknown", found: [], others: [] };
}
