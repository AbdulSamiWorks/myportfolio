export type Topic = "ai" | "mlops" | "data" | "research" | "software" | "english";

export interface Certificate {
  /** The code printed on the certificate. It also names the image files. */
  code: string;
  title: string;
  issuer: string;
  /** ISO date printed on the certificate. */
  date: string;
  topic: Topic;
  /** Set for programmes made of several courses. */
  program?: {
    kind: "Professional Certificate" | "Specialization";
    courses: number;
    about: string;
  };
}

export const TOPICS: { id: Topic; label: string }[] = [
  { id: "ai", label: "AI and language models" },
  { id: "mlops", label: "Cloud and MLOps" },
  { id: "data", label: "Data science" },
  { id: "research", label: "Research" },
  { id: "software", label: "Software" },
  { id: "english", label: "English" },
];

/** Read from the certificates themselves. Newest first inside each group. */
export const CERTIFICATES: Certificate[] = [
  {
    code: "HVM5VTYL1GZ6",
    title: "IBM RAG and Agentic AI",
    issuer: "IBM",
    date: "2025-09-07",
    topic: "ai",
    program: {
      kind: "Professional Certificate",
      courses: 8,
      about: "Eight courses on building RAG apps and AI agents with LangChain, LangGraph and CrewAI.",
    },
  },
  {
    code: "M76Q8NJE4H3G",
    title: "Generative AI Engineering with LLMs",
    issuer: "IBM",
    date: "2025-09-18",
    topic: "ai",
    program: {
      kind: "Specialization",
      courses: 7,
      about: "Seven courses on building, training and fine-tuning transformer models.",
    },
  },
  {
    code: "WJT2TZ8999PW",
    title: "MLOps: Machine Learning Operations",
    issuer: "Duke University",
    date: "2025-09-27",
    topic: "mlops",
    program: {
      kind: "Specialization",
      courses: 4,
      about: "Four courses on putting models into production with MLflow, SageMaker and Azure ML.",
    },
  },
  {
    code: "9QTIANSFDPUB",
    title: "Practical Data Science for Data Analysts",
    issuer: "Corporate Finance Institute",
    date: "2025-09-18",
    topic: "data",
    program: {
      kind: "Specialization",
      courses: 5,
      about: "Five courses on Python, data preparation, regression and classification for finance.",
    },
  },
  { code: "A4JMA4YBN3BT", title: "Building AI Agents with DeepSeek using Make.com", issuer: "Board Infinity", date: "2025-10-26", topic: "ai" },
  { code: "G8BMU9D32Z2L", title: "Building Applications with DeepSeek", issuer: "Board Infinity", date: "2025-10-25", topic: "ai" },
  { code: "NW5KZIQZ4407", title: "Natural Language Processing with Classification and Vector Spaces", issuer: "DeepLearning.AI", date: "2025-10-22", topic: "ai" },
  { code: "2P5XLPZ8SV6L", title: "Improving Deep Neural Networks: Hyperparameter Tuning, Regularization and Optimization", issuer: "DeepLearning.AI", date: "2025-10-21", topic: "ai" },
  { code: "6CY5CO9FCJCQ", title: "Build Intelligent Agents Using DeepSeek & N8N", issuer: "Board Infinity", date: "2025-10-15", topic: "ai" },
  { code: "OE6DO572F9SA", title: "Generative AI Advanced Fine-Tuning for LLMs", issuer: "IBM", date: "2025-09-08", topic: "ai" },
  { code: "E7D611OL49LP", title: "Fundamentals of AI Agents Using RAG and LangChain", issuer: "IBM", date: "2025-09-08", topic: "ai" },
  { code: "1AGW00HOE72P", title: "Neural Networks and Deep Learning", issuer: "DeepLearning.AI", date: "2025-09-07", topic: "ai" },
  { code: "08GIK0K90J63", title: "Generative AI Engineering and Fine-Tuning Transformers", issuer: "IBM", date: "2025-09-07", topic: "ai" },
  { code: "0SLGTHQRUOCP", title: "Generative AI Language Modeling with Transformers", issuer: "IBM", date: "2025-08-31", topic: "ai" },
  { code: "A7XBKWY7L0P7", title: "Gen AI Foundational Models for NLP & Language Understanding", issuer: "IBM", date: "2025-08-22", topic: "ai" },
  { code: "EX5K7RD65ZOJ", title: "Agentic AI with LangChain and LangGraph", issuer: "IBM", date: "2025-08-09", topic: "ai" },
  { code: "LWPUWU7MHQE2", title: "Advanced RAG with Vector Databases and Retrievers", issuer: "IBM", date: "2025-08-09", topic: "ai" },
  { code: "J4HI2XMIV1TW", title: "Fundamentals of Building AI Agents", issuer: "IBM", date: "2025-08-09", topic: "ai" },
  { code: "QEVDHDO93VAP", title: "Build Multimodal Generative AI Applications", issuer: "IBM", date: "2025-08-06", topic: "ai" },
  { code: "6W43E9QZB97N", title: "Vector Databases for RAG: An Introduction", issuer: "IBM", date: "2025-07-31", topic: "ai" },
  { code: "29FTRTC3J8DQ", title: "Build RAG Applications: Get Started", issuer: "IBM", date: "2025-07-22", topic: "ai" },
  { code: "NWD4204ORA73", title: "Develop Generative AI Applications: Get Started", issuer: "IBM", date: "2025-07-13", topic: "ai" },
  { code: "CJMDMDGVWPJJ", title: "Introduction to TensorFlow for Artificial Intelligence, Machine Learning, and Deep Learning", issuer: "DeepLearning.AI", date: "2023-12-24", topic: "ai" },
  { code: "ZRBSUQSEB55M", title: "AI For Everyone", issuer: "DeepLearning.AI", date: "2023-09-08", topic: "ai" },
  { code: "P1FF5HEYEWA1", title: "MLOps Platforms: Amazon SageMaker and Azure ML", issuer: "Duke University", date: "2025-09-27", topic: "mlops" },
  { code: "K2YG300GE7XU", title: "Introduction to Cloud Computing", issuer: "IBM", date: "2025-09-24", topic: "mlops" },
  { code: "X4N3B7WUYKBZ", title: "DevOps, DataOps, MLOps", issuer: "Duke University", date: "2025-08-31", topic: "mlops" },
  { code: "FRDOMJU2FUHU", title: "Introduction to Information Technology and AWS Cloud", issuer: "Amazon Web Services", date: "2025-08-23", topic: "mlops" },
  { code: "ITGEI3FRFV15", title: "Cloud and AWS Basics", issuer: "LearnKartS", date: "2025-08-14", topic: "mlops" },
  { code: "GFLLS68LLU8D", title: "Python Essentials for MLOps", issuer: "Duke University", date: "2025-08-08", topic: "mlops" },
  { code: "LDLJBDKSLXN7", title: "Regression Models", issuer: "Johns Hopkins University", date: "2025-10-28", topic: "data" },
  { code: "F3VRXKC8QHBK", title: "Getting and Cleaning Data", issuer: "Johns Hopkins University", date: "2025-10-13", topic: "data" },
  { code: "CFC2UA9ODHOR", title: "Statistical Inference", issuer: "Johns Hopkins University", date: "2025-09-18", topic: "data" },
  { code: "U1U92AWKBUYH", title: "The Data Scientist's Toolbox", issuer: "Johns Hopkins University", date: "2025-09-14", topic: "data" },
  { code: "NHML65KA8RDO", title: "Regression Analysis: Simplify Complex Data Relationships", issuer: "Google", date: "2025-09-09", topic: "data" },
  { code: "AFY2O9KAPIBD", title: "Python for Data Science & AI: Hands-On Development", issuer: "IBM", date: "2025-09-08", topic: "data" },
  { code: "J6Q0IHLJ4HVM", title: "Regression Analysis: Fundamentals & Practical Applications", issuer: "Corporate Finance Institute", date: "2025-09-08", topic: "data" },
  { code: "189L3XUSISS0", title: "Classification: Fundamentals & Practical Applications", issuer: "Corporate Finance Institute", date: "2025-09-08", topic: "data" },
  { code: "FPALD0SNBXHZ", title: "Mathematical Biostatistics Boot Camp 1", issuer: "Johns Hopkins University", date: "2025-08-31", topic: "data" },
  { code: "Q2S8JB7W4WJW", title: "Python Fundamentals", issuer: "Corporate Finance Institute", date: "2025-08-28", topic: "data" },
  { code: "E4WEPWJYM3UZ", title: "Data Science & Machine Learning Fundamentals", issuer: "Corporate Finance Institute", date: "2025-08-23", topic: "data" },
  { code: "SLH896KUM7RZ", title: "Crash Course on Python", issuer: "Google", date: "2023-09-27", topic: "data" },
  { code: "8FK0FFQSUIT0", title: "Qualitative Research Methods", issuer: "University of Amsterdam", date: "2025-10-07", topic: "research" },
  { code: "739I0C54EAHO", title: "How to Write and Publish a Scientific Paper", issuer: "École Polytechnique", date: "2025-08-22", topic: "research" },
  { code: "22D39KVG6R8P", title: "Research Methodologies", issuer: "Queen Mary University of London", date: "2025-08-22", topic: "research" },
  { code: "DSHVIGMN29MB", title: "Introduction to Systematic Review and Meta-Analysis", issuer: "Johns Hopkins University", date: "2025-08-18", topic: "research" },
  { code: "KV248HT8PJOA", title: "Being a Researcher (in Information Science and Technology)", issuer: "Politecnico di Milano", date: "2025-08-15", topic: "research" },
  { code: "P2GYMXKNYT40", title: "Understanding Research Methods", issuer: "University of London and SOAS", date: "2025-07-18", topic: "research" },
  { code: "YL15BPDCRBFW", title: "How to Write a Research Paper", issuer: "Higher Education Commission, Pakistan", date: "2025-07-18", topic: "research" },
  { code: "L4FT4X2P3WOJ", title: "Programming with JavaScript", issuer: "Meta", date: "2025-10-04", topic: "software" },
  { code: "Q465IOT2LV9A", title: "Software Development Processes and Methodologies", issuer: "University of Minnesota", date: "2025-09-19", topic: "software" },
  { code: "O8HTYU52J59V", title: "JavaScript Deep Dive", issuer: "Scrimba", date: "2025-08-31", topic: "software" },
  { code: "RY9ED8ONCLHU", title: "Programming with C++", issuer: "Simplilearn", date: "2025-08-31", topic: "software" },
  { code: "IVCHLHNKS4OB", title: "JavaScript Programming Essentials", issuer: "IBM", date: "2025-08-30", topic: "software" },
  { code: "CG0AF94G8XVP", title: "MongoDB: The Complete Guide to NoSQL Database Development", issuer: "EDUCBA", date: "2025-08-30", topic: "software" },
  { code: "802VEG3MUNG2", title: "HTML, CSS, and JavaScript for Web Developers", issuer: "Johns Hopkins University", date: "2025-08-29", topic: "software" },
  { code: "CV3IJJAR1QM4", title: "Java: Linear Data Structures and Trees", issuer: "Codio", date: "2025-08-29", topic: "software" },
  { code: "ASAHSJ6H3T13", title: "Advanced JavaScript 1: Objects, Loops, Hoisting", issuer: "Scrimba", date: "2025-08-28", topic: "software" },
  { code: "D2DGH7WAFKW2", title: "C++: Algorithms", issuer: "Codio", date: "2025-08-28", topic: "software" },
  { code: "1DUED2Y3D6XW", title: "Introduction to Object-Oriented Programming in C++", issuer: "University of London, Goldsmiths", date: "2025-08-28", topic: "software" },
  { code: "YMJ8UOKTY6KF", title: "Java: Algorithms", issuer: "Codio", date: "2025-08-17", topic: "software" },
  { code: "9FSM4ZD46BHH", title: "Introduction to Front-End Development", issuer: "Meta", date: "2023-10-11", topic: "software" },
  { code: "QRGQSBMZBVXH", title: "Animation with JavaScript and jQuery", issuer: "University of California, Davis", date: "2023-10-07", topic: "software" },
  { code: "FZEAFKXCPJ86", title: "HTML and CSS in Depth", issuer: "Meta", date: "2023-09-11", topic: "software" },
  { code: "L3AY4KLF8T5A", title: "JavaScript Basics", issuer: "University of California, Davis", date: "2023-09-07", topic: "software" },
  { code: "PYV7DWDAJYDQ", title: "Build a Full Stack App using React and Express", issuer: "Coursera", date: "2023-08-24", topic: "software" },
  { code: "W3PF300IV7MA", title: "IELTS Writing Section Skills Mastery", issuer: "University of California, Irvine", date: "2025-08-14", topic: "english" },
  { code: "K9QWOKEY7O09", title: "IELTS Reading Section Skills Mastery", issuer: "University of California, Irvine", date: "2025-08-13", topic: "english" },
];

export const PROGRAMS = CERTIFICATES.filter((certificate) => certificate.program);

/** The single courses a visitor sees first: a spread of subjects and schools. */
const FIRST = [
  "NW5KZIQZ4407",
  "2P5XLPZ8SV6L",
  "E7D611OL49LP",
  "OE6DO572F9SA",
  "P1FF5HEYEWA1",
  "FRDOMJU2FUHU",
  "CFC2UA9ODHOR",
  "L4FT4X2P3WOJ",
];

export const COURSES = [
  ...FIRST.map((code) => CERTIFICATES.find((certificate) => certificate.code === code)!),
  ...CERTIFICATES.filter(({ code, program }) => !program && !FIRST.includes(code)),
];

/** Shown on the research side: how to do research, plus the statistics behind it. */
export const RESEARCH_TRAINING = CERTIFICATES.filter(
  ({ topic, title }) => topic === "research" || title === "Statistical Inference",
);

export function certificateImage(certificate: Certificate, size: "small" | "full"): string {
  return size === "small"
    ? `/certificates/small/${certificate.code}.webp`
    : `/certificates/${certificate.code}.webp`;
}

/** Coursera's own page that proves the certificate is real. */
export function verifyUrl(certificate: Certificate): string {
  const kind = certificate.program?.kind;
  if (kind === "Professional Certificate") {
    return `https://coursera.org/verify/professional-cert/${certificate.code}`;
  }
  if (kind === "Specialization") {
    return `https://coursera.org/verify/specialization/${certificate.code}`;
  }
  return `https://coursera.org/verify/${certificate.code}`;
}

export function monthAndYear(isoDate: string): string {
  return new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${isoDate}T00:00:00Z`),
  );
}
