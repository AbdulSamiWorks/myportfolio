import { useMemo, useState } from "react";
import { CERTIFICATES, PROGRAMS, TOPICS, type Topic } from "../content/certificates.ts";
import { PAGES } from "../content/pages.ts";
import { CertificateCard, CertificateViewer } from "../ui/CertificateCard.tsx";
import { PageHead } from "../ui/PageHead.tsx";

const COURSES = CERTIFICATES.filter((certificate) => !certificate.program);

export default function Certificates() {
  const [topic, setTopic] = useState<Topic | "all">("all");
  const [open, setOpen] = useState<number | null>(null);

  const courses = useMemo(
    () => COURSES.filter((certificate) => topic === "all" || certificate.topic === topic),
    [topic],
  );
  // The arrows in the large view walk through exactly what is on the page.
  const onPage = useMemo(() => [...PROGRAMS, ...courses], [courses]);

  return (
    <>
      <PageHead page={PAGES.certificates} />
      <div className="wrap pb-20 pt-32 sm:pb-28 sm:pt-40">
        <h1 className="title-xl max-w-4xl">{CERTIFICATES.length} certificates, all checkable</h1>
        <p className="mt-5 max-w-2xl text-lg text-soft">
          These are the certificates as Coursera issued them. Press any one to see it larger and
          open Coursera's own proof.
        </p>

        <h2 className="title-lg mt-16">Full programmes</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {PROGRAMS.map((certificate, index) => (
            <div key={certificate.code} className="flex flex-col">
              <CertificateCard certificate={certificate} onOpen={() => setOpen(index)} eager={index < 2} />
              <p className="mt-3 text-soft">
                <strong>{certificate.program!.kind}.</strong> {certificate.program!.about}
              </p>
            </div>
          ))}
        </div>

        <h2 className="title-lg mt-20">Single courses</h2>
        <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter by topic">
          <button type="button" className="chip" aria-pressed={topic === "all"} onClick={() => setTopic("all")}>
            All {COURSES.length}
          </button>
          {TOPICS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              className="chip"
              aria-pressed={topic === id}
              onClick={() => setTopic(id)}
            >
              {label} {COURSES.filter((certificate) => certificate.topic === id).length}
            </button>
          ))}
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {courses.map((certificate, index) => (
            <li key={certificate.code}>
              <CertificateCard
                certificate={certificate}
                onOpen={() => setOpen(PROGRAMS.length + index)}
              />
            </li>
          ))}
        </ul>
      </div>
      <CertificateViewer
        certificates={onPage}
        index={open}
        onChange={setOpen}
        onClose={() => setOpen(null)}
      />
    </>
  );
}
