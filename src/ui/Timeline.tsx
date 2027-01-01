import { EDUCATION, JOBS } from "../content/about.ts";
import { Bold } from "./Bold.tsx";

/** Jobs, newest first, then the degree. Numbers stand out so it can be skimmed. */
export function Timeline() {
  return (
    <ol className="border-t-4 border-ink">
      {JOBS.map((job) => (
        <li
          key={`${job.place}-${job.from}`}
          className="grid gap-x-8 gap-y-2 border-b-4 border-ink py-6 md:grid-cols-[13rem_1fr]"
        >
          <p className="font-bold tabular-nums">
            {job.from} to {job.to}
          </p>
          <div>
            <h3 className="title-md">{job.title}</h3>
            <p className="mt-1 font-medium">
              {job.place}, {job.where}
            </p>
            <ul className="mt-3 max-w-3xl list-outside list-[square] space-y-1.5 pl-5 marker:text-cobalt">
              {job.points.map((point) => (
                <li key={point}>
                  <Bold>{point}</Bold>
                </li>
              ))}
            </ul>
          </div>
        </li>
      ))}
      <li className="grid gap-x-8 gap-y-2 border-b-4 border-ink py-6 md:grid-cols-[13rem_1fr]">
        <p className="font-bold tabular-nums">{EDUCATION.years}</p>
        <div>
          <h3 className="title-md">{EDUCATION.degree}</h3>
          <p className="mt-1 font-medium">{EDUCATION.school}</p>
          <p className="mt-3">
            <Bold>{`**${EDUCATION.points[0]}**, ${EDUCATION.points[1]}, and a **scholarship in all 8 semesters**.`}</Bold>
          </p>
        </div>
      </li>
    </ol>
  );
}
