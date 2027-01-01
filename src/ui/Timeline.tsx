import type { ReactNode } from "react";
import { EDUCATION, JOBS, type Job } from "../content/about.ts";
import { Bold } from "./Bold.tsx";

/** Jobs, newest first, then the degree. Numbers stand out so it can be skimmed. */
export function Timeline() {
  return (
    <ol className="border-t border-line">
      {JOBS.map((job) => (
        <JobEntry key={`${job.place}-${job.from}`} job={job} />
      ))}
      <Entry when={EDUCATION.years} title={EDUCATION.degree} place={EDUCATION.school}>
        <DegreeResult />
      </Entry>
    </ol>
  );
}

/** What a professor asks about: the research job, then the degree in more detail. */
export function ResearchTimeline() {
  return (
    <ol className="border-t border-line">
      {JOBS.filter((job) => job.research).map((job) => (
        <JobEntry key={job.title} job={job} />
      ))}
      <Entry when={EDUCATION.years} title={EDUCATION.degree} place={EDUCATION.school}>
        <DegreeResult />
        <p className="mt-2 text-soft">{EDUCATION.finalProject}</p>
        <p className="mt-2 text-soft">
          <strong>Related courses:</strong> {EDUCATION.courses.join(", ")}.
        </p>
      </Entry>
    </ol>
  );
}

function DegreeResult() {
  return (
    <p className="text-soft">
      <Bold>{`**${EDUCATION.points[0]}**, ${EDUCATION.points[1]}, and a **scholarship in all 8 semesters**.`}</Bold>
    </p>
  );
}

function JobEntry({ job }: { job: Job }) {
  return (
    <Entry when={`${job.from} to ${job.to}`} title={job.title} place={`${job.place}, ${job.where}`}>
      <ul className="list-outside list-[square] space-y-1.5 pl-5 text-soft marker:text-accent">
        {job.points.map((point) => (
          <li key={point}>
            <Bold>{point}</Bold>
          </li>
        ))}
      </ul>
    </Entry>
  );
}

function Entry({
  when,
  title,
  place,
  children,
}: {
  when: string;
  title: string;
  place: string;
  children: ReactNode;
}) {
  return (
    <li className="grid gap-x-8 gap-y-2 border-b border-line py-7 md:grid-cols-[13rem_1fr]">
      <p className="tabular-nums text-soft">{when}</p>
      <div>
        <h3 className="title-md">{title}</h3>
        <p className="mt-0.5">{place}</p>
        <div className="mt-3 max-w-3xl">{children}</div>
      </div>
    </li>
  );
}
