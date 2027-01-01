import type { ReactNode } from "react";
import { EDUCATION, JOBS, type Job } from "../content/about.ts";
import { Bold } from "./Bold.tsx";

/** Jobs, newest first, then the degree. `short` keeps one line for each, for the home page. */
export function Timeline({ short = false }: { short?: boolean }) {
  return (
    <ol>
      {JOBS.map((job) => (
        <JobEntry key={`${job.place}-${job.from}`} job={job} short={short} />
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
    <ol>
      {JOBS.filter((job) => job.research).map((job) => (
        <JobEntry key={job.title} job={job} />
      ))}
      <Entry when={EDUCATION.years} title={EDUCATION.degree} place={EDUCATION.school}>
        <DegreeResult />
        <p className="mt-2">{EDUCATION.finalProject}</p>
        <p className="mt-2">
          <strong>Related courses:</strong> {EDUCATION.courses.join(", ")}.
        </p>
      </Entry>
    </ol>
  );
}

function DegreeResult() {
  return (
    <p>
      <Bold>{`**${EDUCATION.points[0]}**, ${EDUCATION.points[1]}, and a **scholarship in all 8 semesters**.`}</Bold>
    </p>
  );
}

function JobEntry({ job, short = false }: { job: Job; short?: boolean }) {
  return (
    <Entry
      when={`${job.from} to ${job.to}`}
      title={job.title}
      place={`${job.place}, ${job.where}`}
      current={job.to === "now"}
    >
      {short ? (
        <p>
          <Bold>{job.short}</Bold>
        </p>
      ) : (
        <ul className="list-outside list-[square] space-y-1.5 pl-[1.15rem] marker:text-accent">
          {job.points.map((point) => (
            <li key={point}>
              <Bold>{point}</Bold>
            </li>
          ))}
        </ul>
      )}
    </Entry>
  );
}

/** One stop on the line. The date sits above the title on a phone and beside it on a wide screen. */
function Entry({
  when,
  title,
  place,
  current = false,
  children,
}: {
  when: string;
  title: string;
  place: string;
  current?: boolean;
  children: ReactNode;
}) {
  return (
    <li className="group grid grid-cols-[1.9rem_minmax(0,1fr)] md:grid-cols-[11rem_3rem_minmax(0,1fr)]">
      <p className="col-start-2 text-[0.95rem] tabular-nums text-soft md:col-start-1 md:row-start-1 md:pt-[0.2rem] md:text-base">
        {when}
      </p>
      <span aria-hidden className="relative col-start-1 row-span-2 row-start-1 md:col-start-2 md:row-span-1">
        <span className="absolute bottom-[-0.4rem] left-[0.36rem] top-[1.5rem] w-px bg-ink/20 group-last:hidden md:left-[0.86rem]" />
        <span
          className={`absolute left-0 top-[0.38rem] h-3 w-3 rounded-full border-2 border-accent md:left-2 md:top-[0.5rem] ${
            current ? "bg-accent shadow-[0_0_0_4px_rgb(var(--mid)/0.45)]" : "bg-surface"
          }`}
        />
      </span>
      <div className="col-start-2 pb-9 group-last:pb-0 md:col-start-3 md:row-start-1 md:pb-11">
        <h3 className="title-md">{title}</h3>
        <p className="mt-0.5">{place}</p>
        <div className="mt-2 max-w-3xl leading-relaxed text-soft">{children}</div>
      </div>
    </li>
  );
}
