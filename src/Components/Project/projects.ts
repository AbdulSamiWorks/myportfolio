export interface ProjectItem {
  id: number;
  image: string | null;
  title: string;
  description: string;
  category: "AI / ML" | "Web" | "Research" | "Systems";
  tags: string[];
  url: string | null;
  repo: string | null;
  featured?: boolean;
}

const projects: ProjectItem[] = [
  {
    id: 1,
    image:
      "https://res.cloudinary.com/dtf5nwiic/image/upload/v1754149767/FYP_aleevo.png",
    title: "Decentralized Federated Learning for Ocular Disease",
    description:
      "A privacy-preserving web platform for ocular disease detection using Federated and Decentralized Federated Learning, reaching 99.1% accuracy on ODIR-5K while keeping patient data fully local.",
    category: "Research",
    tags: ["Federated Learning", "PyTorch", "Swin Transformer", "Healthcare"],
    url: "https://fyp.abdulsami.xyz/",
    repo: null,
    featured: true,
  },
  {
    id: 5,
    image:
      "https://res.cloudinary.com/dtf5nwiic/image/upload/v1752761246/documentgpt_tewfql.png",
    title: "DocumentGPT",
    description:
      "A RAG-based document chatbot that answers questions grounded in uploaded documents using LLMs, embeddings, and a retrieval pipeline.",
    category: "AI / ML",
    tags: ["RAG", "LLMs", "LangChain", "Streamlit"],
    url: "https://ai-documentgpt.streamlit.app/",
    repo: null,
    featured: true,
  },
  {
    id: 6,
    image: null,
    title: "Pak-Law GPT",
    description:
      "A bilingual legal assistant built on GPT-4 with LangChain and Qdrant for context-aware legal reasoning over Pakistani law, with structured retrieval and prompt orchestration.",
    category: "AI / ML",
    tags: ["RAG", "LangChain", "Qdrant", "GPT-4"],
    url: null,
    repo: null,
    featured: true,
  },
  {
    id: 7,
    image:
      "https://res.cloudinary.com/dtf5nwiic/image/upload/v1752761230/FL_PAPER_vip127.png",
    title: "Sarcasm Detection (IEEE Access)",
    description:
      "Attention-enhanced BiLSTM, GRU, and LSTM architectures for sarcasm detection under Federated Learning, achieving 98%+ accuracy. Results published in IEEE Access (2024).",
    category: "Research",
    tags: ["NLP", "BiLSTM", "Federated Learning", "IEEE Access"],
    url: "https://ieeexplore.ieee.org/abstract/document/10810407",
    repo: null,
    featured: true,
  },
  {
    id: 8,
    image: null,
    title: "3D Medical Image Segmentation",
    description:
      "Deep learning models for automatic head-and-neck cancer segmentation using 3D CT-PET data with CNN-based architectures.",
    category: "Research",
    tags: ["Computer Vision", "Segmentation", "CNN", "Medical AI"],
    url: null,
    repo: null,
  },
  {
    id: 4,
    image:
      "https://res.cloudinary.com/dtf5nwiic/image/upload/v1752761248/internship-03_zj72pk.png",
    title: "Cosmetics E-Commerce (MERN)",
    description:
      "Full-stack cosmetics store with authentication, Redux Toolkit state management, and a complete MERN backend.",
    category: "Web",
    tags: ["React", "Node.js", "MongoDB", "Redux"],
    url: "https://cosmetics-mocha.vercel.app/login",
    repo: null,
  },
  {
    id: 3,
    image:
      "https://res.cloudinary.com/dtf5nwiic/image/upload/v1752761247/internship-02_vtdxvi.png",
    title: "E-Commerce UI",
    description:
      "Responsive frontend e-commerce interface built with React and Tailwind CSS, focused on clean layout and reusable components.",
    category: "Web",
    tags: ["React", "TailwindCSS", "UI"],
    url: "https://internship-02.netlify.app/",
    repo: null,
  },
  {
    id: 2,
    image:
      "https://res.cloudinary.com/dtf5nwiic/image/upload/v1752761247/portfolio_pic_ktmnja.png",
    title: "Portfolio Website (v1)",
    description:
      "Personal portfolio built with HTML, Tailwind CSS, and JavaScript — the predecessor to this site.",
    category: "Web",
    tags: ["HTML", "TailwindCSS", "JavaScript"],
    url: "https://abdulsamiportfolio.vercel.app/",
    repo: null,
  },
  {
    id: 9,
    image: null,
    title: "Local AI Diagnosis Dashboard",
    description:
      "A lightweight web dashboard letting doctors upload images and get model predictions locally via a saved PyTorch model — no cloud dependency.",
    category: "AI / ML",
    tags: ["PyTorch", "Dashboard", "Inference"],
    url: null,
    repo: null,
  },
  {
    id: 11,
    image: null,
    title: "Persona Chatbot",
    description:
      "A conversational chatbot with persona tuning built on large language models for consistent, character-driven responses.",
    category: "AI / ML",
    tags: ["LLMs", "Chatbot", "Prompt Engineering"],
    url: null,
    repo: null,
  },
  {
    id: 12,
    image: null,
    title: "Proposal Review Bot",
    description:
      "An academic research-proposal evaluator using GPT with custom prompt chains to assess structure, novelty, and clarity.",
    category: "AI / ML",
    tags: ["LLMs", "GPT", "Automation"],
    url: null,
    repo: null,
  },
  {
    id: 14,
    image:
      "https://res.cloudinary.com/dtf5nwiic/image/upload/v1752761246/snakegame_nlceov.png",
    title: "Snake Game",
    description: "Classic snake game implemented in Java Swing.",
    category: "Systems",
    tags: ["Java", "Swing", "Game"],
    url: null,
    repo: null,
  },
  {
    id: 15,
    image:
      "https://res.cloudinary.com/dtf5nwiic/image/upload/v1752761246/chatapp_bpfmwf.png",
    title: "2-Person Chat App",
    description:
      "A peer-to-peer chat system using Java sockets and a Swing GUI for real-time messaging.",
    category: "Systems",
    tags: ["Java", "Sockets", "Networking"],
    url: null,
    repo: null,
  },
  {
    id: 13,
    image: null,
    title: "Console Voting System",
    description:
      "A C++ terminal-based voting system with candidate registration and live results tabulation.",
    category: "Systems",
    tags: ["C++", "CLI", "Data Structures"],
    url: null,
    repo: null,
  },
];

export default projects;
