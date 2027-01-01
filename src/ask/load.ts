import type { Meaning } from "./meaning.ts";
import type { Reply } from "./search.ts";
import tableAddress from "./words.bin.gz?url";

type Engine = typeof import("./search.ts");

let engine: Promise<Engine> | null = null;
let meaning: Meaning | null = null;
let table: Promise<void> | null = null;

/** Starts loading the search. Called when someone is about to ask, and free to call again. */
export function getReady(): void {
  if (!engine) {
    engine = import("./search.ts");
    engine.catch(() => (engine = null));
  }
  table ??= import("./meaning.ts")
    .then(({ fetchMeaning }) => fetchMeaning(tableAddress))
    .then((read) => {
      meaning = read;
    })
    .catch(() => {
      table = null; // Words alone keep working.
    });
}

/** Finds the answer. Waits for the table that compares meaning, but not longer than `patience`. */
export async function ask(question: string, patience = 2500): Promise<Reply> {
  getReady();
  const { answer } = await engine!;
  if (!meaning) await Promise.race([table, new Promise((done) => setTimeout(done, patience))]);
  return answer(question, meaning);
}

/** One answer by its name, for the "or did you mean" buttons. */
export async function open(id: string): Promise<Reply> {
  getReady();
  return (await engine!).open(id);
}
