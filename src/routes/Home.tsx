import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, FileText, Mail } from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa6";
import { CERTIFICATES, PROGRAMS } from "../content/certificates.ts";
import { PAGES } from "../content/pages.ts";
import { PAPERS, doiUrl } from "../content/papers.ts";
import { SITE, SOCIALS } from "../content/site.ts";
import { PROJECTS } from "../content/work.ts";
import { FederatedEye } from "../federated/FederatedEye.tsx";
import { Greeting } from "../season/Greeting.tsx";
import { CertificateCard, CertificateViewer } from "../ui/CertificateCard.tsx";
import { PageHead } from "../ui/PageHead.tsx";
import { PixelEdge } from "../ui/PixelEdge.tsx";
import { Products } from "../ui/Products.tsx";
import { ProjectCard } from "../ui/ProjectCard.tsx";
import { Timeline } from "../ui/Timeline.tsx";
import { PaperSheet } from "../visuals/PaperSheet.tsx";

export default function Home() {
  return (
    <>
      <PageHead page={PAGES.home} />
      <Hero />
      <ToolBand />
      <SelectedWork />
      <Research />
      <Experience />
      <Certificates />
    </>
  );
}

function Hero() {
  return (
    <section className="wrap pb-16 pt-[7.5rem] sm:pt-36 lg:pb-20 lg:pt-[7.9rem]">
      <div className="grid items-start gap-x-12 gap-y-12 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] xl:gap-x-16">
        <div>
          <Greeting className="mb-4 mt-3 sm:mt-0" />
          <div className="flex items-center gap-4">
            <img
              src={SITE.portrait}
              alt={SITE.name}
              width={460}
              height={460}
              fetchPriority="high"
              className="h-[4.25rem] w-[4.25rem] border-4 border-ink object-cover object-[50%_12%]"
            />
            <p className="text-[1.08rem] leading-snug">
              <span className="block text-[1.25rem] font-bold">{SITE.name}</span>
              {SITE.role} at {SITE.employer}, {SITE.city}
            </p>
          </div>

          <h1 className="title-xl mt-5">
            I build AI that{" "}
            <a href="#pak-law-ai" className="marker" style={{ "--marker": "#9BE8AE" } as React.CSSProperties}>
              reads law
            </a>
            ,{" "}
            <a href="#eye-disease" className="marker" style={{ "--marker": "#A9CFFF" } as React.CSSProperties}>
              sees disease
            </a>{" "}
            and{" "}
            <a href="#text-to-design" className="marker" style={{ "--marker": "#FFA48E" } as React.CSSProperties}>
              draws designs
            </a>
            .
          </h1>

          <p className="mt-4 max-w-[35rem] text-[1.1rem] leading-relaxed">
            <strong>130+ people</strong> have used my legal assistant. I'm first author of{" "}
            <strong>two published papers</strong> on training AI without collecting private data. At
            work I've shipped <strong>80+ features</strong> in three live products.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <a href={SITE.resume} target="_blank" rel="noopener" className="btn-sun">
              <FileText size={20} strokeWidth={2.5} />
              Open my résumé
            </a>
            <a href={`mailto:${SITE.email}`} className="btn-ink">
              <Mail size={20} strokeWidth={2.5} />
              Email me
            </a>
            <a
              href={SOCIALS.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              title="GitHub"
              className="btn-plain w-[3.25rem] !px-0 text-[1.35rem]"
            >
              <FaGithub />
            </a>
            <a
              href={SOCIALS.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              title="LinkedIn"
              className="btn-plain w-[3.25rem] !px-0 text-[1.35rem]"
            >
              <FaLinkedin />
            </a>
          </div>
        </div>

        <FederatedEye />
      </div>
    </section>
  );
}

const TOOLS = [
  "Python",
  "PyTorch",
  "LangChain",
  "Qdrant",
  "FastAPI",
  "Hugging Face",
  "TypeScript",
  "React",
  "Node.js",
  "PostgreSQL",
  "Docker",
  "AWS",
];

function ToolBand() {
  return (
    <div className="band overflow-hidden border-y-4 border-ink bg-ink py-3.5 text-cream">
      <p className="sr-only">I work with {TOOLS.join(", ")}.</p>
      <div aria-hidden className="band-track">
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex shrink-0">
            {TOOLS.map((tool) => (
              <li key={tool} className="flex items-center whitespace-nowrap font-display text-[1.2rem]">
                <span className="px-6">{tool}</span>
                <span className="h-3 w-3 rotate-45 bg-sun" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

function SelectedWork() {
  return (
    <section id="work" className="wrap pt-20 sm:pt-24">
      <h2 className="title-lg max-w-4xl">Things I built, and the hard part of each</h2>
      <div className="mt-10 space-y-10 lg:mt-12">
        {PROJECTS.map((project, index) => (
          <div key={project.id} className="stack-card" style={{ zIndex: index + 1 }}>
            <ProjectCard project={project} />
          </div>
        ))}
      </div>

      <div className="pb-20 pt-20 sm:pb-24 sm:pt-24">
        <h2 className="title-lg max-w-4xl">My day job, live right now</h2>
        <p className="mb-8 mt-4 max-w-2xl text-lg">
          At {SITE.employer} my code runs in three products you can open and try.
        </p>
        <Products />
      </div>
    </section>
  );
}

function Research() {
  return (
    <section id="research" className="on-ink bg-ink text-cream">
      <PixelEdge color="#FEFFF0" flip />
      <div className="wrap pb-20 pt-12 sm:pb-24 sm:pt-16">
        <h2 className="title-lg max-w-4xl">Two papers, one question</h2>
        <p className="mt-4 max-w-2xl text-lg">
          Can a model learn from people's data without anyone handing it over? I'm first author on
          both.
        </p>
        <div className="mt-12 grid gap-x-12 gap-y-14 lg:grid-cols-2">
          {PAPERS.map((paper, index) => (
            <article key={paper.id} className="flex flex-col">
              <PaperSheet paper={paper} className={index === 0 ? "-rotate-1" : "rotate-1"} />
              <p className="mt-7 text-[1.14rem] font-medium leading-snug">{paper.finding}</p>
              <p className="mt-3">
                <a href={doiUrl(paper)} target="_blank" rel="noopener noreferrer" className="link">
                  Read it in {paper.journal}
                </a>
              </p>
            </article>
          ))}
        </div>
        <Link to="/research" className="btn-sun mt-12">
          More on the research
          <ArrowRight size={18} strokeWidth={2.75} />
        </Link>
      </div>
      <PixelEdge color="#FEFFF0" />
    </section>
  );
}

function Experience() {
  return (
    <section id="experience" className="wrap pb-20 pt-10 sm:pb-24 sm:pt-14">
      <h2 className="title-lg mb-9">Where I've worked and studied</h2>
      <Timeline />
    </section>
  );
}

function Certificates() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section id="certificates" className="border-t-4 border-ink bg-sun">
      <div className="wrap pb-20 pt-16 sm:pb-24 sm:pt-20">
        <h2 className="title-lg max-w-4xl">
          {CERTIFICATES.length} certificates, and you can check every one
        </h2>
        <p className="mt-4 max-w-2xl text-lg">
          These four are full programmes of four to eight courses. Press one to see it larger.
        </p>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PROGRAMS.map((certificate, index) => (
            <CertificateCard key={certificate.code} certificate={certificate} onOpen={() => setOpen(index)} />
          ))}
        </div>
        <Link to="/certificationsAndCourses" className="btn-ink mt-10">
          See all {CERTIFICATES.length}
          <ArrowRight size={18} strokeWidth={2.75} />
        </Link>
      </div>
      <CertificateViewer
        certificates={PROGRAMS}
        index={open}
        onChange={setOpen}
        onClose={() => setOpen(null)}
      />
    </section>
  );
}
