import { useEffect, useState } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";
import { PAGES } from "../content/pages.ts";
import { PAPERS, bibtex, doiUrl, type Paper } from "../content/papers.ts";
import { FederatedEye } from "../federated/FederatedEye.tsx";
import { PageHead } from "../ui/PageHead.tsx";
import { PaperSheet } from "../visuals/PaperSheet.tsx";

export default function Research() {
  return (
    <>
      <PageHead page={PAGES.research} />
      <div className="wrap pt-36 sm:pt-44">
        <h1 className="title-xl max-w-5xl">Teaching a model without collecting the data</h1>
        <div className="mt-12 grid items-start gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
          <div className="space-y-5 text-[1.12rem] leading-relaxed lg:sticky lg:top-32">
            <p>
              The usual way to train a model is to copy everyone's data into one place. Hospitals
              can't do that with patient scans, and people shouldn't have to do it with their
              messages.
            </p>
            <p>
              <strong>Federated learning turns it around.</strong> The model goes to the data. Each
              place trains it on its own records and sends back only the numbers the model learned.
              Averaged together, those numbers know more than any one place could.
            </p>
            <p>
              Try it in the demo. Unplug a hospital, and the model stops understanding that part of
              the picture. Remove the server, and the hospitals pass what they learned straight to
              each other. It takes longer, and nothing sits in the middle that could fail.
            </p>
          </div>
          <FederatedEye />
        </div>
      </div>

      <section className="wrap pb-20 pt-24 sm:pb-24">
        <h2 className="title-lg">Published papers</h2>
        <div className="mt-10 space-y-14">
          {PAPERS.map((paper) => (
            <PaperDetails key={paper.id} paper={paper} />
          ))}
        </div>
      </section>
    </>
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
    <article className="grid gap-x-12 gap-y-7 border-t-4 border-ink pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
      <PaperSheet paper={paper} className="self-start shadow-block" />
      <div>
        <h3 className="title-md">{paper.title}</h3>
        <p className="mt-2 font-medium">
          {paper.journal}, {paper.year}. {paper.details}.
        </p>
        <p className="mt-5 text-[1.14rem] font-medium leading-snug">{paper.finding}</p>
        <p className="mt-3 leading-relaxed">{paper.method}</p>
        {citations > 0 && (
          <p className="mt-3">
            Cited <strong>{citations} times</strong>, counted by Crossref.
          </p>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={doiUrl(paper)} target="_blank" rel="noopener noreferrer" className="btn-ink">
            Read the paper
            <ExternalLink size={18} strokeWidth={2.5} />
          </a>
          <button type="button" onClick={copy} className="btn-plain" aria-live="polite">
            {copied ? <Check size={18} strokeWidth={3} /> : <Copy size={18} strokeWidth={2.5} />}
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
