import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Copy, ExternalLink } from "lucide-react";
import { RESEARCH_TRAINING } from "../content/certificates.ts";
import { PAGES } from "../content/pages.ts";
import { PAPERS, bibtex, doiUrl, type Paper } from "../content/papers.ts";
import { SIDES } from "../content/sides.ts";
import { SITE } from "../content/site.ts";
import { FederatedEye } from "../federated/FederatedEye.tsx";
import { CertificateCard, CertificateViewer } from "../ui/CertificateCard.tsx";
import { Hero } from "../ui/Hero.tsx";
import { PageHead } from "../ui/PageHead.tsx";
import { ResearchTimeline } from "../ui/Timeline.tsx";
import { PaperSheet } from "../visuals/PaperSheet.tsx";

/** The front door for professors and labs, and the link for a research CV. */
export default function Research() {
  return (
    <>
      <PageHead page={PAGES.research} />
      <ResearchHero />
      <Idea />
      <section id="papers" className="wrap pt-20 sm:pt-28">
        <h2 className="title-lg">Published papers</h2>
        <div className="mt-9 space-y-16">
          {PAPERS.map((paper) => (
            <PaperDetails key={paper.id} paper={paper} />
          ))}
        </div>
      </section>
      <section id="studies" className="wrap pt-20 sm:pt-28">
        <h2 className="title-lg mb-8">Studies and research work</h2>
        <ResearchTimeline />
      </section>
      <Training />
    </>
  );
}

function ResearchHero() {
  return (
    <Hero
      about={`AI researcher and software engineer, ${SITE.city}`}
      title="I study how AI can learn from data it never sees."
      cv={SIDES.research.cv}
      other={{
        question: "Hiring for software or AI?",
        label: "See my software side",
        to: SIDES.software.home,
      }}
      demo={<FederatedEye />}
    >
      I'm first author of <strong>two published papers</strong> on federated learning. One finds{" "}
      <strong>eye disease</strong> without moving a patient's scan. The other spots{" "}
      <strong>sarcasm</strong> while the text stays with the people who wrote it.
    </Hero>
  );
}

const IDEA = [
  {
    title: "The problem",
    text: "The usual way to train a model is to copy everyone's data into one place. Hospitals can't do that with patient scans, and people shouldn't have to do it with their messages.",
  },
  {
    title: "The idea",
    text: "Send the model to the data. Each place trains it on its own records and sends back only the numbers it learned. Averaged together, they know more than any one place could.",
  },
  {
    title: "The next question",
    text: "Does it still work with no server in the middle? The places pass what they learned straight to each other. It takes longer, and no single machine can bring it down.",
  },
];

function Idea() {
  return (
    <section id="idea" className="bg-tint">
      <div className="wrap grid gap-x-14 gap-y-9 py-14 sm:py-20 lg:grid-cols-3">
        {IDEA.map(({ title, text }) => (
          <div key={title}>
            <h2 className="title-md">{title}</h2>
            <p className="mt-2.5 leading-relaxed text-soft">{text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Training() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section id="training" className="wrap pb-20 pt-20 sm:pb-28 sm:pt-28">
      <div>
        <h2 className="title-lg">Trained in how to do research</h2>
        <p className="mt-3 max-w-2xl text-lg text-soft">
          {RESEARCH_TRAINING.length} courses on methods, statistics and scientific writing. Press one to
          see it larger and check it on Coursera.
        </p>
        <ul className="mt-9 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {RESEARCH_TRAINING.map((certificate, index) => (
            <li key={certificate.code}>
              <CertificateCard certificate={certificate} onOpen={() => setOpen(index)} />
            </li>
          ))}
        </ul>
        <Link to="/certificationsAndCourses" className="btn-plain mt-8">
          See all my certificates
          <ArrowRight size={17} />
        </Link>
      </div>
      <CertificateViewer
        certificates={RESEARCH_TRAINING}
        index={open}
        onChange={setOpen}
        onClose={() => setOpen(null)}
      />
    </section>
  );
}

function PaperDetails({ paper }: { paper: Paper }) {
  const citations = useCitations(paper);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(bibtex(paper));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.open(doiUrl(paper), "_blank", "noopener");
    }
  };

  return (
    <article className="grid gap-x-14 gap-y-7 border-t border-line pt-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
      <PaperSheet paper={paper} className="self-start" />
      <div>
        <h3 className="title-md">{paper.title}</h3>
        <p className="mt-2 text-soft">
          {paper.journal}, {paper.year}. {paper.details}.
        </p>
        <p className="mt-5 text-[1.12rem] leading-relaxed">{paper.finding}</p>
        <p className="mt-2 leading-relaxed text-soft">{paper.method}</p>
        {citations > 0 && (
          <p className="mt-2 text-soft">
            Cited <strong>{citations} times</strong>, counted by Crossref.
          </p>
        )}
        <div className="mt-6 flex flex-wrap gap-2.5">
          <a href={doiUrl(paper)} target="_blank" rel="noopener noreferrer" className="btn-main">
            Read the paper
            <ExternalLink size={17} />
          </a>
          <button type="button" onClick={copy} className="btn-plain" aria-live="polite">
            {copied ? <Check size={17} /> : <Copy size={17} />}
            {copied ? "Copied" : "Copy the citation"}
          </button>
        </div>
      </div>
    </article>
  );
}

/** Starts from the number in the content file and updates it from Crossref. */
function useCitations({ doi, citations = 0 }: Paper): number {
  const [count, setCount] = useState(citations);
  useEffect(() => {
    const stop = new AbortController();
    fetch(`https://api.crossref.org/works/${doi}`, { signal: stop.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        const latest = data?.message?.["is-referenced-by-count"];
        if (typeof latest === "number") setCount((known) => Math.max(known, latest));
      })
      .catch(() => {
        // Offline or blocked: the number from the content file stays.
      });
    return () => stop.abort();
  }, [doi]);
  return count;
}
