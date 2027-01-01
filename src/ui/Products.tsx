import { ExternalLink, Star } from "lucide-react";
import { PRODUCTS } from "../content/work.ts";

/** The live products his day-job code runs in. Each row opens the real thing. */
export function Products() {
  return (
    <ul className="border-4 border-ink bg-white">
      {PRODUCTS.map(({ name, what, rating, where, href }, index) => (
        <li key={name} className={index > 0 ? "border-t-4 border-ink" : ""}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="group grid items-center gap-x-5 gap-y-1 px-4 py-4 transition-colors hover:bg-sky sm:grid-cols-[13rem_1fr_auto] sm:px-6 sm:py-5"
          >
            <span className="flex items-center gap-2.5 font-display text-[1.5rem] leading-none sm:text-[1.7rem]">
              {name}
            </span>
            <span className="text-[1.05rem] leading-snug">{what}</span>
            <span className="flex items-center gap-2 font-bold leading-snug">
              <Star size={18} fill="#FACC15" strokeWidth={2.5} className="shrink-0" />
              <span>
                {rating} from {where}
              </span>
              <ExternalLink size={18} strokeWidth={2.5} className="shrink-0" />
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
