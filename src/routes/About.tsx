import { Link } from "react-router-dom";
import { ArrowRight, ExternalLink, FileText } from "lucide-react";
import { ARTICLES, EVENTS, SKILLS } from "../content/about.ts";
import { PAGES } from "../content/pages.ts";
import { SITE } from "../content/site.ts";
import { Ledge } from "../season/SeasonLayer.tsx";
import { PageHead } from "../ui/PageHead.tsx";
import { Timeline } from "../ui/Timeline.tsx";

export default function About() {
  return (
    <>
      <PageHead page={PAGES.about} />
      <div className="wrap pb-20 pt-36 sm:pb-24 sm:pt-44">
        <div className="grid items-start gap-x-14 gap-y-10 md:grid-cols-[minmax(0,19rem)_minmax(0,1fr)]">
          <div className="relative w-full max-w-[19rem] border-4 border-ink shadow-block-lg">
            <Ledge />
            <img
              src={SITE.portrait}
              alt={SITE.name}
              width={460}
              height={460}
              className="block aspect-[4/4.6] w-full object-cover"
            />
          </div>
          <div>
            <h1 className="title-xl">Hello, I'm {SITE.name}</h1>
            <div className="mt-6 max-w-2xl space-y-4 text-[1.12rem] leading-relaxed">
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
              <Link to="/projects" className="btn-sun">
                See my work
                <ArrowRight size={18} strokeWidth={2.75} />
              </Link>
              <a href={SITE.resume} target="_blank" rel="noopener" className="btn-plain">
                <FileText size={20} strokeWidth={2.5} />
                Open my résumé
              </a>
            </div>
          </div>
        </div>

        <section id="skills" className="pt-24">
          <h2 className="title-lg">What I work with</h2>
          <dl className="mt-8 border-t-4 border-ink">
            {SKILLS.map(({ group, items }) => (
              <div
                key={group}
                className="grid gap-x-8 gap-y-1.5 border-b-4 border-ink py-4 md:grid-cols-[13rem_1fr]"
              >
                <dt className="font-bold">{group}</dt>
                <dd className="text-[1.1rem] leading-relaxed">{items.join(", ")}</dd>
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
              <figure key={name} className="flex flex-col border-4 border-ink bg-white">
                <img
                  src={image}
                  alt={alt}
                  width={width}
                  height={height}
                  loading="lazy"
                  decoding="async"
                  className="block aspect-[16/9] w-full border-b-4 border-ink object-cover"
                />
                <figcaption className="px-4 py-3.5">
                  <span className="block text-[1.15rem] font-bold leading-snug">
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
          <ul className="mt-8 border-t-4 border-ink">
            {ARTICLES.map(({ title, about, href }) => (
              <li key={href} className="border-b-4 border-ink">
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-5 py-5 transition-colors hover:bg-sky sm:px-3"
                >
                  <span>
                    <span className="title-md block">{title}</span>
                    <span className="mt-1.5 block">{about}</span>
                  </span>
                  <ExternalLink size={22} strokeWidth={2.5} className="shrink-0" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
