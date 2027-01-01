export interface WorkLink {
  label: string;
  href: string;
}

export interface Project {
  id: "pak-law-ai" | "text-to-design" | "eye-disease" | "exam-room";
  name: string;
  /** For the small links at the top of the work page. */
  short: string;
  /** One sentence a recruiter can repeat to a colleague. */
  summary: string;
  /** What made it hard, and what he decided. This is what gets asked in an interview. */
  decisions: { problem: string; decision: string }[];
  /** The way it works, in order. Shown on the work page. */
  steps: string[];
  /** What it can't do. Someone who built it knows, and a careful reader will ask. */
  limit?: string;
  /** Short facts. Only things that can be checked. */
  proof: string[];
  stack: string[];
  links: WorkLink[];
}

export const PROJECTS: Project[] = [
  {
    id: "pak-law-ai",
    name: "Pak-Law AI",
    short: "Pak-Law AI",
    summary:
      "Ask a question about Pakistani law in English or Urdu. Get an answer that names the act and the section, so you can check it.",
    decisions: [
      {
        problem: "A chatbot that sounds sure but is wrong does real harm in law.",
        decision:
          "It looks the law up before it answers. Each question pulls the four closest passages from the acts, and the answer is written from those with the temperature at zero.",
      },
      {
        problem: "“It seems good” is not a test.",
        decision:
          "I ran 750+ legal questions through it and through six open-source models, and compared every answer: its wording, its meaning, and whether it points to Pakistani law at all.",
      },
    ],
    steps: [
      "The acts are read from PDF and cut into passages of 2,000 characters.",
      "Each passage gets an embedding, made locally with Ollama, and goes into Qdrant.",
      "A question pulls the four passages closest to it in meaning.",
      "GPT-4o mini writes the answer from them: the act, the section, the punishment, then a plain explanation in English and Urdu.",
    ],
    limit:
      "It only knows the acts I gave it, so a new amendment has to be added by hand. It explains the law and names the section. It doesn't replace a lawyer.",
    proof: ["130+ users", "750+ test questions", "Built alone"],
    stack: ["Python", "LangChain", "Qdrant", "GPT-4o mini", "Ollama"],
    links: [{ label: "Read the code", href: "https://github.com/AbdulSamiWorks/Pak-Law-gpt" }],
  },
  {
    id: "text-to-design",
    name: "One line in, an editable design out",
    short: "Text to design",
    summary:
      "Someone types a rough idea and gets a design they can still change, piece by piece. Built at Uforia Infotech for an agency client.",
    decisions: [
      {
        problem: "Image models return one flat picture. A designer can't move the logo in a flat picture.",
        decision:
          "I split the work into layers: background, foreground, and logo with its colours. The result is structured JSON that the canvas draws, so every piece stays movable.",
      },
      {
        problem: "Paid image APIs charge for every try, and people try a lot.",
        decision:
          "I self-hosted an open-source model and customised it, which cut the cost. Making the layers separately also cut the waiting time.",
      },
    ],
    steps: [
      "A language model turns the rough line into a clear design brief.",
      "The background, the foreground and the logo with its colours are made one layer at a time.",
      "Everything becomes structured JSON.",
      "The editor draws that JSON on a canvas, and every piece stays editable.",
    ],
    proof: ["4-step pipeline", "3 layers", "Self-hosted model"],
    stack: ["Python", "Self-hosted image model", "LLM prompt refinement", "JSON to canvas"],
    links: [],
  },
  {
    id: "exam-room",
    name: "Exam Room",
    short: "Exam Room",
    summary:
      "Class tests on a student's own phone, made for weak internet and for students who might peek at another app.",
    decisions: [
      {
        problem: "Phones drop offline in the middle of an exam.",
        decision:
          "Every answer is saved on the phone first, then sent again and again until the server confirms it. Closing the app loses nothing.",
      },
      {
        problem: "A timer in the browser can be cheated.",
        decision:
          "The clock runs on the server and never stops. Leaving the page is recorded, and after the allowed exits the test locks until the teacher opens it.",
      },
    ],
    steps: [
      "The teacher pastes the paper as plain text. The app turns it into questions and points out mistakes.",
      "Students log in with a roll number and a PIN. The server starts the clock.",
      "Answers are kept on the phone and sent until the server confirms them.",
      "Multiple choice marks itself. Written answers wait for the teacher, who then releases the results.",
    ],
    limit:
      "No website can stop a second phone from photographing the screen. So the app notices when a student leaves the page, and makes leaving costly.",
    proof: ["79 API endpoints", "450+ tests", "Strict TypeScript throughout"],
    stack: ["TypeScript", "React", "Express", "SQLite / Turso", "Zod"],
    links: [{ label: "Read the code", href: "https://github.com/AbdulSamiWorks/Exam-Room" }],
  },
  {
    id: "eye-disease",
    name: "Eye disease, found without sharing a scan",
    short: "Eye disease",
    summary:
      "Hospitals can't hand over patient scans. So the model travels between them and the scans stay where they are.",
    decisions: [
      {
        problem: "Each hospital's patients look different, so a model trained in one place fails in the next.",
        decision:
          "Five clients train the same model on their own eye scans and share only what the model learned. I compared Swin Transformer with MobileNetV2 and EfficientNet-B0.",
      },
      {
        problem: "A central server is a single point of failure.",
        decision:
          "So the paper also tests a version with no server at all, where the clients pass updates straight to each other.",
      },
    ],
    steps: [
      "The public ODIR-5K eye scans are split between five clients.",
      "Each client trains the same model on its own share.",
      "Only the trained weights are combined, by a server or straight between the clients.",
      "The combined model goes back out, and the next round starts.",
    ],
    limit:
      "It was tested on a public set of eye scans, split to act like five places. It hasn't been tried in a working hospital.",
    proof: ["99%+ accuracy", "5 clients", "Published in PeerJ Computer Science"],
    stack: ["PyTorch", "Flower", "Swin Transformer", "ODIR-5K"],
    links: [
      { label: "Read the paper", href: "https://doi.org/10.7717/peerj-cs.3942" },
    ],
  },
];

export interface Product {
  name: string;
  what: string;
  rating: string;
  where: string;
  href: string;
}

/** Live products at Uforia Infotech that his 80+ features went into. */
export const PRODUCTS: Product[] = [
  {
    name: "KIXXL",
    what: "Gang sheet builder for print shops",
    rating: "4.7",
    where: "Shopify stores",
    href: "https://apps.shopify.com/kixxl",
  },
  {
    name: "Syncerize",
    what: "Keeps stock and orders in step between stores",
    rating: "4.8",
    where: "Shopify stores",
    href: "https://apps.shopify.com/syncerize",
  },
  {
    name: "InstaDoodle",
    what: "Whiteboard-style video maker",
    rating: "4.9",
    where: "its customers",
    href: "https://instadoodle.com",
  },
];

export interface SmallProject {
  name: string;
  what: string;
  stack: string;
  link?: WorkLink;
}

export const SMALL_PROJECTS: SmallProject[] = [
  {
    name: "DocumentGPT",
    what: "Upload a PDF and ask it questions. Answers come from the document.",
    stack: "GPT-4, LangChain, Streamlit",
  },
  {
    name: "Proposal review bot",
    what: "Reads a research proposal and comments on its structure, novelty and clarity.",
    stack: "GPT-4, LangChain",
  },
  {
    name: "Persona bot",
    what: "A chatbot that keeps one character's voice through a long conversation.",
    stack: "GPT-4, LangChain",
  },
  {
    name: "Cosmetics store",
    what: "Full online shop with accounts, a cart and product management.",
    stack: "React, Redux Toolkit, Node.js, MongoDB",
    link: { label: "Open it", href: "https://cosmetics-mocha.vercel.app/login" },
  },
  {
    name: "This website",
    what: "Built by hand. It reads job posts, trains a small neural network and follows the weather.",
    stack: "React, TypeScript, Tailwind",
    link: { label: "Code", href: "https://github.com/AbdulSamiWorks/myportfolio" },
  },
];
