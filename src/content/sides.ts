import { SITE } from "./site.ts";

/**
 * The same person, two front doors. "/" is for software and AI roles, and is the
 * link for a job CV. "/research" is for professors and labs, and is the link for
 * a research CV. Everything that differs between them is here.
 */
export type Side = "software" | "research";

export interface SideContent {
  home: string;
  role: string;
  cv: { href: string; short: string; label: string; open: string };
  closing: { title: string; text: string };
  /** Work that this side shows first. */
  first?: string;
}

export const SIDES: Record<Side, SideContent> = {
  software: {
    home: "/",
    role: SITE.role,
    cv: { href: SITE.resume, short: "Résumé", label: "Résumé", open: "Open my résumé" },
    closing: {
      title: "Have a problem that AI should solve?",
      text: "A role, a project or just an idea: tell me about it. Two lines are enough.",
    },
  },
  research: {
    home: "/research",
    role: "AI researcher",
    cv: {
      href: "/Abdul-Sami-Research-CV.pdf",
      short: "CV",
      label: "Research CV",
      open: "Open my research CV",
    },
    closing: {
      title: "Working on something like this?",
      text: "A position, a project or a question about a paper: write to me. Two lines are enough.",
    },
    first: "eye-disease",
  },
};
