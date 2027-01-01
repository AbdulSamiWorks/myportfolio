import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, X } from "lucide-react";
import {
  certificateImage,
  monthAndYear,
  verifyUrl,
  type Certificate,
} from "../content/certificates.ts";

/** One certificate as it was issued. Opens larger when pressed. */
export function CertificateCard({
  certificate,
  onOpen,
  eager = false,
}: {
  certificate: Certificate;
  onOpen: () => void;
  eager?: boolean;
}) {
  const { title, issuer, date, program } = certificate;
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group flex h-full w-full flex-col border-4 border-ink bg-white text-left transition-[transform,box-shadow] duration-200 hover:-translate-x-[3px] hover:-translate-y-[3px] hover:shadow-block"
    >
      <img
        src={certificateImage(certificate, program ? "full" : "small")}
        alt={`Certificate: ${title}, ${issuer}`}
        width={812}
        height={628}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className="block aspect-[812/628] w-full border-b-4 border-ink object-cover"
      />
      <span className="flex flex-1 flex-col px-3 py-2.5">
        <span className={`font-bold leading-snug ${program ? "text-[1.1rem]" : "text-[0.97rem]"}`}>{title}</span>
        <span className="mt-auto pt-1 text-[0.9rem] leading-snug text-ink/75">
          {issuer}, {monthAndYear(date)}
        </span>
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
      className="viewer m-auto w-[min(54rem,calc(100vw-1.5rem))] max-w-none border-4 border-ink bg-white p-0 text-ink"
    >
      {certificate && (
        <>
          <img
            key={certificate.code}
            src={certificateImage(certificate, "full")}
            alt={`Certificate: ${certificate.title}, ${certificate.issuer}`}
            width={812}
            height={628}
            className="block max-h-[68vh] w-full border-b-4 border-ink bg-white object-contain"
          />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3 p-3 sm:p-4">
            <div className="min-w-[13rem] flex-1">
              <p className="font-bold leading-snug">{certificate.title}</p>
              <p className="text-[0.95rem]">
                {certificate.issuer}, {monthAndYear(certificate.date)}
              </p>
            </div>
            <div className="flex w-full flex-wrap gap-2 sm:w-auto">
              <button type="button" className="chip" aria-label="Previous certificate" onClick={() => step(-1)}>
                <ChevronLeft size={20} strokeWidth={3} />
              </button>
              <button type="button" className="chip" aria-label="Next certificate" onClick={() => step(1)}>
                <ChevronRight size={20} strokeWidth={3} />
              </button>
              <a
                href={verifyUrl(certificate)}
                target="_blank"
                rel="noopener noreferrer"
                className="chip order-last w-full justify-center bg-sun sm:order-none sm:w-auto"
              >
                Check it on Coursera
                <ExternalLink size={17} strokeWidth={2.5} />
              </a>
              <button type="button" className="chip ml-auto sm:ml-0" aria-label="Close" onClick={onClose}>
                <X size={20} strokeWidth={3} />
              </button>
            </div>
          </div>
        </>
      )}
    </dialog>
  );
}
