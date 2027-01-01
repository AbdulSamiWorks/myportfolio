import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowDown, FileText, Mail } from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa6";
import type { SideContent } from "../content/sides.ts";
import { SITE, SOCIALS } from "../content/site.ts";
import { useRequest } from "../match/useRequest.ts";
import { Vignette } from "../season/Vignette.tsx";

/** The first screen of each front door: who, what, proof, and something to try. */
export function Hero({
  about,
  title,
  cv,
  hiring,
  other,
  demo,
  children,
}: {
  about: string;
  title: string;
  cv: SideContent["cv"];
  /** Leads to the part that reads a job post. */
  hiring: { question: string; label: string };
  other: { question: string; label: string; to: string; onClick?: () => void };
  demo: ReactNode;
  children: ReactNode;
}) {
  const request = useRequest();
  const { search } = useLocation();
  return (
    <section className="wrap pb-14 pt-24 sm:pb-16 sm:pt-28 lg:pb-24 lg:pt-[7.4rem]">
      <div className="grid items-start gap-x-14 gap-y-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] xl:gap-x-20">
        <div>
          <Vignette className="mb-7" />
          <div className="flex items-center gap-4">
            <img
              src={SITE.portraitSmall}
              alt={SITE.name}
              width={224}
              height={224}
              fetchPriority="high"
              className="h-16 w-16 rounded-2xl object-cover object-[50%_12%]"
            />
            <p className="leading-snug">
              <span className="block text-[1.15rem] font-semibold">{SITE.name}</span>
              <span className="text-soft">{about}</span>
            </p>
          </div>

          <h1 className="title-xl mt-6">{title}</h1>
          <p className="mt-5 max-w-[34rem] text-[1.12rem] leading-relaxed text-soft">{children}</p>

          <div className="mt-7 flex flex-wrap items-center gap-2.5">
            {request && (
              <Link to={{ hash: "match", search }} className="btn-main w-full text-center">
                See my proof for {request.name || "your post"}
                <ArrowDown size={18} className="shrink-0" />
              </Link>
            )}
            <a
              href={cv.href}
              target="_blank"
              rel="noopener"
              className={`w-full sm:w-auto ${request ? "btn-plain" : "btn-main"}`}
            >
              <FileText size={18} />
              {cv.open}
            </a>
            <a href={`mailto:${SITE.email}`} className="btn-plain grow sm:grow-0">
              <Mail size={18} />
              Email me
            </a>
            <a
              href={SOCIALS.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              title="GitHub"
              className="btn-plain w-12 !px-0 text-[1.2rem]"
            >
              <FaGithub />
            </a>
            <a
              href={SOCIALS.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              title="LinkedIn"
              className="btn-plain w-12 !px-0 text-[1.2rem]"
            >
              <FaLinkedin />
            </a>
          </div>
          <ul className="mt-5 space-y-1.5 text-soft">
            {!request && (
              <li>
                {hiring.question}{" "}
                <Link to="#match" className="link whitespace-nowrap text-ink">
                  {hiring.label}
                </Link>
              </li>
            )}
            <li>
              {other.question}{" "}
              <Link to={other.to} onClick={other.onClick} className="link whitespace-nowrap text-ink">
                {other.label}
              </Link>
            </li>
          </ul>
        </div>
        {demo}
      </div>
    </section>
  );
}
