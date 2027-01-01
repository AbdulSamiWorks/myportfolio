import { Link } from "react-router-dom";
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
  const parts = [
    ...projects.map(({ id, short }) => ({ id: id as string, label: short })),
    { id: "products", label: "Live products" },
    { id: "smaller", label: "Smaller things" },
  ];
  return (
    <>
      <PageHead page={PAGES.work} />
      <div className="wrap pb-16 pt-28 sm:pb-28 sm:pt-40">
        <h1 className="title-xl max-w-3xl">Systems I've designed and built</h1>
        <p className="mt-4 max-w-2xl text-lg text-soft sm:mt-5">
          Four of them, with the decisions behind each one, the numbers, and something to try.
        </p>

        {/* On a phone this is one row to swipe, so nobody has to scroll past everything. */}
        <nav aria-label="On this page" className="swipe-row mt-6">
          {parts.map(({ id, label }) => (
            <Link key={id} to={`#${id}`} className="chip shrink-0">
              {label}
            </Link>
          ))}
        </nav>

        <div className="mt-12 space-y-16 sm:mt-16 sm:space-y-28">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} full />
          ))}
        </div>

        <section id="products" className="pt-16 sm:pt-28">
          <h2 className="title-lg">Live products</h2>
          <p className="mb-6 mt-3 max-w-2xl text-lg text-soft sm:mb-8">
            At {SITE.employer} I've shipped 80+ features across these three.
          </p>
          <Products />
        </section>

        <section id="smaller" className="pt-16 sm:pt-28">
          <h2 className="title-lg mb-6 sm:mb-8">Smaller things</h2>
          <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            {SMALL_PROJECTS.map(({ name, what, stack, link }) => (
              <li key={name} className="panel p-5">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-semibold">{name}</h3>
                  {link && (
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link inline-flex shrink-0 items-center gap-1.5"
                    >
                      {link.label}
                      <ExternalLink size={15} />
                    </a>
                  )}
                </div>
                <p className="mt-1 leading-snug">{what}</p>
                <p className="mt-2 text-[0.95rem] leading-snug text-soft">{stack}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
