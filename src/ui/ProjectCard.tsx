import type { ComponentType } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown, ExternalLink } from "lucide-react";
import type { Project } from "../content/work.ts";
import { Hospitals } from "../systems/Hospitals.tsx";
import { OfflineExam } from "../systems/OfflineExam.tsx";
import { SourcedAnswer } from "../systems/SourcedAnswer.tsx";
import { ExamPhones } from "../visuals/ExamPhones.tsx";
import { EyeCase } from "../visuals/EyeCase.tsx";
import { LawDesk } from "../visuals/LawDesk.tsx";
import { LayerLab } from "../visuals/LayerLab.tsx";

interface Look {
  /** Something to try that shows the hard part. */
  Demo: ComponentType;
  /** A second look, for the work page: the real thing. With a label it opens on a press. */
  More?: ComponentType;
  moreLabel?: string;
  /** The soft colour they stand on. */
  block: string;
}

const LOOKS: Record<Project["id"], Look> = {
  "pak-law-ai": { Demo: SourcedAnswer, More: LawDesk, moreLabel: "See a question and its answer", block: "bg-tint" },
  "text-to-design": { Demo: LayerLab, block: "bg-two" },
  "eye-disease": { Demo: Hospitals, More: EyeCase, block: "bg-two" },
  "exam-room": { Demo: OfflineExam, More: ExamPhones, block: "bg-three" },
};

/**
 * A project: what it is, something to try, the hard part and the numbers. On a
 * phone the demo comes right after the summary. On a wide screen it has its own
 * column and comes along, because the text can be long.
 */
export function ProjectCard({ project, full = false }: { project: Project; full?: boolean }) {
  const { Demo, More, moreLabel, block } = LOOKS[project.id];
  const Title = full ? "h2" : "h3";
  const tall = full && More;
  return (
    <article
      id={project.id}
      className="grid gap-x-14 gap-y-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:grid-rows-[auto_1fr] xl:gap-x-20"
    >
      <div>
        <Title className="title-lg">{project.title}</Title>
        <p className="mt-2.5 text-soft">
          <strong>{project.name}</strong>, {project.made}
        </p>
        <p className="mt-4 text-[1.14rem] leading-relaxed">{project.summary}</p>
        {project.numbers && (
          <dl className="mt-6 flex divide-x divide-line border-y border-line py-4">
            {project.numbers.map(({ value, what }) => (
              <div key={what} className="flex flex-1 flex-col-reverse justify-end px-3.5 first:pl-0 last:pr-0 sm:px-5">
                <dt className="mt-0.5 text-[0.92rem] leading-snug text-soft">{what}</dt>
                <dd className="text-[1.55rem] font-semibold leading-tight tracking-tight sm:text-[1.8rem]">{value}</dd>
              </div>
            ))}
          </dl>
        )}
        {project.flow && (
          <ol className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-2.5 border-y border-line py-4 font-medium leading-tight">
            {project.flow.map((step, index) => (
              <li key={step} className="flex items-center gap-2">
                {index > 0 && <ArrowRight size={16} className="shrink-0 text-soft" />}
                <span className={`rounded-lg px-2.5 py-1.5 ${block}`}>{step}</span>
              </li>
            ))}
          </ol>
        )}
      </div>

      <div
        className={`-mx-2 self-start rounded-3xl p-2.5 sm:mx-0 sm:p-5 lg:col-start-2 lg:row-span-2 lg:row-start-1 ${block} ${
          tall ? "" : "lg:sticky lg:top-28"
        }`}
      >
        <Demo />
        {tall &&
          (moreLabel ? (
            <details className="group/more mt-2.5 sm:mt-3">
              <summary className="btn-plain w-full cursor-pointer list-none justify-between [&::-webkit-details-marker]:hidden">
                {moreLabel}
                <ChevronDown size={18} className="shrink-0 transition-transform group-open/more:rotate-180" />
              </summary>
              <div className="mt-2.5 sm:mt-3">
                <More />
              </div>
            </details>
          ) : (
            <div className="mt-2.5 sm:mt-5">
              <More />
            </div>
          ))}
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
              className={`${full ? "btn-main" : "btn-plain"} grow sm:grow-0`}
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
