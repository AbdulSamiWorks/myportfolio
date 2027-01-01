import { Suspense, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { CERTIFICATES, PROGRAMS } from "../content/certificates.ts";
import { PAGES } from "../content/pages.ts";
import { PAPERS, doiUrl } from "../content/papers.ts";
import { SIDES } from "../content/sides.ts";
import { SITE } from "../content/site.ts";
import { PROJECTS } from "../content/work.ts";
import { LiveSystem } from "../live/LiveSystem.tsx";
import { JobMatch } from "../match/JobMatch.tsx";
import { CertificateCard, CertificateViewer } from "../ui/CertificateCard.tsx";
import { Hero } from "../ui/Hero.tsx";
import { PageHead } from "../ui/PageHead.tsx";
import { Products } from "../ui/Products.tsx";
import { ProjectCard } from "../ui/ProjectCard.tsx";
import { chooseResearch } from "../ui/side.ts";
import { Timeline } from "../ui/Timeline.tsx";
import { Tool } from "../ui/Tool.tsx";
import { PaperSheet } from "../visuals/PaperSheet.tsx";

/** Each <Suspense> is a part that wakes up by itself, so a slow phone never freezes on all of them at once. */
export default function Home() {
  return (
    <>
      <PageHead page={PAGES.home} />
      <SoftwareHero />
      <Tools />
      <Suspense>
        <SelectedWork />
      </Suspense>
      <Suspense>
        <DayJob />
        <JobMatch side="software" />
      </Suspense>
      <Suspense>
        <Research />
        <Experience />
        <Certificates />
      </Suspense>
    </>
  );
}

function SoftwareHero() {
  return (
    <Hero
      about={`Software and AI engineer at ${SITE.employer}, ${SITE.city}`}
      title="I build AI systems, end to end."
      lead="The models, the backends, and the screens people use."
      cv={SIDES.software.cv}
      hiring={{ question: "Hiring?", label: "Check me against your job post" }}
      other={{
        question: "Here for the research?",
        label: "See my research side",
        to: SIDES.research.home,
        onClick: chooseResearch,
      }}
      demo={<LiveSystem />}
      demoFirst
    >
      At work I've shipped <strong>80+ features</strong> in three live products. On my own I built an AI
      assistant that <strong>130+ people</strong> have used and an exam platform with{" "}
      <strong>450+ tests</strong>. I'm also first author of <strong>two published papers</strong>.
    </Hero>
  );
}

const TOOLS = [
  "Python",
  "PyTorch",
  "Hugging Face",
  "LangChain",
  "Qdrant",
  "TypeScript",
  "FastAPI",
  "React",
  "PostgreSQL",
  "Node.js",
  "Docker",
  "AWS",
];

/** The stack at a glance: three tidy columns on a phone, two lines or one on a wide screen. */
function Tools() {
  return (
    <div className="border-y border-line">
      <ul
        aria-label="I work with"
        className="wrap grid grid-cols-2 justify-between min-[350px]:grid-cols-[auto_auto_auto] gap-x-4 gap-y-3.5 py-6 font-medium sm:grid-cols-[repeat(6,auto)] sm:gap-x-6"
      >
        {TOOLS.map((tool) => (
          <li key={tool} className="flex items-center gap-2 text-[0.95rem] sm:text-base">
            <Tool name={tool} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function DayJob() {
  return (
    <section id="products" className="wrap pt-16 sm:pt-28">
      <h2 className="title-lg">My day job, live right now</h2>
      <p className="mb-6 mt-3 max-w-2xl text-lg text-soft sm:mb-8">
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
    <section id="work" className="wrap pt-16 sm:pt-28">
      <h2 className="title-lg">Systems I've built</h2>
      <p className="mt-3 max-w-2xl text-lg text-soft">
        Each one has a hard part. Press the buttons to see it, and how I solved it.
      </p>
      <div className="mt-10 space-y-16 sm:mt-12 sm:space-y-28">
        {SHOWN.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </section>
  );
}

function Research() {
  return (
    <section id="research" className="mt-16 bg-tint sm:mt-28">
      <div className="wrap py-14 sm:py-24">
        <h2 className="title-lg">Two papers, one question</h2>
        <p className="mt-3 max-w-2xl text-lg text-soft">
          Can a model learn from people's data without anyone handing it over? I'm first author on
          both.
        </p>
        <div className="mt-8 grid gap-x-14 gap-y-10 sm:mt-10 lg:grid-cols-2">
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
    <section id="experience" className="wrap pt-16 sm:pt-28">
      <h2 className="title-lg mb-7 sm:mb-10">Where I've worked and studied</h2>
      <Timeline short />
      <Link to="/about" className="btn-plain mt-9">
        More about me
        <ArrowRight size={17} />
      </Link>
    </section>
  );
}

function Certificates() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section id="certificates" className="wrap pb-16 pt-16 sm:pb-28 sm:pt-28">
      <h2 className="title-lg">{CERTIFICATES.length} certificates, and you can check every one</h2>
      <p className="mt-3 max-w-2xl text-lg text-soft">
        These four are full programmes of four to eight courses. Press one to see it larger.
      </p>
      <div className="mt-7 grid grid-cols-2 gap-2.5 sm:mt-9 sm:gap-5 lg:grid-cols-4">
        {PROGRAMS.map((certificate, index) => (
          <CertificateCard key={certificate.code} certificate={certificate} onOpen={() => setOpen(index)} />
        ))}
      </div>
      <Link to="/certificationsAndCourses" className="btn-plain mt-6 sm:mt-8">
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
