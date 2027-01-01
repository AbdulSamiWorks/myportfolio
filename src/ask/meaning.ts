/**
 * Compares meaning instead of words, so "where were you before this?" finds the work
 * history. It asks two things. What do the words mean? A table says for every piece of
 * a word how much it speaks for each answer, and a question adds up its pieces. And
 * which example question is it most like? The table and the examples come from
 * training/train.py.
 */
export interface Meaning {
  /** How much speaks for each answer. "none" means that nothing here fits. */
  weigh(question: string): Map<string, number>;
}

interface Head {
  ids: string[];
  /** How likely each answer is before anyone has asked anything. */
  start: number[];
  steps: number[];
  pieces: string;
  examples: Record<string, string[]>;
}

/** A longer word than this is not a word. */
const LONGEST = 40;
/** How much the example questions count next to the table. Found on the practice questions. */
const EXAMPLES = 8;

/** The file is a length, a short description in JSON, and then plain numbers. */
export function readMeaning(file: ArrayBuffer): Meaning {
  const headSize = new DataView(file).getUint32(0, true);
  const head: Head = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 4, headSize)));
  const rows = new Map(head.pieces.split(" ").map((piece, row) => [piece, row]));
  const weights = new Uint8Array(file, 4 + headSize, rows.size);
  const table = new Int8Array(file, 4 + headSize + rows.size, rows.size * head.ids.length);
  const width = head.ids.length;
  const likeExamples = compareWith(head.examples);

  return {
    weigh(question) {
      const sums = new Float64Array(width);
      let total = 0;
      for (const row of piecesOf(question, rows)) {
        total += weights[row];
        for (let answer = 0; answer < width; answer++) sums[answer] += table[row * width + answer] * weights[row];
      }
      const scores = head.start.map((start, answer) => start + (total === 0 ? 0 : (sums[answer] / total) * head.steps[answer]));
      const all = Math.log(scores.reduce((sum, score) => sum + Math.exp(score), 0));
      const like = likeExamples(question);
      return new Map(head.ids.map((id, answer) => [id, scores[answer] - all + EXAMPLES * (like.get(id) ?? 0)]));
    },
  };
}

/** Single words and pairs of them, so "first author" is more than "first" and "author". */
function termsOf(text: string): string[] {
  const words = text.toLowerCase().replace(/’/g, "'").match(/[a-z0-9+#]+/g) ?? [];
  return [...words, ...words.slice(1).map((word, index) => `${words[index]} ${word}`)];
}

/**
 * Says how much a question is like the two closest examples of each answer, from 0 to 1.
 * Terms that few examples have weigh more (TF-IDF).
 */
function compareWith(examples: Record<string, string[]>): (question: string) => Map<string, number> {
  const all = Object.entries(examples).flatMap(([id, questions]) => questions.map((question) => ({ id, terms: termsOf(question) })));
  const spread = new Map<string, number>();
  for (const { terms } of all) for (const term of new Set(terms)) spread.set(term, (spread.get(term) ?? 0) + 1);

  const weightsOf = (terms: string[]): Map<string, number> => {
    const counts = new Map<string, number>();
    for (const term of terms) if (spread.has(term)) counts.set(term, (counts.get(term) ?? 0) + 1);
    const weights = new Map([...counts].map(([term, count]) => [term, (1 + Math.log(count)) * (Math.log((1 + all.length) / (1 + spread.get(term)!)) + 1)]));
    const length = Math.hypot(...weights.values()) || 1;
    return new Map([...weights].map(([term, weight]) => [term, weight / length]));
  };
  const known = all.map(({ id, terms }) => ({ id, weights: weightsOf(terms) }));

  return (question) => {
    const asked = weightsOf(termsOf(question));
    const best = new Map<string, [number, number]>();
    for (const { id, weights } of known) {
      let like = 0;
      for (const [term, weight] of asked) like += weight * (weights.get(term) ?? 0);
      const [first, second] = best.get(id) ?? [0, 0];
      if (like > first) best.set(id, [like, first]);
      else if (like > second) best.set(id, [first, like]);
    }
    return new Map([...best].map(([id, [first, second]]) => [id, (first + second) / 2]));
  };
}

/** Cuts words into the largest pieces the table knows: "deployments" is "deployment" and "##s". */
function piecesOf(text: string, rows: Map<string, number>): number[] {
  const words = text.toLowerCase().normalize("NFD").replace(/\p{Mn}/gu, "").replace(/’/g, "'").match(/[a-z0-9]+|[^\sa-z0-9]/gu) ?? [];
  return words.flatMap((word) => {
    const found: number[] = [];
    let at = 0;
    while (at < word.length && word.length <= LONGEST) {
      let end = word.length;
      while (end > at && !rows.has((at > 0 ? "##" : "") + word.slice(at, end))) end--;
      if (end === at) return [];
      found.push(rows.get((at > 0 ? "##" : "") + word.slice(at, end))!);
      at = end;
    }
    return found;
  });
}

/** Fetches the table once. Browsers that can't unpack it keep the plain word search. */
export async function fetchMeaning(address: string): Promise<Meaning> {
  const response = await fetch(address);
  if (!response.ok) throw new Error(`The table answered ${response.status}`);
  const file = await response.arrayBuffer();
  const first = new Uint8Array(file, 0, 2);
  const packed = first[0] === 0x1f && first[1] === 0x8b;
  if (!packed) return readMeaning(file);
  const stream = new Blob([file]).stream().pipeThrough(new DecompressionStream("gzip"));
  return readMeaning(await new Response(stream).arrayBuffer());
}
