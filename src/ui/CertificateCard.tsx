import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, X } from "lucide-react";
import {
  certificateImage,
  monthAndYear,
  verifyUrl,
  type Certificate,
} from "../content/certificates.ts";

/**
 * One certificate as it was issued. Opens larger when pressed. With `row`, a
 * phone shows a small picture beside the words, so a list stays short.
 */
export function CertificateCard({
  certificate,
  onOpen,
  eager = false,
  row = false,
  detailed = false,
}: {
  certificate: Certificate;
  onOpen: () => void;
  eager?: boolean;
  row?: boolean;
  /** Programmes only: also say what was in it. */
  detailed?: boolean;
}) {
  const { title, issuer, date, program } = certificate;
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`flex h-full w-full overflow-hidden rounded-xl border border-line bg-surface text-left transition-colors hover:border-ink/40 ${
        row ? "sm:flex-col" : "flex-col"
      }`}
    >
      <img
        srcSet={
          program &&
          `${certificateImage(certificate, "small")} 440w, ${certificateImage(certificate, "full")} 812w`
        }
        sizes={program && (row ? "(min-width: 640px) 45vw, 210px" : "(min-width: 1024px) 270px, 45vw")}
        src={certificateImage(certificate, "small")}
        alt={`Certificate: ${title}, ${issuer}`}
        width={812}
        height={628}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className={`block border-line bg-white object-cover object-left-top ${
          row
            ? "w-[7.4rem] shrink-0 border-r sm:aspect-[812/628] sm:w-full sm:border-b sm:border-r-0"
            : "aspect-[812/628] w-full border-b"
        }`}
      />
      <span className={`flex min-w-0 flex-1 flex-col px-3.5 py-3 ${row ? "justify-center sm:justify-start" : ""}`}>
        <span className={`font-medium leading-snug ${program ? "text-[1.02rem] sm:text-[1.05rem]" : "text-[0.97rem]"}`}>
          {title}
        </span>
        <span className={`pt-1 text-[0.9rem] leading-snug text-soft ${detailed ? "" : row ? "sm:mt-auto" : "mt-auto"}`}>
          {issuer}, {monthAndYear(date)}
        </span>
        {detailed && program && (
          <span className="mt-1.5 text-[0.9rem] leading-snug text-soft sm:mt-2.5 sm:text-[1rem] sm:leading-relaxed">
            {program.about}
          </span>
        )}
      </span>
    </button>
  );
}

/** The large view, with arrows, and a link to Coursera's own proof. */
export function CertificateViewer({
  certificates,
  index,
  onChange,
  onClose,
}: {
  certificates: Certificate[];
  index: number | null;
  onChange: (index: number) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const open = index !== null;

  useEffect(() => {
    const element = dialog.current!;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  const certificate = open ? certificates[index] : null;
  const step = (by: number) => {
    if (index === null) return;
    onChange((index + by + certificates.length) % certificates.length);
  };

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(event) => event.target === dialog.current && onClose()}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") step(-1);
        if (event.key === "ArrowRight") step(1);
      }}
      aria-label={certificate?.title}
      className="viewer m-auto w-[min(54rem,calc(100vw-1.5rem))] max-w-none overflow-hidden rounded-2xl border border-line bg-surface p-0 text-ink"
    >
      {certificate && (
        <>
          <img
            key={certificate.code}
            src={certificateImage(certificate, "full")}
            alt={`Certificate: ${certificate.title}, ${certificate.issuer}`}
            width={812}
            height={628}
            className="block max-h-[68vh] w-full border-b border-line bg-white object-contain"
          />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3 p-3 sm:p-4">
            <div className="min-w-[13rem] flex-1">
              <p className="font-semibold leading-snug">{certificate.title}</p>
              <p className="text-[0.95rem] text-soft">
                {certificate.issuer}, {monthAndYear(certificate.date)}
              </p>
            </div>
            <div className="flex w-full flex-wrap gap-2 sm:w-auto">
              <button type="button" className="chip" aria-label="Previous certificate" onClick={() => step(-1)}>
                <ChevronLeft size={18} />
              </button>
              <button type="button" className="chip" aria-label="Next certificate" onClick={() => step(1)}>
                <ChevronRight size={18} />
              </button>
              <a
                href={verifyUrl(certificate)}
                target="_blank"
                rel="noopener noreferrer"
                className="chip order-last w-full justify-center !border-accent !bg-accent text-white sm:order-none sm:w-auto"
              >
                Check it on Coursera
                <ExternalLink size={16} />
              </a>
              <button type="button" className="chip ml-auto sm:ml-0" aria-label="Close" onClick={onClose}>
                <X size={18} />
              </button>
            </div>
          </div>
        </>
      )}
    </dialog>
  );
}
