import { Link } from "react-router-dom";
import { ArrowRight, ExternalLink } from "lucide-react";
import type { Project } from "../content/work.ts";
import { ExamPhones } from "../visuals/ExamPhones.tsx";
import { EyeCase } from "../visuals/EyeCase.tsx";
import { LawDesk } from "../visuals/LawDesk.tsx";
import { LayerLab } from "../visuals/LayerLab.tsx";

/** Something to try, and the soft colour it stands on. */
const VISUALS: Record<Project["id"], [visual: () => JSX.Element, block: string]> = {
  "pak-law-ai": [LawDesk, "bg-tint"],
  "text-to-design": [LayerLab, "bg-two"],
  "eye-disease": [EyeCase, "bg-two"],
  "exam-room": [ExamPhones, "bg-three"],
};

/**
 * A project: what it is, something to try, the hard part and the proof. On a
 * phone the picture comes right after the summary. On a wide screen it keeps its
 * own column and comes along, because the text can be long.
 */
export function ProjectCard({ project, full = false }: { project: Project; full?: boolean }) {
  const [Visual, block] = VISUALS[project.id];
  const Title = full ? "h2" : "h3";
  return (
    <article
      id={project.id}
      className="grid gap-x-14 gap-y-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:grid-rows-[auto_1fr] xl:gap-x-20"
    >
      <div>
        <Title className="title-lg">{project.name}</Title>
        <p className="mt-3 text-[1.14rem] leading-relaxed">{project.summary}</p>
        <ul className="mt-5 flex flex-wrap gap-x-2 gap-y-2">
          {project.proof.map((fact) => (
            <li key={fact} className={`rounded-lg px-2.5 py-1 text-[0.95rem] font-medium leading-snug ${block}`}>
              {fact}
            </li>
          ))}
        </ul>
      </div>

      <div className={`self-start rounded-3xl p-2.5 sm:p-6 lg:sticky lg:top-28 lg:col-start-2 lg:row-span-2 lg:row-start-1 ${block}`}>
        <Visual />
      </div>

      <div>
        <dl className="space-y-5">
          {project.decisions.map(({ problem, decision }) => (
            <div key={problem}>
              <dt className="font-semibold leading-snug">{problem}</dt>
              <dd className="mt-1.5 leading-relaxed text-soft">{decision}</dd>
            </div>
          ))}
        </dl>

        {full && (
          <>
            <h3 className="mt-8 font-semibold">How it works</h3>
            <ol className="mt-2 list-outside list-decimal space-y-2 pl-5 text-soft marker:text-soft">
              {project.steps.map((step) => (
                <li key={step} className="pl-1">
                  {step}
                </li>
              ))}
            </ol>
            <p className="mt-6 text-soft">
              <span className="font-semibold text-ink">Made with</span> {project.stack.join(", ")}.
            </p>
          </>
        )}

        <div className="mt-7 flex flex-wrap gap-2.5 empty:hidden">
          {project.links.map(({ label, href }) => (
            <a key={href} href={href} target="_blank" rel="noopener noreferrer" className="btn-main">
              {label}
              <ExternalLink size={17} />
            </a>
          ))}
          {!full && (
            <Link to={`/projects#${project.id}`} className="btn-plain">
              How it works
              <ArrowRight size={17} />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
