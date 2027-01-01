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
            className={`group grid h-full grid-cols-[1fr_auto] gap-x-4 rounded-2xl px-5 py-4 md:flex md:flex-col md:p-6 ${BLOCKS[index % BLOCKS.length]}`}
          >
            <span className="flex items-center justify-between gap-3">
              <span className="title-md transition-colors group-hover:text-accent">{name}</span>
              <ExternalLink size={17} className="hidden shrink-0 text-soft transition-colors group-hover:text-accent md:block" />
            </span>
            {/* On a phone the rating stands next to the name, so all three fit on one screen. */}
            <span className="col-start-2 row-start-1 flex items-center gap-1.5 font-medium md:order-last md:mt-auto md:gap-2">
              <Star size={16} className="shrink-0 fill-accent text-accent" />
              {rating}
              <span className="sr-only md:not-sr-only"> from {where}</span>
              <ExternalLink size={16} className="ml-1.5 shrink-0 text-soft md:hidden" />
            </span>
            <span className="col-span-2 mt-0.5 text-[1.05rem] leading-snug text-soft md:mb-5 md:mt-1">{what}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
