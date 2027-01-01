import { Link } from "react-router-dom";
import { FaGithub, FaLinkedin, FaMedium, FaXTwitter } from "react-icons/fa6";
import { SiPeerlist } from "react-icons/si";
import { SITE, SOCIALS } from "../content/site.ts";
import { useSide } from "./side.ts";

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
  const { role, home } = useSide();
  return (
    <footer className="border-t border-line bg-surface">
      <div className="wrap flex flex-col gap-7 pb-14 pt-10 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="font-semibold">{SITE.name}</p>
          <p className="text-soft">
            {role}, {SITE.city}
          </p>
        </div>
        <ul className="flex max-w-md flex-wrap gap-x-6 gap-y-2">
          {PAGES.map(({ to, label }) => (
            <li key={to}>
              <Link to={to} className="font-medium text-soft transition-colors hover:text-accent">
                {label}
              </Link>
            </li>
          ))}
          <li>
            <Link to={`${home}#match`} className="font-medium text-soft transition-colors hover:text-accent">
              Check a job post
            </Link>
          </li>
        </ul>
        <ul className="-ml-3 flex md:-mr-3 md:ml-0">
          {ACCOUNTS.map(({ href, label, Icon }) => (
            <li key={label}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                title={label}
                className="flex h-11 w-11 items-center justify-center text-[1.2rem] text-soft transition-colors hover:text-accent"
              >
                <Icon aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
