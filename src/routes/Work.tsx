import { ExternalLink } from "lucide-react";
import { PAGES } from "../content/pages.ts";
import { PROJECTS, SMALL_PROJECTS } from "../content/work.ts";
import { PageHead } from "../ui/PageHead.tsx";
import { Products } from "../ui/Products.tsx";
import { ProjectCard } from "../ui/ProjectCard.tsx";
import { SITE } from "../content/site.ts";

export default function Work() {
  return (
    <>
      <PageHead page={PAGES.work} />
      <div className="wrap pb-20 pt-36 sm:pb-24 sm:pt-44">
        <h1 className="title-xl max-w-5xl">Work, with the decisions behind it</h1>
        <p className="mt-6 max-w-2xl text-lg">
          Four things I designed and built. Each one has something you can try right here.
        </p>

        <div className="mt-12 space-y-10 lg:space-y-14">
          {PROJECTS.map((project) => (
            <ProjectCard key={project.id} project={project} full />
          ))}
        </div>

        <h2 className="title-lg mt-24">Live products</h2>
        <p className="mb-8 mt-4 max-w-2xl text-lg">
          At {SITE.employer} I've shipped 80+ features across these three.
        </p>
        <Products />

        <h2 className="title-lg mt-24">Smaller things</h2>
        <ul className="mt-8 border-t-4 border-ink">
          {SMALL_PROJECTS.map(({ name, what, stack, link }) => (
            <li
              key={name}
              className="grid gap-x-8 gap-y-1 border-b-4 border-ink py-4 md:grid-cols-[14rem_1fr_16rem_6.5rem] md:items-baseline"
            >
              <h3 className="text-[1.15rem] font-bold">{name}</h3>
              <p className="leading-snug">{what}</p>
              <p className="text-[0.95rem] leading-snug text-ink/75">{stack}</p>
              {link ? (
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link inline-flex items-center gap-1.5 md:justify-self-end"
                >
                  {link.label}
                  <ExternalLink size={16} strokeWidth={2.5} />
                </a>
              ) : (
                <span />
              )}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
