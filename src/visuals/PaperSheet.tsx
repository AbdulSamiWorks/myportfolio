import type { Paper } from "../content/papers.ts";

/** The front page of a paper: real title, real authors, real reference. */
export function PaperSheet({ paper, className = "" }: { paper: Paper; className?: string }) {
  return (
    <div
      className={`border-4 border-ink bg-white px-5 py-5 text-ink ${className}`}
      style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
    >
      <p className="flex justify-between gap-3 border-b-2 border-ink pb-1.5 text-[0.82rem] italic">
        <span>{paper.journal}</span>
        <span>{paper.year}</span>
      </p>
      <p className="mt-3 text-[1.08rem] font-bold leading-snug">{paper.title}</p>
      <p className="mt-2 text-[0.85rem] leading-snug">
        <span className="marker font-bold">{paper.authors[0]}</span>
        {", "}
        {paper.authors.slice(1).join(", ")}
      </p>
      <div aria-hidden className="mt-3 grid grid-cols-2 gap-3">
        {[0, 1].map((column) => (
          <div key={column} className="space-y-[5px]">
            {[100, 94, 98, 90, 97, 70].map((width, line) => (
              <div
                key={line}
                className="h-[4px] bg-ink/20"
                style={{ width: `${column === 1 && line === 5 ? 45 : width}%` }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
