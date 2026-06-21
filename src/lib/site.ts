// Single source of truth for identity, links, and contact.
// Update values here — never hardcode email/links in components again.

export const SITE = {
  name: "Abdul Sami",
  role: "AI Researcher & Full-Stack Developer",
  tagline:
    "I build privacy-preserving AI systems and modern web platforms — from Federated Learning research to production RAG/LLM apps.",
  shortBio:
    "Computer Science graduate, IEEE Access–published AI researcher, and full-stack engineer specializing in Federated Learning, NLP, and RAG/LLM systems.",
  location: "Islamabad, Pakistan",
  email: "abdulsami34421@gmail.com",
  domain: "https://abdulsami.xyz",
  resumeUrl:
    "https://drive.google.com/file/d/10v-YhuMqxlYiLGqPcMUwqSZQNXwGJV3E/view?usp=sharing",
  avatar:
    "https://res.cloudinary.com/dtf5nwiic/image/upload/v1752760967/sami_axhpjt.jpg",
  ogImage:
    "https://res.cloudinary.com/dtf5nwiic/image/upload/v1752760967/sami_axhpjt.jpg",
  university: "Iqra University",
} as const;

export const SOCIALS = {
  github: "https://github.com/AbdulSamiWorks",
  linkedin: "https://www.linkedin.com/in/abdul-sami-42904125a",
  twitter: "https://twitter.com/abdulsami191534",
  peerlist: "https://peerlist.io/sami7",
  medium: "https://medium.com/@abdulsami34421",
  website: "https://abdulsami.xyz/",
} as const;

// Headline metrics shown across the site. Keep these honest & in one place.
export const METRICS = [
  { value: "15+", label: "Projects Shipped" },
  { value: "1", label: "IEEE Publication" },
  { value: "60+", label: "Certifications" },
  { value: "99.1%", label: "Best Model Accuracy" },
] as const;

// Optional: Web3Forms access key for the contact form (free, no backend).
// Get one at https://web3forms.com and paste it here to enable live sending.
// While empty, the form gracefully falls back to opening the user's mail client.
export const WEB3FORMS_ACCESS_KEY = "";
