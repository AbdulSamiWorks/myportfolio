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
          {project.decisions.map(({ problem, decision }, index) => (
            <div key={problem} className={!full && index > 0 ? "hidden lg:block" : ""}>
              <dt className="font-semibold leading-snug">{problem}</dt>
              <dd className="mt-1.5 leading-relaxed text-soft">{decision}</dd>
            </div>
          ))}
        </dl>

        {full && (
          <>
            <h3 className="mt-8 font-semibold">How it works</h3>
            <ol className="mt-3.5">
              {project.steps.map((step, index) => (
                <li key={step} className="group/step relative flex gap-3.5 pb-4 last:pb-0">
                  <span className="absolute bottom-0 left-[0.87rem] top-7 w-px bg-ink/15 group-last/step:hidden" aria-hidden />
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[0.92rem] font-semibold ${block}`}
                  >
                    {index + 1}
                  </span>
                  <span className="pt-0.5 leading-snug text-soft">{step}</span>
                </li>
              ))}
            </ol>
            {project.limit && (
              <>
                <h3 className="mt-7 font-semibold">Where it stops</h3>
                <p className="mt-1.5 leading-relaxed text-soft">{project.limit}</p>
              </>
            )}
            <p className="mt-7 text-soft">
              <span className="font-semibold text-ink">Made with</span> {project.stack.join(", ")}.
            </p>
          </>
        )}

        <div className="mt-7 flex flex-wrap gap-2.5 empty:hidden">
          {project.links.map(({ label, href }) => (
            <a
              key={href}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-main grow sm:grow-0"
            >
              {label}
              <ExternalLink size={17} />
            </a>
          ))}
          {!full && (
            <Link to={`/projects#${project.id}`} className="btn-plain grow sm:grow-0">
              How it works
              <ArrowRight size={17} />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
