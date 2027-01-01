import { ExternalLink, Star } from "lucide-react";
import { PRODUCTS } from "../content/work.ts";

/** The live products his day-job code runs in. Each row opens the real thing. */
export function Products() {
  return (
    <ul className="border-t border-line">
      {PRODUCTS.map(({ name, what, rating, where, href }) => (
        <li key={name} className="border-b border-line">
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="group grid items-baseline gap-x-8 gap-y-1 py-5 sm:grid-cols-[12rem_1fr_auto]"
          >
            <span className="title-md transition-colors group-hover:text-accent">{name}</span>
            <span className="text-[1.08rem] text-soft">{what}</span>
            <span className="flex items-center gap-2 font-medium">
              <Star size={16} className="shrink-0 fill-accent text-accent" />
              {rating} from {where}
              <ExternalLink size={16} className="shrink-0 text-soft transition-colors group-hover:text-accent" />
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
