import { SITE } from "./site.ts";

export interface PageInfo {
  path: string;
  title: string;
  description: string;
}

/** Title and description of every page, for the browser tab and link previews. */
export const PAGES = {
  home: {
    path: "/",
    title: `${SITE.name}, ${SITE.role}`,
    description: SITE.description,
  },
  work: {
    path: "/projects",
    title: `Work by ${SITE.name}`,
    description:
      "A legal assistant that cites the section, an AI that turns one line into an editable design, privacy-safe eye disease detection, and an exam app for phones with weak internet.",
  },
  research: {
    path: "/research",
    title: `Research by ${SITE.name}`,
    description:
      "Two first-author papers on federated learning, in IEEE Access and PeerJ Computer Science, with a live demo that trains in your browser.",
  },
  certificates: {
    path: "/certificationsAndCourses",
    title: `${SITE.name}'s certificates`,
    description:
      "68 certificates from IBM, DeepLearning.AI, Google, Duke, Meta and others. Each one links to its Coursera verification page.",
  },
  about: {
    path: "/about",
    title: `About ${SITE.name}`,
    description:
      "Where Abdul Sami has worked, what he works with, his degree, hackathons and writing.",
  },
  contact: {
    path: "/contact",
    title: `Contact ${SITE.name}`,
    description: `Email ${SITE.name} about an AI role, a project or research.`,
  },
  links: {
    path: "/linktree",
    title: `${SITE.name}'s links`,
    description: "GitHub, LinkedIn, papers, résumé and writing in one place.",
  },
} as const satisfies Record<string, PageInfo>;
