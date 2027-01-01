import { Link } from "react-router-dom";
import { ArrowRight, ExternalLink, FileText } from "lucide-react";
import { ARTICLES, EVENTS, SKILLS } from "../content/about.ts";
import { PAGES } from "../content/pages.ts";
import { SITE } from "../content/site.ts";
import { Ledge } from "../season/SeasonLayer.tsx";
import { PageHead } from "../ui/PageHead.tsx";
import { useSide } from "../ui/side.ts";
import { Timeline } from "../ui/Timeline.tsx";
import { Tool } from "../ui/Tool.tsx";
import { HowIWork } from "../visuals/HowIWork.tsx";

export default function About() {
  return (
    <>
      <PageHead page={PAGES.about} />
      <div className="wrap pb-16 pt-28 sm:pb-28 sm:pt-40">
        <Introduction />

        <section id="how-i-work" className="pt-14 sm:pt-24">
          <h2 className="title-lg mb-6 sm:mb-8">How I work</h2>
          <HowIWork />
        </section>

        <section id="experience" className="pt-16 sm:pt-28">
          <h2 className="title-lg mb-7 sm:mb-10">Where I've worked and studied</h2>
          <Timeline />
        </section>

        <section id="skills" className="pt-16 sm:pt-28">
          <h2 className="title-lg mb-6 sm:mb-8">What I work with</h2>
          <div className="grid gap-3 sm:gap-4 md:grid-cols-2">
            {SKILLS.map(({ group, items }) => (
              <div key={group} className="panel p-5 sm:p-6">
                <h3 className="font-semibold">{group}</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {items.map((item) => (
                    <li
                      key={item}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-tint px-2.5 py-2 text-[0.95rem] font-medium leading-none"
                    >
                      <Tool name={item} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section id="hackathons" className="pt-16 sm:pt-28">
          <h2 className="title-lg mb-6 sm:mb-8">Hackathons</h2>
          <div className="grid gap-3 sm:gap-4 md:grid-cols-2">
            {EVENTS.map(({ name, year, note, image, width, height, alt }) => (
              <figure key={name} className="panel flex flex-col overflow-hidden">
                <img
                  src={image}
                  alt={alt}
                  width={width}
                  height={height}
                  loading="lazy"
                  decoding="async"
                  className="block aspect-[16/9] w-full border-b border-line object-cover"
                />
                <figcaption className="px-5 py-4 text-soft">
                  <span className="block font-semibold leading-snug text-ink">
                    {name}, {year}
                  </span>
                  {note}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section id="writing" className="pt-16 sm:pt-28">
          <h2 className="title-lg mb-6 sm:mb-8">Writing</h2>
          <ul className="grid gap-3 sm:gap-4 md:grid-cols-2">
            {ARTICLES.map(({ title, about, href }, index) => (
              <li key={href}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`group flex h-full flex-col rounded-2xl p-5 sm:p-6 ${index % 2 ? "bg-three" : "bg-two"}`}
                >
                  <span className="title-md transition-colors group-hover:text-accent">{title}</span>
                  <span className="mb-4 mt-1.5 text-soft">{about}</span>
                  <span className="mt-auto inline-flex items-center gap-1.5 font-medium">
                    Read it on Medium
                    <ExternalLink size={16} />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

/** On a phone his photo sits beside his name, so both are there without scrolling. */
function Introduction() {
  const { cv } = useSide();
  return (
    <div className="grid grid-cols-[8.4rem_minmax(0,1fr)] items-center gap-x-5 gap-y-6 md:grid-cols-[19rem_minmax(0,1fr)] md:items-start md:gap-x-14 md:gap-y-5">
      <div className="relative md:row-span-2">
        <div className="pointer-events-none absolute inset-x-3 top-0 h-0">
          <Ledge border={0} />
        </div>
        <img
          src={SITE.portrait}
          alt={SITE.name}
          width={460}
          height={460}
          className="block aspect-[4/4.6] w-full rounded-2xl object-cover"
        />
      </div>
      <div className="md:pt-2">
        <h1 className="title-xl max-sm:!text-[8.5vw]">Hello, I'm {SITE.name}</h1>
        <p className="mt-2.5 leading-snug text-soft md:mt-3 md:text-lg">
          Software engineer at {SITE.employer}, {SITE.city}
        </p>
      </div>
      <div className="col-span-2 md:col-span-1">
        <div className="max-w-2xl space-y-4 text-[1.08rem] leading-relaxed text-soft md:text-[1.1rem]">
          <p>
            I ship features in products that shops and creators use every day. I like the part after
            the demo: making an AI feature <strong>fast enough, cheap enough and checkable enough</strong> to
            leave running.
          </p>
          <p>
            Before that I studied computer science at Iqra University and finished{" "}
            <strong>third in my class</strong>. One question stayed with me: how do you train a model on
            private data without collecting it? It became <strong>two published papers</strong>.
          </p>
        </div>
        <div className="mt-7 flex flex-wrap gap-2.5">
          <Link to="/projects" className="btn-main grow sm:grow-0">
            See my work
            <ArrowRight size={17} />
          </Link>
          <a href={cv.href} target="_blank" rel="noopener" className="btn-plain grow sm:grow-0">
            <FileText size={18} />
            {cv.label}
          </a>
        </div>
      </div>
    </div>
  );
}
