import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { CERTIFICATES, PROGRAMS } from "../content/certificates.ts";
import { PAGES } from "../content/pages.ts";
import { PAPERS, doiUrl } from "../content/papers.ts";
import { SIDES } from "../content/sides.ts";
import { SITE } from "../content/site.ts";
import { PROJECTS } from "../content/work.ts";
import { BusyShop } from "../traffic/BusyShop.tsx";
import { CertificateCard, CertificateViewer } from "../ui/CertificateCard.tsx";
import { Hero } from "../ui/Hero.tsx";
import { PageHead } from "../ui/PageHead.tsx";
import { Products } from "../ui/Products.tsx";
import { ProjectCard } from "../ui/ProjectCard.tsx";
import { chooseResearch } from "../ui/side.ts";
import { Timeline } from "../ui/Timeline.tsx";
import { PaperSheet } from "../visuals/PaperSheet.tsx";

export default function Home() {
  return (
    <>
      <PageHead page={PAGES.home} />
      <SoftwareHero />
      <Tools />
      <DayJob />
      <SelectedWork />
      <Research />
      <Experience />
      <Certificates />
    </>
  );
}

function SoftwareHero() {
  return (
    <Hero
      about={`Software and AI engineer at ${SITE.employer}, ${SITE.city}`}
      title="I build AI that reads law and draws designs, and software that stays up."
      cv={SIDES.software.cv}
      other={{
        question: "Here for the research?",
        label: "See my research side",
        to: SIDES.research.home,
        onClick: chooseResearch,
      }}
      demo={<BusyShop />}
    >
      At work I've shipped <strong>80+ features</strong> in three live products. On my own I built a
      legal assistant that <strong>130+ people</strong> have used, and an exam app with{" "}
      <strong>450+ tests</strong> behind it.
    </Hero>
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

/** One quiet line, so a recruiter can tick off the stack without scrolling. */
function Tools() {
  return (
    <div className="border-y border-line">
      <ul aria-label="I work with" className="wrap flex flex-wrap gap-x-7 gap-y-2 py-5 text-soft lg:justify-between">
        {TOOLS.map((tool) => (
          <li key={tool}>{tool}</li>
        ))}
      </ul>
    </div>
  );
}

function DayJob() {
  return (
    <section id="products" className="wrap pt-20 sm:pt-28">
      <h2 className="title-lg">My day job, live right now</h2>
      <p className="mb-8 mt-3 max-w-2xl text-lg text-soft">
        At {SITE.employer} my code runs in three products you can open and try.
      </p>
      <Products />
    </section>
  );
}

/** The research project has its own section below, and its own front door. */
const SHOWN = PROJECTS.filter((project) => project.id !== "eye-disease");

function SelectedWork() {
  return (
    <section id="work" className="wrap pt-20 sm:pt-28">
      <h2 className="title-lg">Things I built, and the hard part of each</h2>
      <div className="mt-10 space-y-16 sm:space-y-24">
        {SHOWN.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </section>
  );
}

function Research() {
  return (
    <section id="research" className="mt-20 bg-tint sm:mt-28">
      <div className="wrap py-16 sm:py-24">
        <h2 className="title-lg">Two papers, one question</h2>
        <p className="mt-3 max-w-2xl text-lg text-soft">
          Can a model learn from people's data without anyone handing it over? I'm first author on
          both.
        </p>
        <div className="mt-10 grid gap-x-14 gap-y-12 lg:grid-cols-2">
          {PAPERS.map((paper) => (
            <article key={paper.id}>
              <PaperSheet paper={paper} />
              <p className="mt-6 text-[1.08rem] leading-relaxed">{paper.finding}</p>
              <p className="mt-2">
                <a href={doiUrl(paper)} target="_blank" rel="noopener noreferrer" className="link">
                  Read it in {paper.journal}
                </a>
              </p>
            </article>
          ))}
        </div>
        <Link to="/research" className="btn-main mt-11">
          More on the research
          <ArrowRight size={17} />
        </Link>
      </div>
    </section>
  );
}

function Experience() {
  return (
    <section id="experience" className="wrap pt-20 sm:pt-28">
      <h2 className="title-lg mb-8">Where I've worked and studied</h2>
      <Timeline />
    </section>
  );
}

function Certificates() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section id="certificates" className="wrap pb-20 pt-20 sm:pb-28 sm:pt-28">
      <h2 className="title-lg">{CERTIFICATES.length} certificates, and you can check every one</h2>
      <p className="mt-3 max-w-2xl text-lg text-soft">
        These four are full programmes of four to eight courses. Press one to see it larger.
      </p>
      <div className="mt-9 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {PROGRAMS.map((certificate, index) => (
          <CertificateCard key={certificate.code} certificate={certificate} onOpen={() => setOpen(index)} />
        ))}
      </div>
      <Link to="/certificationsAndCourses" className="btn-plain mt-8">
        See all {CERTIFICATES.length}
        <ArrowRight size={17} />
      </Link>
      <CertificateViewer
        certificates={PROGRAMS}
        index={open}
        onChange={setOpen}
        onClose={() => setOpen(null)}
      />
    </section>
  );
}
