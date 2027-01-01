import { Link } from "react-router-dom";
import { FaGithub, FaLinkedin, FaMedium, FaXTwitter } from "react-icons/fa6";
import { SiPeerlist } from "react-icons/si";
import { SITE, SOCIALS } from "../content/site.ts";

const PAGES = [
  { to: "/projects", label: "Work" },
  { to: "/research", label: "Research" },
  { to: "/certificationsAndCourses", label: "Certificates" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
  { to: "/linktree", label: "All my links" },
];

const ACCOUNTS = [
  { href: SOCIALS.github, label: "GitHub", Icon: FaGithub },
  { href: SOCIALS.linkedin, label: "LinkedIn", Icon: FaLinkedin },
  { href: SOCIALS.medium, label: "Medium", Icon: FaMedium },
  { href: SOCIALS.twitter, label: "X", Icon: FaXTwitter },
  { href: SOCIALS.peerlist, label: "Peerlist", Icon: SiPeerlist },
];

export function Footer() {
  return (
    <footer className="on-ink border-t-4 border-ink bg-ink text-cream">
      <div className="wrap flex flex-col gap-7 pb-16 pt-9 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="font-display text-xl">{SITE.name}</p>
          <p className="mt-1 text-cream/80">
            {SITE.role}, {SITE.city}
          </p>
        </div>
        <ul className="flex max-w-md flex-wrap gap-x-5 gap-y-2 font-bold">
          {PAGES.map(({ to, label }) => (
            <li key={to}>
              <Link to={to} className="link">
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <ul className="flex gap-2">
          {ACCOUNTS.map(({ href, label, Icon }) => (
            <li key={label}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                title={label}
                className="flex h-11 w-11 items-center justify-center border-[3px] border-cream text-xl transition-colors hover:bg-cream hover:text-ink"
              >
                <Icon />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
