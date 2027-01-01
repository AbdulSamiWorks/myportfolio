/**
 * Every fact that appears in more than one place lives here.
 * Change it once and the pages, link previews, sitemap and llms.txt all follow.
 */
export const SITE = {
  name: "Abdul Sami",
  role: "AI Engineer",
  employer: "Uforia Infotech",
  city: "Islamabad",
  country: "Pakistan",
  email: "abdulsami34421@gmail.com",
  /** The address the site is served from. No slash at the end. */
  url: "https://myportfolio-git-main-abdulsamiworks-projects.vercel.app",
  resume: "/Abdul-Sami-Resume.pdf",
  portrait: "/images/abdul-sami.webp",
  description:
    "AI engineer in Islamabad. Built a legal assistant with 130+ users, published two first-author papers on federated learning, and shipped 80+ features in three live products.",
} as const;

export const SOCIALS = {
  github: "https://github.com/AbdulSamiWorks",
  linkedin: "https://www.linkedin.com/in/abdul-sami-42904125a",
  medium: "https://medium.com/@abdulsami34421",
  twitter: "https://twitter.com/abdulsami191534",
  peerlist: "https://peerlist.io/sami7",
} as const;

/**
 * Paste a free key from https://web3forms.com to let the contact form send
 * by itself. While this is empty the form opens the visitor's email app.
 */
export const WEB3FORMS_ACCESS_KEY = "";
