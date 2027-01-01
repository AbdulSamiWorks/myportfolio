import type { ReactNode } from "react";
import { FileText, Globe, Mail, ScrollText } from "lucide-react";
import { FaGithub, FaLinkedin, FaMedium, FaXTwitter } from "react-icons/fa6";
import { SiPeerlist } from "react-icons/si";
import { Link } from "react-router-dom";
import { PAGES } from "../content/pages.ts";
import { SITE, SOCIALS } from "../content/site.ts";
import { Ledge } from "../season/SeasonLayer.tsx";
import { PageHead } from "../ui/PageHead.tsx";

const LINKS: { label: string; note: string; href: string; icon: ReactNode; color: string }[] = [
  { label: "Portfolio", note: "My work, with demos to try", href: "/", icon: <Globe />, color: "#FACC15" },
  { label: "Résumé", note: "One page, PDF", href: SITE.resume, icon: <FileText />, color: "#FFA48E" },
  { label: "Papers", note: "Two, first author", href: "/research", icon: <ScrollText />, color: "#BFDDFF" },
  { label: "GitHub", note: "Code", href: SOCIALS.github, icon: <FaGithub />, color: "#FFFFFF" },
  { label: "LinkedIn", note: "Connect with me", href: SOCIALS.linkedin, icon: <FaLinkedin />, color: "#BFDDFF" },
  { label: "Medium", note: "Articles about AI agents", href: SOCIALS.medium, icon: <FaMedium />, color: "#B9F2C6" },
  { label: "X", note: "Short updates", href: SOCIALS.twitter, icon: <FaXTwitter />, color: "#FFFFFF" },
  { label: "Peerlist", note: "Developer profile", href: SOCIALS.peerlist, icon: <SiPeerlist />, color: "#B9F2C6" },
  { label: "Email", note: SITE.email, href: `mailto:${SITE.email}`, icon: <Mail />, color: "#FACC15" },
];

export default function Links() {
  return (
    <>
      <PageHead page={PAGES.links} />
      <div className="mx-auto w-full max-w-xl px-4 pb-24 pt-36 sm:pt-40">
        <div className="flex items-center gap-4">
          <img
            src={SITE.portrait}
            alt={SITE.name}
            width={460}
            height={460}
            className="h-24 w-24 border-4 border-ink object-cover object-[50%_12%]"
          />
          <div>
            <h1 className="title-md !text-[1.9rem]">{SITE.name}</h1>
            <p className="mt-1">
              {SITE.role}, {SITE.city}
            </p>
          </div>
        </div>
        <ul className="mt-9 space-y-4">
          {LINKS.map(({ label, note, href, icon, color }) => {
            const inside = (
              <>
                <span className="text-[1.5rem] [&_svg]:h-6 [&_svg]:w-6">{icon}</span>
                <span>
                  <span className="block text-[1.15rem] font-bold leading-tight">{label}</span>
                  <span className="block leading-snug">{note}</span>
                </span>
              </>
            );
            const look =
              "relative flex items-center gap-4 border-4 border-ink px-4 py-3.5 transition-[transform,box-shadow] duration-200 hover:-translate-x-[3px] hover:-translate-y-[3px] hover:shadow-block";
            return (
              <li key={label}>
                {href.startsWith("/") && !href.endsWith(".pdf") ? (
                  <Link to={href} className={look} style={{ background: color }}>
                    <Ledge />
                    {inside}
                  </Link>
                ) : (
                  <a
                    href={href}
                    target={href.startsWith("mailto:") ? undefined : "_blank"}
                    rel="noopener noreferrer"
                    className={look}
                    style={{ background: color }}
                  >
                    <Ledge />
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
