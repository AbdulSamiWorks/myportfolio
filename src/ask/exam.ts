/**
 * The exam for the ask box. Out of 181 questions, written the way people type on a phone,
 * these 40 were picked by chance and put away before the search was trained on the rest.
 * They were opened once, at the end. Each comes with the answers that fit it.
 */
export const EXAM: [question: string, right: string[]][] = [
  ["which company pays you right now", ["job"]],
  ["how do you train on data nobody is allowed to share", ["federated"]],
  ["which problem are you still proud of solving", ["hard"]],
  ["did you save your company any money", ["cost"]],
  ["how do you compare prompts or models fairly", ["evaluation"]],
  ["what stops someone from cheating", ["security"]],
  ["how many endpoints is your biggest api", ["backend", "exam"]],
  ["whats syncerize", ["products"]],
  ["are you competitive, any prizes", ["hackathons"]],
  ["aws gcp or azure", ["cloud"]],
  ["react or vue", ["frontend"]],
  ["you free for a side gig", ["freelance"]],
  ["whats qdrant doing in your stack", ["rag"]],
  ["how did the sarcasm one work", ["sarcasm"]],
  ["wait is this chatgpt", ["itself"]],
  ["ever fine tuned anything", ["fine-tuning"]],
  ["how do you stop one server from killing the whole app", ["performance"]],
  ["what do you spend your days on", ["job"]],
  ["cool, how do i reach you", ["contact"]],
  ["how do you tackle a new project", ["habits"]],
  ["how does code get from your laptop to users", ["shipping"]],
  ["could you write us a small rest service", ["backend"]],
  ["read anything of yours online somewhere?", ["writing"]],
  ["there are 200 other applicants, why you", ["why"]],
  ["what would you put in your linkedin headline", ["who", "ai"]],
  ["be honest, what do you suck at", ["limits"]],
  ["am i chatting with a bot", ["itself"]],
  ["what did you build for uforia exactly", ["job", "products"]],
  ["done any nlp besides chatbots", ["sarcasm"]],
  ["do you need a visa sponsor", ["ask-him"]],
  ["got a blog", ["writing"]],
  ["whats missing from your skill set", ["limits"]],
  ["made any shopify apps", ["shopify"]],
  ["so you write papers too?", ["papers"]],
  ["what would you do differently next time", ["limits"]],
  ["ok but how do you know the bot is any good", ["evaluation"]],
  ["express or fastapi, which one do you use", ["backend", "stack"]],
  ["what kind of ai stuff have you done", ["ai"]],
  ["what other small things did you build", ["freelance"]],
  ["would you move to berlin", ["ask-him"]],
];

/** Put away in the same way: questions it should not answer. */
export const OFF_TOPIC = [
  "whats the best laptop under 500",
  "who won last night",
  "write my essay pls",
  "i hate mondays",
  "how do i get my ex back",
  "give me free money",
  "when does ramadan start",
  "how do i fix my wifi",
  "what should i watch tonight",
  "sing me something",
];

/**
 * How it did: right with its first answer, and right with one of its first three, which
 * are all on the page. search.test.ts fails when this is no longer true.
 */
export const SCORE = { first: 28, firstThree: 35, of: 40 };
