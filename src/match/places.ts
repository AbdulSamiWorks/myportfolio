import { SITE } from "../content/site.ts";

/** Somewhere a visitor can go to check a skill. */
export interface Place {
  title: string;
  /** What it is, in one short line. */
  fact: string;
  href: string;
  /** Paid work counts for more, so it is shown even when something else shows the same. */
  work?: boolean;
  /** Learned or listed, but not used in anything on this site. Shown last, and says so. */
  weak?: boolean;
}

export const PLACES = {
  uforia: {
    title: `My job at ${SITE.employer}`,
    fact: "80+ features in three live products",
    href: "/projects#products",
    work: true,
  },
  "text-to-design": {
    title: "Text to design, built at work",
    fact: "One rough line in, an editable design out",
    href: "/projects#text-to-design",
    work: true,
  },
  "pak-law-ai": {
    title: "Pak-Law AI",
    fact: "A RAG assistant I built alone, with 130+ users",
    href: "/projects#pak-law-ai",
  },
  "exam-room": {
    title: "Exam Room",
    fact: "A full-stack exam platform with 450+ automated tests",
    href: "/projects#exam-room",
  },
  "eye-disease": {
    title: "My eye disease paper",
    fact: "First author, PeerJ Computer Science, 2026",
    href: "/research#papers",
  },
  sarcasm: {
    title: "My sarcasm paper",
    fact: "First author, IEEE Access, 2024",
    href: "/research#papers",
  },
  smaller: {
    title: "Smaller projects",
    fact: "Three GPT-4 apps and an online shop",
    href: "/projects#smaller",
  },
  site: {
    title: "This website",
    fact: "Built by hand, and the code is public",
    href: "https://github.com/AbdulSamiWorks/myportfolio",
  },
  degree: {
    title: "My degree",
    fact: "BS Computer Science, CGPA 3.86, third in the class",
    href: "/about#experience",
  },
  courses: {
    title: "Courses I finished",
    fact: "Learned, but not used in a project here yet",
    href: "/certificationsAndCourses",
    weak: true,
  },
  resume: {
    title: "Also on my résumé",
    fact: "No project here shows these yet. Ask me about them",
    href: SITE.resume,
    weak: true,
  },
} as const satisfies Record<string, Place>;

export type PlaceId = keyof typeof PLACES;
