import type { Paper } from "../content/papers.ts";

/** The front page of a paper: real title, real authors, real reference. */
export function PaperSheet({ paper, className = "" }: { paper: Paper; className?: string }) {
  return (
    <div
      className={`rounded-lg border border-line bg-white px-6 py-6 text-[#1B1E1C] shadow-[0_18px_40px_-30px_rgb(0_0_0/0.4)] ${className}`}
      style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
    >
      <p className="flex justify-between gap-3 border-b border-[#1B1E1C]/25 pb-2 text-[0.82rem] italic text-[#5E6460]">
        <span>{paper.journal}</span>
        <span>{paper.year}</span>
      </p>
      <p className="mt-4 text-[1.06rem] font-bold leading-snug">{paper.title}</p>
      <p className="mt-2 text-[0.85rem] leading-snug text-[#5E6460]">
        <span className="font-bold text-[#1B1E1C]">{paper.authors[0]}</span>
        {", "}
        {paper.authors.slice(1).join(", ")}
      </p>
      <div aria-hidden className="mt-4 grid grid-cols-2 gap-4">
        {[0, 1].map((column) => (
          <div key={column} className="space-y-[6px]">
            {[100, 94, 98, 90, 97, 70].map((width, line) => (
              <div
                key={line}
                className="h-[3px] rounded-full bg-[#1B1E1C]/10"
                style={{ width: `${column === 1 && line === 5 ? 45 : width}%` }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
