import { ExternalLink } from "lucide-react";
import { PAGES } from "../content/pages.ts";
import { PROJECTS, SMALL_PROJECTS } from "../content/work.ts";
import { PageHead } from "../ui/PageHead.tsx";
import { Products } from "../ui/Products.tsx";
import { ProjectCard } from "../ui/ProjectCard.tsx";
import { SITE } from "../content/site.ts";
import { useSide } from "../ui/side.ts";

export default function Work() {
  const { first } = useSide();
  const projects = [...PROJECTS].sort((a, b) => Number(b.id === first) - Number(a.id === first));
  return (
    <>
      <PageHead page={PAGES.work} />
      <div className="wrap pb-20 pt-32 sm:pb-28 sm:pt-40">
        <h1 className="title-xl max-w-3xl">Work, with the decisions behind it</h1>
        <p className="mt-5 max-w-2xl text-lg text-soft">
          Four things I designed and built. Each one has something you can try right here.
        </p>

        <div className="mt-14 space-y-16 sm:space-y-24">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} full />
          ))}
        </div>

        <h2 className="title-lg mt-24">Live products</h2>
        <p className="mb-8 mt-3 max-w-2xl text-lg text-soft">
          At {SITE.employer} I've shipped 80+ features across these three.
        </p>
        <Products />

        <h2 className="title-lg mt-24">Smaller things</h2>
        <ul className="mt-8 border-t border-line">
          {SMALL_PROJECTS.map(({ name, what, stack, link }) => (
            <li
              key={name}
              className="grid gap-x-8 gap-y-1 border-b border-line py-4 lg:grid-cols-[14rem_1fr_16rem_6.5rem] lg:items-baseline"
            >
              <h3 className="font-semibold">{name}</h3>
              <p className="leading-snug">{what}</p>
              <p className="text-[0.95rem] leading-snug text-soft">{stack}</p>
              {link ? (
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link inline-flex items-center gap-1.5 justify-self-start lg:justify-self-end"
                >
                  {link.label}
                  <ExternalLink size={15} />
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
