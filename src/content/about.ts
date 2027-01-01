export interface Job {
  /** Also shown on the research side. */
  research?: boolean;
  title: string;
  place: string;
  where: string;
  from: string;
  to: string;
  /** Parts wrapped in ** are shown in bold. */
  points: string[];
}

export const JOBS: Job[] = [
  {
    title: "Software Engineer",
    place: "Uforia Infotech",
    where: "Islamabad",
    from: "Sep 2025",
    to: "now",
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
    points: ["Built an online shop, a school management system and a quiz app with React and Node.js."],
  },
];

export const SKILLS: { group: string; items: string[] }[] = [
  {
    group: "Generative AI",
    items: ["LLMs", "RAG", "AI agents", "LangChain", "Self-hosted models", "Hugging Face", "Ollama"],
  },
  {
    group: "Machine learning",
    items: ["PyTorch", "TensorFlow", "Federated learning", "Model evaluation"],
  },
  { group: "Backend", items: ["Python", "FastAPI", "Flask", "Node.js", "Express", "REST APIs"] },
  {
    group: "Frontend",
    items: ["React", "Next.js", "TypeScript", "JavaScript", "Tailwind CSS", "Vue.js"],
  },
  { group: "Databases", items: ["PostgreSQL", "MySQL", "MongoDB", "Qdrant"] },
  {
    group: "Deployment",
    items: ["Docker", "AWS", "GCP", "Linux", "Git", "Load balancing", "Caching"],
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
