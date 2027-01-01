import { CERTIFICATES, PROGRAMS } from "../content/certificates.ts";
import { SITE } from "../content/site.ts";

/** Something he can say about himself, and where a visitor can check it. */
export interface Passage {
  id: string;
  /** A few words for the "or did you mean" buttons. */
  title: string;
  text: string;
  source: { label: string; href: string };
  /** Other words people use for it. They help the search and are never shown. */
  asked: string;
}

const WORK = { label: "How I work", href: "/about#how-i-work" };
const JOBS = { label: "My jobs", href: "/about#experience" };
const PRODUCTS = { label: "Live products", href: "/projects#products" };
const ASSISTANT = { label: "Pak-Law AI", href: "/projects#pak-law-ai" };
const DESIGN = { label: "Text to design", href: "/projects#text-to-design" };
const EXAMS = { label: "Exam Room", href: "/projects#exam-room" };
const EYES = { label: "The eye disease work", href: "/projects#eye-disease" };
const PAPERS = { label: "My papers", href: "/research#papers" };
const SKILLS = { label: "What I work with", href: "/about#skills" };
const COURSES = { label: "My certificates", href: "/certificationsAndCourses" };
const EMAIL = { label: "Email me", href: `mailto:${SITE.email}` };
const CODE = { label: "This site's code", href: "https://github.com/AbdulSamiWorks/myportfolio" };

/** Everything the search can answer with. Only facts that are also elsewhere on the site. */
export const PASSAGES: Passage[] = [
  {
    id: "who",
    title: "Who I am",
    text: `I'm ${SITE.name}, a software and AI engineer in ${SITE.city}. I work at ${SITE.employer} and build AI systems end to end: the model, the backend and the screen people use.`,
    source: { label: "About me", href: "/about" },
    asked: "introduction, who are you, introduce yourself, tell me about yourself, about you, summary, what do you do, overview, background, short intro, profile, background, short version, in short",
  },
  {
    id: "job",
    title: "My job",
    text: `I'm a Software Engineer at ${SITE.employer}, since September 2025. I've shipped 80+ features in three live products: KIXXL, Syncerize and InstaDoodle.`,
    source: JOBS,
    asked: "current job, where do you work, where do you work now, company, employer, role, position, what do you do at work, Uforia, Uforia Infotech, day job, shipped, what did you ship, features, production, real users, day to day, employed, employed at the moment, which company",
  },
  {
    id: "promotion",
    title: "My promotion",
    text: "I was promoted to Software Engineer I within 3 months of starting.",
    source: JOBS,
    asked: "promoted, promotion, growth, career progress, how fast do you grow, level",
  },
  {
    id: "years",
    title: "My experience",
    text: "2+ years of development: my current job, a year of freelance AI work before it, and an internship in 2023.",
    source: JOBS,
    asked: "years of experience, how many years, how long, senior, junior, seniority, how experienced are you, work history, career, since when, started programming, professionally, programming experience, how long have you been coding, how long have you been programming, employers, companies you worked for",
  },
  {
    id: "rag",
    title: "My RAG assistant",
    text: "Yes. Pak-Law AI is a RAG assistant I built alone. It searches the source documents, hands the four closest passages to GPT-4o mini, and names the section it used. 130+ people have used it.",
    source: ASSISTANT,
    asked: "RAG, RAG pipeline, retrieval augmented generation, LLM app, chatbot, chatbots, document search, semantic search, vector database, Qdrant, LangChain, embeddings, GPT, OpenAI, assistant, Pak-Law AI, law, legal, people used it, user base, how many users, LLM apps, LLM in production, shipped an LLM, shipped LLM apps, AI app people use",
  },
  {
    id: "evaluation",
    title: "How I test AI",
    text: "With questions, not with a feeling. Pak-Law AI went through 750+ of them next to six open-source models, and every answer was compared, by its words and by what it says.",
    source: ASSISTANT,
    asked: "evaluation, how do you test AI, test AI answers, evaluate, evals, benchmark, measure quality, how do you know the model is good, compare models, compared, accuracy of answers, correct answers, Llama, Mistral, metrics, judge, score, scores, measure",
  },
  {
    id: "hallucination",
    title: "Made-up answers",
    text: "It looks things up before it answers. The model only gets the passages it just found, runs with the temperature at zero, and names its source so you can check.",
    source: ASSISTANT,
    asked: "hallucinations, hallucinate, make things up, makes things up, wrong answers, answers are correct, correctness, trust, guardrails, reliable, lies, grounded, citations, sources, inventing facts, invent, invented, fake answers, false",
  },
  {
    id: "cost",
    title: "The cost of AI",
    text: "At work I self-hosted an open-source image model and customised it, instead of paying an API for every try. That cut the running cost.",
    source: DESIGN,
    asked: "running cost, cost, costs, cheap, cheaper, save money, budget, expensive, paying, self-hosted model, self hosting, open-source model, GPU, run your own model, infrastructure, API spending, spend, bills, affordable",
  },
  {
    id: "generative",
    title: "AI that designs",
    text: "I built a pipeline at work that turns one rough line into a design you can still edit. The model makes the layers, and the editor draws them from JSON on a canvas.",
    source: DESIGN,
    asked: "generative AI, image generation, text to image, text to design, design tool, AI at work, poster, layers, pipeline, structured output, JSON",
  },
  {
    id: "performance",
    title: "Speed and scale",
    text: "At work I cut page load times with caching, load balancing over several servers, and leaner code.",
    source: JOBS,
    asked: "performance, speed, fast, faster, slow, scale, scaling, scalability, high traffic, latency, response time, optimise, optimization, caching, load balancer, load balancing, many users, servers, server goes down, servers go down, outage, downtime, crash, failover, traffic spike, handle many people at once, overloaded, server crashes, server dies, slow pages, load time, page speed, bottleneck",
  },
  {
    id: "backend",
    title: "Backend work",
    text: "Node.js, Express, REST APIs and SQL, and Python for AI work. Exam Room alone has 79 API endpoints.",
    source: EXAMS,
    asked: "backend, back end, server side, API, APIs, REST, build an API, Node, Node.js, Express, SQL, database, databases, data modelling, endpoints, Python",
  },
  {
    id: "frontend",
    title: "Frontend work",
    text: "React, TypeScript and Vue.js. At work I've built canvas-based design editors, and I built this site by hand in React.",
    source: SKILLS,
    asked: "frontend, front end, UI, user interface, interfaces, React, Vue, TypeScript, JavaScript, canvas, editor, HTML, CSS, web development, responsive, design a page",
  },
  {
    id: "offline",
    title: "Working offline",
    text: "Exam Room saves every answer on the phone first and keeps sending it until the server confirms. A dropped connection loses nothing.",
    source: EXAMS,
    asked: "offline, offline-first, sync, bad internet, weak connection, connection drops, reliability, data loss, mobile app, PWA, phone, lose the internet, no internet, signal",
  },
  {
    id: "exam",
    title: "My exam platform",
    text: "Exam Room is an exam platform for phones that I built alone: a clock that runs on the server, automatic marking, 79 API endpoints and 450+ tests.",
    source: EXAMS,
    asked: "Exam Room, exam app, full stack, fullstack, full-stack project, biggest project, education app, schools, students, platform, built from scratch, alone",
  },
  {
    id: "testing",
    title: "My tests",
    text: "Exam Room has 450+ automated tests, and this site runs its own checks on every push.",
    source: EXAMS,
    asked: "tests, testing, unit tests, automated tests, do you write tests, code quality, bugs, TDD, clean code, CI",
  },
  {
    id: "security",
    title: "Security",
    text: "Exam Room logs people in with a PIN or a fingerprint, limits wrong tries, and keeps its rules on the server, where nobody can change them.",
    source: EXAMS,
    asked: "security, secure, authentication, log in, login, password, passkeys, hack, cheat, cheating, safe, auth, permissions",
  },
  {
    id: "hard",
    title: "The hardest part",
    text: "Phones drop offline in the middle of an exam. So Exam Room saves every answer on the phone first, sends it again and again, and the server makes sure each one counts once.",
    source: EXAMS,
    asked: "hardest problem, difficult, challenge, challenging, tricky bug, proud of, problem you solved, interesting problem, complex, technical challenge, technical problem, biggest challenge, hard part",
  },
  {
    id: "papers",
    title: "My papers",
    text: "Two, both as first author: eye disease detection in PeerJ Computer Science (2026) and sarcasm detection in IEEE Access (2024). Both use federated learning.",
    source: PAPERS,
    asked: "papers, publications, published, research, journals, first author, academic, IEEE, PeerJ, how many papers, researcher, PhD",
  },
  {
    id: "federated",
    title: "Federated learning",
    text: "It trains a model without collecting the data. Each place trains on its own records and shares only what the model learned. Both of my papers use it.",
    source: { label: "My research", href: "/research" },
    asked: "federated learning, what is federated learning, privacy, private data, sensitive data, decentralised, distributed training, GDPR, learn without seeing the data, without sharing data, patient data, hospital data",
  },
  {
    id: "eyes",
    title: "Medical AI",
    text: "Five clients trained one model on eye scans and reached 99%+ accuracy, and no scan ever left its place.",
    source: EYES,
    asked: "eye disease, medical, healthcare, hospital, health, computer vision, image classification, images, accuracy, Swin Transformer, scans",
  },
  {
    id: "sarcasm",
    title: "Language models I trained",
    text: "A BiLSTM with attention spotted sarcasm with 98%+ accuracy and beat the GRU and LSTM versions, while the text stayed with the people who wrote it.",
    source: PAPERS,
    asked: "sarcasm, NLP, natural language processing, text classification, LSTM, BiLSTM, language, sentiment, text data, work with text",
  },
  {
    id: "training",
    title: "Training models",
    text: "PyTorch. I've trained Swin Transformer, EfficientNet and MobileNet on eye scans, and a BiLSTM on text.",
    source: PAPERS,
    asked: "PyTorch, TensorFlow, deep learning, machine learning, ML, train models, training, neural networks, which models, model training",
  },
  {
    id: "ai",
    title: "My AI projects",
    text: "Three kinds of AI work: a RAG assistant with 130+ users, a generative design pipeline at my job, and models I trained for two published papers.",
    source: { label: "My work", href: "/projects" },
    asked: "AI experience, experience with AI, artificial intelligence, LLM experience, what AI have you built, large language models, LLMs, AI engineer, AI projects, projects, what AI have you shipped, AI features, AI in production, kinds of AI",
  },
  {
    id: "degree",
    title: "My degree",
    text: "BS Computer Science from Iqra University, Islamabad, 2021 to 2025. CGPA 3.86 out of 4.00, third in the class, with a scholarship in all 8 semesters.",
    source: JOBS,
    asked: "degree, education, university, study, studied, student, GPA, CGPA, grades, marks, scholarship, college, graduate, graduated, bachelor, qualification",
  },
  {
    id: "certificates",
    title: "My certificates",
    text: `${CERTIFICATES.length} that you can check on Coursera, from IBM, DeepLearning.AI, Google, Duke and others. ${PROGRAMS.length} of them are full programmes.`,
    source: COURSES,
    asked: "certificates, certifications, certified, courses, Coursera, training courses, IBM certificate, how many certificates",
  },
  {
    id: "agents",
    title: "AI agents",
    text: "I've studied them in IBM's RAG and Agentic AI programme, with LangGraph and CrewAI, and written about when not to use them. No project here shows one yet.",
    source: COURSES,
    asked: "AI agents, agent, agentic, multi-agent, LangGraph, CrewAI, AutoGen, autonomous",
  },
  {
    id: "fine-tuning",
    title: "Fine-tuning",
    text: "I've finished two IBM courses on it. No project here shows it yet.",
    source: COURSES,
    asked: "fine-tune, fine tuning, fine-tuning, finetuned, LoRA, QLoRA, PEFT, adapt a model",
  },
  {
    id: "cloud",
    title: "Cloud and Docker",
    text: "AWS, GCP and Docker are on my résumé, and I've finished Amazon's own AWS course. No project here shows them yet, so ask me about them.",
    source: { label: "My résumé", href: SITE.resume },
    asked: "cloud, AWS, Amazon, GCP, Google Cloud, Azure, Docker, containers, Linux, DevOps",
  },
  {
    id: "shipping",
    title: "How I ship",
    text: "Every push does it. Exam Room builds and goes live by itself, and this site is checked by GitHub and then published by Vercel.",
    source: CODE,
    asked: "deployment, deploy, ship, release, releases, hosting, CI/CD, continuous integration, continuous delivery, pipeline to production, GitHub Actions, go live, Vercel, code into production, get code live",
  },
  {
    id: "shopify",
    title: "Shopify apps",
    text: "Yes. KIXXL and Syncerize are Shopify apps, rated 4.7 and 4.8 by the stores that use them, and I ship features in both.",
    source: PRODUCTS,
    asked: "Shopify, e-commerce, ecommerce, online store, shop, apps, merchants, rating, reviews",
  },
  {
    id: "products",
    title: "Live products",
    text: "KIXXL builds gang sheets for print shops, Syncerize keeps stock in step between stores, and InstaDoodle makes whiteboard videos. All three are live, and my code is in them.",
    source: PRODUCTS,
    asked: "live products, products, which products, live apps, apps I can open, try your apps, KIXXL, Syncerize, InstaDoodle, what does KIXXL do, SaaS, customers, startups",
  },
  {
    id: "freelance",
    title: "Freelance work",
    text: "For a year I built four LLM apps on my own: a RAG assistant, a document chat, a persona bot and a proposal reviewer.",
    source: { label: "Smaller projects", href: "/projects#smaller" },
    asked: "freelance, freelancer, clients, client work, side projects, document chat, chat with PDF, persona bot, own projects, independent, startups",
  },
  {
    id: "internship",
    title: "My internship",
    text: "In 2023 I was a MERN stack intern at Eziline Software House. I built an online shop, a school system and a quiz app.",
    source: JOBS,
    asked: "internship, intern, Eziline, MERN, MongoDB, first job, started",
  },
  {
    id: "hackathons",
    title: "Hackathons",
    text: "Finalist at the Xeven Solutions AI Hackathon in 2024, and winner of four of the five rounds at Iqra University's Python hackathon in 2023.",
    source: { label: "Hackathons", href: "/about#hackathons" },
    asked: "hackathon, hackathons, awards, competitions, achievements, prizes, won, winner, contest",
  },
  {
    id: "writing",
    title: "My articles",
    text: "Two articles on Medium about AI agents: when to use them, and the funny ways they fail.",
    source: { label: "Writing", href: "/about#writing" },
    asked: "blog, articles, writing, Medium, write, posts, content, read your articles, your blog, do you write",
  },
  {
    id: "place",
    title: "Where I am",
    text: `${SITE.city}, ${SITE.country}. That's five hours ahead of London in winter. I've also worked fully remote for a year as a freelancer.`,
    source: { label: "Contact", href: "/contact" },
    asked: "where are you, location, based, live, country, city, time zone, timezone, remote, work remotely, office, onsite, hybrid, Pakistan, Islamabad, work from home, home office, travel",
  },
  {
    id: "contact",
    title: "How to reach me",
    text: `Write to ${SITE.email}. Two lines are enough.`,
    source: EMAIL,
    asked: "contact, email, reach you, get in touch, hire you, talk, message, call, schedule a call, schedule, interview, meeting, phone number, LinkedIn",
  },
  {
    id: "resume",
    title: "My résumé",
    text: "It's one page, made for software and AI roles. There is a research version too, for professors and labs.",
    source: { label: "Open my résumé", href: SITE.resume },
    asked: "resume, CV, curriculum vitae, download, PDF",
  },
  {
    id: "why",
    title: "Why me",
    text: "I take an AI feature past the demo: tested on real questions, cheap enough to run, and fast enough to leave on.",
    source: WORK,
    asked: "why should we hire you, why hire you, why you, strengths, strength, what makes you different, makes you different, good at, best skill, stand out, special, unique, different from others, good fit, right fit, fit for this role, value, bring to the team",
  },
  {
    id: "limits",
    title: "My limits",
    text: "Each project here says where it stops. Pak-Law AI, for example, only knows the documents I gave it, so a change in the law has to be added by hand.",
    source: { label: "My work", href: "/projects" },
    asked: "limits, weakness, weaknesses, limitations, fail, failure, failed, what can't you do, bad at, mistakes, where does it break, improve, what can it not do, can your assistant not do, not able to, weak points, weak, drawbacks, shortcomings, downsides, struggle",
  },
  {
    id: "stack",
    title: "My stack",
    text: "The ones I build with: Python, TypeScript, React, Node.js, SQL, PyTorch, LangChain and Qdrant.",
    source: SKILLS,
    asked: "tech stack, stack, tools, technologies, skills, programming languages, what languages do you know, frameworks, what do you use",
  },
  {
    id: "habits",
    title: "How I work",
    text: "I test before I trust, I build for bad internet, and I leave private data where it is.",
    source: WORK,
    asked: "how do you work, working style, principles, process, approach, values, habits, work ethic, how do you like to work, like to work",
  },
  {
    id: "site",
    title: "This website",
    text: "By hand, in React and TypeScript. The search you're using, the traffic in this picture and the model that trains on my research page all run in your browser.",
    source: CODE,
    asked: "this site, this website, portfolio, how did you build this, how was this made, who designed, snow, source code, website template, did you use a template, built by hand",
  },
  {
    id: "itself",
    title: "How this box works",
    text: "A small search I built, not a chatbot. It picks the answer of mine that fits your question best, by its words and its meaning, so it can't make anything up. It runs in your browser.",
    source: CODE,
    asked: "how does this work, are you AI, are you a bot, is this ChatGPT, language model answering, real AI, how do you answer, what are you, are you real, how does the search work, am I talking to AI, who made you, who built you",
  },
  {
    id: "ask-him",
    title: "Pay and dates",
    text: "That one I'd rather answer myself. Write to me, two lines are enough.",
    source: EMAIL,
    asked: "salary, expected salary, notice period, visa, sponsorship, relocate, relocation, available, availability, start date, when can you start, open to work, looking for a job, age, married, religion, politics",
  },
  {
    id: "hello",
    title: "Say hello",
    text: "Hi! Ask me what I've built, how I test AI, or anything else you'd ask in an interview.",
    source: { label: "About me", href: "/about" },
    asked: "hello, hello there, good morning, good evening, how are you, how are you doing, assalamualaikum",
  },
  {
    id: "thanks",
    title: "Say thanks",
    text: "You're welcome. If you'd like to talk, an email is the quickest way to reach me.",
    source: EMAIL,
    asked: "thanks, thank you, thanks a lot, great answer, goodbye, awesome",
  },
];
