import React from "react";
import { FaGlobe, FaGithub, FaLinkedin, FaTwitter } from "react-icons/fa";
import { SiPeerlist } from "react-icons/si";
import { Link } from "react-router-dom";
import { SITE, SOCIALS } from "../../lib/site";

const social = [
  { href: SOCIALS.website, label: "Website", Icon: FaGlobe },
  { href: SOCIALS.github, label: "GitHub", Icon: FaGithub },
  { href: SOCIALS.linkedin, label: "LinkedIn", Icon: FaLinkedin },
  { href: SOCIALS.twitter, label: "Twitter", Icon: FaTwitter },
  { href: SOCIALS.peerlist, label: "Peerlist", Icon: SiPeerlist },
];

const quickLinks = [
  { name: "Projects", path: "/projects" },
  { name: "Research", path: "/research" },
  { name: "Experience", path: "/experience" },
  { name: "Contact", path: "/contact" },
];

const Footer: React.FC = () => {
  return (
    <footer className="border-t-4 border-black bg-cream font-codefont">
      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 md:grid-cols-3">
        {/* Brand */}
        <div>
          <div className="text-2xl font-black">{SITE.name}</div>
          <p className="mt-2 max-w-xs text-sm text-gray-600">{SITE.shortBio}</p>
          <a
            href={`mailto:${SITE.email}`}
            className="mt-4 inline-block font-semibold underline-offset-2 hover:underline"
          >
            {SITE.email}
          </a>
        </div>

        {/* Quick links */}
        <div className="md:justify-self-center">
          <h3 className="mb-3 text-sm font-black uppercase tracking-wider">Explore</h3>
          <ul className="space-y-2 text-sm font-medium">
            {quickLinks.map((l) => (
              <li key={l.path}>
                <Link to={l.path} className="hover:underline">
                  {l.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Socials */}
        <div className="md:justify-self-end">
          <h3 className="mb-3 text-sm font-black uppercase tracking-wider">Connect</h3>
          <div className="flex gap-2">
            {social.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="flex h-10 w-10 items-center justify-center border-2 border-black bg-white transition-all hover:-translate-y-0.5 hover:bg-black hover:text-white hover:shadow-neo"
              >
                <Icon />
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t-2 border-black/10 px-6 py-4 text-center text-sm text-gray-600">
        © {new Date().getFullYear()} {SITE.name}. Built with React, TypeScript &
        Tailwind.
      </div>
    </footer>
  );
};

export default Footer;
