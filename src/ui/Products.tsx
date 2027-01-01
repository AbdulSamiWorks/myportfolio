import { ExternalLink, Star } from "lucide-react";
import { PRODUCTS } from "../content/work.ts";

const BLOCKS = ["bg-tint", "bg-two", "bg-three"];

/** The live products his day-job code runs in. Each block opens the real thing. */
export function Products() {
  return (
    <ul className="grid gap-3 sm:gap-4 md:grid-cols-3">
      {PRODUCTS.map(({ name, what, rating, where, href }, index) => (
        <li key={name}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={`group flex h-full flex-col rounded-2xl p-5 sm:p-6 ${BLOCKS[index % BLOCKS.length]}`}
          >
            <span className="flex items-center justify-between gap-3">
              <span className="title-md transition-colors group-hover:text-accent">{name}</span>
              <ExternalLink size={17} className="shrink-0 text-soft transition-colors group-hover:text-accent" />
            </span>
            <span className="mb-5 mt-1 text-[1.05rem] leading-snug text-soft">{what}</span>
            <span className="mt-auto flex items-center gap-2 font-medium">
              <Star size={16} className="shrink-0 fill-accent text-accent" />
              {rating} from {where}
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
