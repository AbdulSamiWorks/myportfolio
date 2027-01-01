import { useMemo, useState } from "react";
import { COURSES, PROGRAMS, TOPICS, type Topic } from "../content/certificates.ts";
import { PAGES } from "../content/pages.ts";
import { CertificateCard, CertificateViewer } from "../ui/CertificateCard.tsx";
import { PageHead } from "../ui/PageHead.tsx";

/** How many single courses are on the page before someone asks for the rest. */
const SHOWN_FIRST = 8;

export default function Certificates() {
  const [topic, setTopic] = useState<Topic | "all">("all");
  const [everything, setEverything] = useState(false);
  const [open, setOpen] = useState<number | null>(null);

  const courses = useMemo(
    () => COURSES.filter((certificate) => topic === "all" || certificate.topic === topic),
    [topic],
  );
  // The arrows in the large view walk through the whole topic, shown or not.
  const inViewer = useMemo(() => [...PROGRAMS, ...courses], [courses]);
  const shown = everything ? courses : courses.slice(0, SHOWN_FIRST);

  const choose = (next: Topic | "all") => {
    setTopic(next);
    setEverything(false);
  };

  return (
    <>
      <PageHead page={PAGES.certificates} />
      <div className="wrap pb-16 pt-28 sm:pb-28 sm:pt-40">
        <h1 className="title-xl max-w-4xl">{PROGRAMS.length + COURSES.length} certificates, all checkable</h1>
        <p className="mt-4 max-w-2xl text-lg text-soft sm:mt-5">
          {PROGRAMS.length} full programmes and {COURSES.length} single courses, as Coursera issued them. Press any
          one to see it larger and open Coursera's own proof.
        </p>

        <h2 className="title-lg mt-11 sm:mt-16">{PROGRAMS.length} full programmes</h2>
        <ul className="mt-5 grid gap-2.5 sm:mt-8 sm:grid-cols-2 sm:gap-6">
          {PROGRAMS.map((certificate, index) => (
            <li key={certificate.code}>
              <CertificateCard
                certificate={certificate}
                onOpen={() => setOpen(index)}
                eager={index < 2}
                row
                detailed
              />
            </li>
          ))}
        </ul>

        <h2 className="title-lg mt-14 sm:mt-20">{COURSES.length} single courses</h2>
        <div className="swipe-row mt-5 sm:mt-6" role="group" aria-label="Filter by topic">
          <button type="button" className="chip shrink-0" aria-pressed={topic === "all"} onClick={() => choose("all")}>
            All
          </button>
          {TOPICS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              className="chip shrink-0"
              aria-pressed={topic === id}
              onClick={() => choose(id)}
            >
              {label} {COURSES.filter((certificate) => certificate.topic === id).length}
            </button>
          ))}
        </div>
        <ul className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-8 sm:gap-5 md:grid-cols-4">
          {shown.map((certificate, index) => (
            <li key={certificate.code}>
              <CertificateCard certificate={certificate} onOpen={() => setOpen(PROGRAMS.length + index)} />
            </li>
          ))}
        </ul>
        {shown.length < courses.length && (
          <button type="button" className="btn-plain mt-6 w-full sm:mt-8 sm:w-auto" onClick={() => setEverything(true)}>
            Show all {courses.length} courses
          </button>
        )}
      </div>
      <CertificateViewer
        certificates={inViewer}
        index={open}
        onChange={setOpen}
        onClose={() => setOpen(null)}
      />
    </>
  );
}
