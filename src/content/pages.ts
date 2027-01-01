import { SITE } from "./site.ts";

export interface PageInfo {
  path: string;
  title: string;
  description: string;
  /** The picture in link previews, 1200 by 630. Pages without one use the home page's. */
  picture?: { src: string; alt: string };
}

export const MAIN_PICTURE = {
  src: "/og.png",
  alt: `${SITE.name}, ${SITE.role}. I build AI that reads law and draws designs, and software that stays up.`,
};

/** What an address that doesn't exist answers. Not in the sitemap. */
export const NOT_FOUND: PageInfo = {
  path: "/404",
  title: `Page not found, ${SITE.name}`,
  description: "This address doesn't exist on this site.",
};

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
      "A legal assistant that cites the section, an AI that turns one line into an editable design, an exam app for phones with weak internet, and privacy-safe eye disease detection.",
  },
  research: {
    path: "/research",
    title: `${SITE.name}, AI researcher`,
    description:
      "How can AI learn from data it never sees? Two first-author papers on federated learning, in PeerJ Computer Science and IEEE Access, and a model that trains while you watch.",
    picture: {
      src: "/og-research.png",
      alt: `${SITE.name}, AI researcher. I study how AI can learn from data it never sees.`,
    },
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
    description: `Email ${SITE.name} about a role, a project or research.`,
  },
  links: {
    path: "/linktree",
    title: `${SITE.name}'s links`,
    description: "GitHub, LinkedIn, papers, résumé and writing in one place.",
  },
} as const satisfies Record<string, PageInfo>;
