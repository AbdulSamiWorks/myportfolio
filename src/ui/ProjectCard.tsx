import { Link } from "react-router-dom";
import { ArrowRight, ExternalLink } from "lucide-react";
import type { Project } from "../content/work.ts";
import { Ledge } from "../season/SeasonLayer.tsx";
import { ExamPhones } from "../visuals/ExamPhones.tsx";
import { EyeCase } from "../visuals/EyeCase.tsx";
import { LawDesk } from "../visuals/LawDesk.tsx";
import { LayerLab } from "../visuals/LayerLab.tsx";

export const CARD_COLORS: Record<Project["color"], string> = {
  leaf: "#B9F2C6",
  coral: "#FFA48E",
  sky: "#BFDDFF",
  sun: "#FACC15",
};

const VISUALS: Record<Project["id"], () => JSX.Element> = {
  "pak-law-ai": LawDesk,
  "text-to-design": LayerLab,
  "eye-disease": EyeCase,
  "exam-room": ExamPhones,
};

/** A project: what it is, the hard part, the proof, and something to try. */
export function ProjectCard({ project, full = false }: { project: Project; full?: boolean }) {
  const Visual = VISUALS[project.id];
  const Title = full ? "h2" : "h3";
  return (
    <article
      id={project.id}
      className="relative grid gap-6 border-4 border-ink p-4 sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)] lg:gap-9 lg:p-8"
      style={{ background: CARD_COLORS[project.color] }}
    >
      <Ledge />
      <div className="flex flex-col">
        <Title className={full ? "title-lg" : "title-lg !text-[clamp(1.7rem,1.1rem+2.1vw,2.6rem)]"}>
          {project.name}
        </Title>
        <p className="mt-3.5 text-[1.14rem] font-medium leading-snug">{project.summary}</p>

        <dl className="mt-5 space-y-4">
          {project.decisions.map(({ problem, decision }) => (
            <div key={problem}>
              <dt className="font-bold leading-snug">{problem}</dt>
              <dd className="mt-1 leading-relaxed">{decision}</dd>
            </div>
          ))}
        </dl>

        <ul className="mt-5 flex flex-wrap gap-2">
          {project.proof.map((fact) => (
            <li key={fact} className="border-[3px] border-ink bg-white px-2.5 py-1 font-bold leading-tight">
              {fact}
            </li>
          ))}
        </ul>

        {full && (
          <>
            <h3 className="mt-6 font-bold">How it works</h3>
            <ol className="mt-1.5 list-outside list-decimal space-y-1.5 pl-6 marker:font-bold">
              {project.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <p className="mt-5">
              <span className="font-bold">Made with</span> {project.stack.join(", ")}.
            </p>
          </>
        )}

        <div className="mt-auto flex flex-wrap gap-3 pt-6">
          {project.links.map(({ label, href }) => (
            <a key={href} href={href} target="_blank" rel="noopener noreferrer" className="btn-ink">
              {label}
              <ExternalLink size={18} strokeWidth={2.5} />
            </a>
          ))}
          {!full && (
            <Link to={`/projects#${project.id}`} className="btn-plain">
              How it works
              <ArrowRight size={18} strokeWidth={2.75} />
            </Link>
          )}
        </div>
      </div>
      {full ? (
        // The text is long here, so the picture keeps its own height and comes along.
        <div className="self-start lg:sticky lg:top-28">
          <Visual />
        </div>
      ) : (
        <Visual />
      )}
    </article>
  );
}
