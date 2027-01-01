import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowDown, FileText, Mail } from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa6";
import type { SideContent } from "../content/sides.ts";
import { SITE, SOCIALS } from "../content/site.ts";
import { useRequest } from "../match/useRequest.ts";
import { Vignette } from "../season/Vignette.tsx";

/**
 * The first screen of each front door: who, what, proof, and something to try.
 * On a wide screen the demo stands on the right. On a phone it comes after the
 * words, or right under the title when it is the best thing on the page.
 */
export function Hero({
  about,
  title,
  lead,
  cv,
  hiring,
  other,
  demo,
  demoFirst = false,
  children,
}: {
  about: string;
  title: string;
  /** One short line under the title. */
  lead?: string;
  cv: SideContent["cv"];
  /** Leads to the part that reads a job post. */
  hiring: { question: string; label: string };
  other: { question: string; label: string; to: string; onClick?: () => void };
  demo: ReactNode;
  demoFirst?: boolean;
  children: ReactNode;
}) {
  const request = useRequest();
  const { search } = useLocation();
  const stage = <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">{demo}</div>;
  const columns = demoFirst
    ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.22fr)] lg:gap-x-10 xl:gap-x-14"
    : "lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-x-14 xl:gap-x-20";

  return (
    <section className="wrap pb-14 pt-24 sm:pb-16 sm:pt-28 lg:pb-24 lg:pt-[7.4rem]">
      <div className={`grid items-start lg:grid-rows-[auto_1fr] ${columns}`}>
        <div>
          <Vignette className={demoFirst ? "mb-5 sm:mb-7" : "mb-7"} />
          <div className="flex items-center gap-4">
            <img
              src={SITE.portraitSmall}
              alt={SITE.name}
              width={224}
              height={224}
              // React 18 only knows this one in small letters.
              {...{ fetchpriority: "high" }}
              className="h-16 w-16 rounded-2xl object-cover object-[50%_12%]"
            />
            <p className="leading-snug">
              <span className="block text-[1.15rem] font-semibold">{SITE.name}</span>
              <span className="text-soft">{about}</span>
            </p>
          </div>
          <h1 className="title-xl mt-5 sm:mt-6">{title}</h1>
          {lead && <p className="mt-3 text-[1.12rem] leading-snug text-soft sm:mt-4 sm:text-[1.25rem]">{lead}</p>}
        </div>

        {demoFirst && stage}

        <div className={demoFirst ? "mt-9 lg:mt-6" : "mb-12 mt-5 lg:mb-0"}>
          <p className="max-w-[34rem] text-[1.12rem] leading-relaxed text-soft">{children}</p>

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

        {!demoFirst && stage}
      </div>
    </section>
  );
}
