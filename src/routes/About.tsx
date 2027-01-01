import { Link } from "react-router-dom";
import { ArrowRight, ExternalLink, FileText } from "lucide-react";
import { ARTICLES, EVENTS, SKILLS } from "../content/about.ts";
import { PAGES } from "../content/pages.ts";
import { SITE } from "../content/site.ts";
import { Ledge } from "../season/SeasonLayer.tsx";
import { PageHead } from "../ui/PageHead.tsx";
import { useSide } from "../ui/side.ts";
import { Timeline } from "../ui/Timeline.tsx";

export default function About() {
  const { cv } = useSide();
  return (
    <>
      <PageHead page={PAGES.about} />
      <div className="wrap pb-20 pt-32 sm:pb-28 sm:pt-40">
        <div className="grid items-start gap-x-14 gap-y-10 md:grid-cols-[minmax(0,19rem)_minmax(0,1fr)]">
          <div className="relative w-full max-w-[19rem]">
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
          <div>
            <h1 className="title-xl">Hello, I'm {SITE.name}</h1>
            <div className="mt-6 max-w-2xl space-y-4 text-[1.1rem] leading-relaxed text-soft">
              <p>
                I studied computer science at Iqra University in {SITE.city} and finished{" "}
                <strong>third in my class</strong>. I spent the last part of my degree on one
                question: how do you train a model on private data without collecting it? That work
                became <strong>two published papers</strong>.
              </p>
              <p>
                Now I'm a software engineer at {SITE.employer}, shipping features in products that
                shops and creators use every day. Outside work I built a{" "}
                <strong>legal assistant for Pakistani law</strong> and an{" "}
                <strong>exam app for students' phones</strong>, both from the first line of code.
              </p>
              <p>
                I like the part after the demo: making an AI feature fast enough, cheap enough and
                checkable enough to leave running.
              </p>
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/projects" className="btn-main">
                See my work
                <ArrowRight size={17} />
              </Link>
              <a href={cv.href} target="_blank" rel="noopener" className="btn-plain">
                <FileText size={18} />
                {cv.open}
              </a>
            </div>
          </div>
        </div>

        <section id="skills" className="pt-24">
          <h2 className="title-lg">What I work with</h2>
          <dl className="mt-8 border-t border-line">
            {SKILLS.map(({ group, items }) => (
              <div
                key={group}
                className="grid gap-x-8 gap-y-1.5 border-b border-line py-4 md:grid-cols-[13rem_1fr]"
              >
                <dt className="text-soft">{group}</dt>
                <dd className="text-[1.05rem] leading-relaxed">{items.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="experience" className="pt-24">
          <h2 className="title-lg mb-8">Where I've worked and studied</h2>
          <Timeline />
        </section>

        <section id="hackathons" className="pt-24">
          <h2 className="title-lg">Hackathons</h2>
          <div className="mt-8 grid gap-8 md:grid-cols-2">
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

        <section id="writing" className="pt-24">
          <h2 className="title-lg">Writing</h2>
          <ul className="mt-8 border-t border-line">
            {ARTICLES.map(({ title, about, href }) => (
              <li key={href} className="border-b border-line">
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-5 py-5"
                >
                  <span>
                    <span className="title-md block transition-colors group-hover:text-accent">{title}</span>
                    <span className="mt-1 block text-soft">{about}</span>
                  </span>
                  <ExternalLink size={18} className="shrink-0 text-soft group-hover:text-accent" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
