import type { ReactNode } from "react";
import { FileText, Globe, Mail, ScrollText } from "lucide-react";
import { FaGithub, FaLinkedin, FaMedium, FaXTwitter } from "react-icons/fa6";
import { SiPeerlist } from "react-icons/si";
import { Link } from "react-router-dom";
import { PAGES } from "../content/pages.ts";
import { SITE, SOCIALS } from "../content/site.ts";
import { Ledge } from "../season/SeasonLayer.tsx";
import { PageHead } from "../ui/PageHead.tsx";

const LINKS: { label: string; note: string; href: string; icon: ReactNode }[] = [
  { label: "Software side", note: "Live products, projects, and an app to break", href: "/", icon: <Globe /> },
  { label: "Research side", note: "Two papers, and a model that trains as you watch", href: "/research", icon: <ScrollText /> },
  { label: "Résumé", note: "One page, PDF", href: SITE.resume, icon: <FileText /> },
  { label: "GitHub", note: "Code", href: SOCIALS.github, icon: <FaGithub /> },
  { label: "LinkedIn", note: "Connect with me", href: SOCIALS.linkedin, icon: <FaLinkedin /> },
  { label: "Medium", note: "Articles about AI agents", href: SOCIALS.medium, icon: <FaMedium /> },
  { label: "X", note: "Short updates", href: SOCIALS.twitter, icon: <FaXTwitter /> },
  { label: "Peerlist", note: "Developer profile", href: SOCIALS.peerlist, icon: <SiPeerlist /> },
  { label: "Email", note: SITE.email, href: `mailto:${SITE.email}`, icon: <Mail /> },
];

export default function Links() {
  return (
    <>
      <PageHead page={PAGES.links} />
      <div className="mx-auto w-full max-w-xl px-4 pb-24 pt-28 sm:pt-32">
        <div className="flex items-center gap-4">
          <img
            src={SITE.portrait}
            alt={SITE.name}
            width={460}
            height={460}
            className="h-20 w-20 rounded-2xl object-cover object-[50%_12%]"
          />
          <div>
            <h1 className="title-lg">{SITE.name}</h1>
            <p className="mt-0.5 text-soft">
              {SITE.role}, {SITE.city}
            </p>
          </div>
        </div>
        <ul className="mt-9 space-y-2.5">
          {LINKS.map(({ label, note, href, icon }) => {
            const inside = (
              <>
                <span className="text-accent [&_svg]:h-5 [&_svg]:w-5">{icon}</span>
                <span>
                  <span className="block font-medium leading-tight">{label}</span>
                  <span className="mt-0.5 block text-[0.97rem] leading-snug text-soft">{note}</span>
                </span>
              </>
            );
            const look =
              "panel relative flex items-center gap-4 px-5 py-3.5 transition-colors hover:border-ink/40";
            return (
              <li key={label}>
                {href.startsWith("/") && !href.endsWith(".pdf") ? (
                  <Link to={href} className={look}>
                    <div className="pointer-events-none absolute inset-x-3 top-0 h-0">
                      <Ledge border={0} />
                    </div>
                    {inside}
                  </Link>
                ) : (
                  <a
                    href={href}
                    target={href.startsWith("mailto:") ? undefined : "_blank"}
                    rel="noopener noreferrer"
                    className={look}
                   
                  >
                    <div className="pointer-events-none absolute inset-x-3 top-0 h-0">
                      <Ledge border={0} />
                    </div>
                    {inside}
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
