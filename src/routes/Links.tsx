import type { ReactNode } from "react";
import { FileText, Globe, Mail, ScrollText } from "lucide-react";
import { FaGithub, FaLinkedin, FaMedium, FaXTwitter } from "react-icons/fa6";
import { SiPeerlist } from "react-icons/si";
import { Link } from "react-router-dom";
import { PAGES } from "../content/pages.ts";
import { SIDES } from "../content/sides.ts";
import { SITE, SOCIALS } from "../content/site.ts";
import { Ledge } from "../season/SeasonLayer.tsx";
import { PageHead } from "../ui/PageHead.tsx";

interface Place {
  label: string;
  note: string;
  href: string;
  icon: ReactNode;
}

const MAIN: Place[] = [
  { label: "Software side", note: "Live products, projects, an app to break", href: "/", icon: <Globe /> },
  { label: "Research side", note: "Two papers, and a model that trains live", href: "/research", icon: <ScrollText /> },
  { label: "Résumé", note: "One page, for software and AI roles", href: SIDES.software.cv.href, icon: <FileText /> },
  { label: "Research CV", note: "One page, for professors and labs", href: SIDES.research.cv.href, icon: <FileText /> },
];

const ELSEWHERE: Place[] = [
  { label: "GitHub", note: "Code", href: SOCIALS.github, icon: <FaGithub aria-hidden /> },
  { label: "LinkedIn", note: "Connect", href: SOCIALS.linkedin, icon: <FaLinkedin aria-hidden /> },
  { label: "Medium", note: "Articles", href: SOCIALS.medium, icon: <FaMedium aria-hidden /> },
  { label: "X", note: "Updates", href: SOCIALS.twitter, icon: <FaXTwitter aria-hidden /> },
  { label: "Peerlist", note: "Profile", href: SOCIALS.peerlist, icon: <SiPeerlist aria-hidden /> },
  { label: "Email", note: "Write to me", href: `mailto:${SITE.email}`, icon: <Mail /> },
];

/** The link for a bio. Everything fits on one phone screen. */
export default function Links() {
  return (
    <>
      <PageHead page={PAGES.links} />
      <div className="mx-auto w-full max-w-xl px-4 pb-16 pt-[6.2rem] sm:pb-24 sm:pt-32">
        <div className="flex items-center gap-4">
          <img
            src={SITE.portraitSmall}
            alt={SITE.name}
            width={224}
            height={224}
            className="h-[4.6rem] w-[4.6rem] rounded-2xl object-cover object-[50%_12%]"
          />
          <div>
            <h1 className="title-lg">{SITE.name}</h1>
            <p className="mt-0.5 leading-snug text-soft">
              {SITE.role}, {SITE.city}
            </p>
          </div>
        </div>
        <ul className="mt-6 space-y-2.5">
          {MAIN.map((place) => (
            <li key={place.label}>
              <PlaceLink place={place} />
            </li>
          ))}
        </ul>
        <ul className="mt-2.5 grid grid-cols-2 gap-2.5">
          {ELSEWHERE.map((place) => (
            <li key={place.label}>
              <PlaceLink place={place} />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function PlaceLink({ place: { label, note, href, icon } }: { place: Place }) {
  const look =
    "panel relative flex h-full items-center gap-3.5 px-4 py-3 transition-colors hover:border-ink/40 sm:px-5 sm:py-3.5";
  const inside = (
    <>
      <span className="pointer-events-none absolute inset-x-3 top-0 h-0">
        <Ledge border={0} />
      </span>
      <span className="text-accent [&_svg]:h-5 [&_svg]:w-5">{icon}</span>
      <span>
        <span className="block font-medium leading-tight">{label}</span>
        <span className="mt-0.5 block text-[0.95rem] leading-snug text-soft">{note}</span>
      </span>
    </>
  );
  if (href.startsWith("/") && !href.endsWith(".pdf")) {
    return (
      <Link to={href} className={look}>
        {inside}
      </Link>
    );
  }
  return (
    <a
      href={href}
      target={href.startsWith("mailto:") ? undefined : "_blank"}
      rel="noopener noreferrer"
      className={look}
    >
      {inside}
    </a>
  );
}
