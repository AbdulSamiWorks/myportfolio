export interface Job {
  /** Also shown on the research side. */
  research?: boolean;
  title: string;
  place: string;
  where: string;
  from: string;
  to: string;
  /** The home page shows only this line. */
  short: string;
  /** Parts wrapped in ** are shown in bold, here and in `short`. */
  points: string[];
}

export const JOBS: Job[] = [
  {
    title: "Software Engineer",
    place: "Uforia Infotech",
    where: "Islamabad",
    from: "Sep 2025",
    to: "now",
    short: "**80+ features** in three live products. Promoted **within 3 months**.",
    points: [
      "Shipped **80+ features** in three live products: KIXXL, Syncerize and InstaDoodle.",
      "Built the **text-to-design system** that turns one rough line into an editable canvas.",
      "Cut page load times with caching, load balancing over several servers, and leaner code.",
      "Promoted to Software Engineer I **within 3 months**.",
    ],
  },
  {
    title: "AI Developer, freelance",
    place: "Independent",
    where: "Remote",
    from: "Sep 2024",
    to: "Sep 2025",
    short: "**4 apps** on GPT-4 and LangChain. One grew to **130+ users**.",
    points: [
      "Built **4 apps** on GPT-4 and LangChain: a legal assistant, a document chat, a persona bot and a proposal reviewer.",
      "Took the legal assistant from an idea to **130+ users**.",
    ],
  },
  {
    research: true,
    title: "Educational Researcher, AI",
    place: "Iqra University",
    where: "Islamabad",
    from: "Aug 2024",
    to: "Sep 2025",
    short: "**Two first-author papers**, one on eye disease and one on sarcasm.",
    points: [
      "Detected eye disease with **99%+ accuracy** across five clients, without moving patient images.",
      "Detected sarcasm with **98%+ accuracy** using a federated BiLSTM that beat GRU and LSTM.",
      "Both became **first-author papers**.",
    ],
  },
  {
    title: "MERN Stack Intern",
    place: "Eziline Software House",
    where: "Rawalpindi",
    from: "Jun 2023",
    to: "Sep 2023",
    short: "An online shop, a school system and a quiz app in React and Node.js.",
    points: ["Built an online shop, a school management system and a quiz app with React and Node.js."],
  },
];

export const SKILLS: { group: string; items: string[] }[] = [
  {
    group: "AI",
    items: [
      "LLMs",
      "RAG",
      "AI agents",
      "Federated learning",
      "Model evaluation",
      "PyTorch",
      "TensorFlow",
      "LangChain",
      "Hugging Face",
      "Ollama",
    ],
  },
  {
    group: "Backend and data",
    items: ["Python", "FastAPI", "Flask", "Node.js", "Express", "PostgreSQL", "MySQL", "MongoDB", "Qdrant"],
  },
  {
    group: "Frontend",
    items: ["React", "Next.js", "TypeScript", "JavaScript", "Tailwind CSS", "Vue.js"],
  },
  {
    group: "Deployment",
    items: ["Docker", "AWS", "GCP", "Linux", "Git", "Load balancing", "Caching"],
  },
];

/** How he works, each with the project that shows it. The drawings are in src/visuals/HowIWork.tsx. */
export const HABITS: { id: "test" | "offline" | "private"; title: string; text: string; to: string; link: string }[] = [
  {
    id: "test",
    title: "I test before I trust",
    text: "Before I trusted my legal assistant, I gave it 750+ legal questions and compared every answer with six other models.",
    to: "/projects#pak-law-ai",
    link: "See Pak-Law AI",
  },
  {
    id: "offline",
    title: "I build for bad internet",
    text: "My exam app saves every answer on the phone first, so a dropped connection loses nothing.",
    to: "/projects#exam-room",
    link: "See Exam Room",
  },
  {
    id: "private",
    title: "I leave private data where it is",
    text: "Both of my papers train a model without collecting anyone's scans or messages.",
    to: "/research",
    link: "See the research",
  },
];

export const EDUCATION = {
  degree: "BS Computer Science",
  school: "Iqra University, Islamabad",
  years: "2021 to 2025",
  points: ["CGPA 3.86 out of 4.00", "3rd in the class", "Scholarship in all 8 semesters"],
  finalProject:
    "Final-year project: finding eye disease with decentralised federated learning on a public dataset.",
  courses: [
    "Deep Learning",
    "Artificial Neural Networks",
    "Artificial Intelligence",
    "Data Science",
    "Probability and Statistics",
    "Linear Algebra",
    "Parallel and Distributed Computing",
  ],
};

export const EVENTS = [
  {
    name: "Xeven Solutions AI Hackathon",
    year: 2024,
    note: "Finalist. We had to build a working app on top of a language model.",
    image: "/images/xeven-hackathon.webp",
    width: 832,
    height: 492,
    alt: "Abdul Sami, in the centre, holding his finalist certificate at Xeven Solutions.",
  },
  {
    name: "Iqra University Python Hackathon",
    year: 2023,
    note: "Won four of the five rounds.",
    image: "/images/python-hackathon.webp",
    width: 1355,
    height: 609,
    alt: "Abdul Sami receiving his certificate at Iqra University's Python hackathon.",
  },
];

export const ARTICLES = [
  {
    title: "When (and When Not) to Use AI Agents",
    about: "For anyone who thinks every problem is solved by adding GPT.",
    href: "https://medium.com/@abdulsami34421/when-and-when-not-to-use-ai-agents-22b9e304fdf6",
  },
  {
    title: "Funny AI Agent Fails I've Seen (So You Don't Have To)",
    about: "Bugs and bloopers from the world of AI agents.",
    href: "https://medium.com/@abdulsami34421/funny-ai-agent-fails-ive-seen-so-you-don-t-have-to-fadc6086501b",
  },
];
