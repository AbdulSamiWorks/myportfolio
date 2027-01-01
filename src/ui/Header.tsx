import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { FileText, Menu, X } from "lucide-react";
import { SITE } from "../content/site.ts";
import { Ledge } from "../season/SeasonLayer.tsx";
import { SeasonButton } from "../season/SeasonButton.tsx";
import { Trim } from "../season/Trim.tsx";

const LINKS = [
  { to: "/projects", label: "Work" },
  { to: "/research", label: "Research" },
  { to: "/certificationsAndCourses", label: "Certificates" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-4 sm:px-5 md:pt-5">
      <div className="relative isolate mx-auto max-w-page">
        <div className="relative">
          <Trim />
          <nav
            aria-label="Main"
            className="relative flex items-center justify-between gap-2 rounded-full border-4 border-ink bg-cream py-1.5 pl-4 pr-1.5 shadow-block-sm"
          >
            <div className="pointer-events-none absolute -top-1 left-8 right-8 h-0">
              <Ledge border={1} />
            </div>

            <Link to="/" className="flex items-center gap-2.5 py-1 pr-2 text-[1.05rem] font-bold">
              <Mark />
              {SITE.name}
            </Link>

            <div className="hidden items-center lg:flex">
              {LINKS.map(({ to, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `rounded-full px-3.5 py-2 font-bold leading-none transition-colors ${
                      isActive ? "bg-ink text-cream" : "hover:bg-sky"
                    }`
                  }
                >
                  {label}
                </NavLink>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <SeasonButton />
              <a
                href={SITE.resume}
                target="_blank"
                rel="noopener"
                className="hidden h-11 items-center gap-2 rounded-full border-[3px] border-ink bg-sun px-4 font-bold transition-colors hover:bg-white lg:flex"
              >
                <FileText size={18} strokeWidth={2.5} />
                Résumé
              </a>
              <button
                type="button"
                aria-expanded={open}
                aria-controls="menu"
                aria-label={open ? "Close the menu" : "Open the menu"}
                onClick={() => setOpen((value) => !value)}
                className="flex h-11 w-11 items-center justify-center rounded-full border-[3px] border-ink bg-sun lg:hidden"
              >
                {open ? <X size={22} strokeWidth={2.75} /> : <Menu size={22} strokeWidth={2.75} />}
              </button>
            </div>
          </nav>
        </div>

        {open && (
          <div id="menu" className="relative mt-3 border-4 border-ink bg-white shadow-block lg:hidden">
            {LINKS.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `block border-b-[3px] border-ink px-5 py-3.5 font-display text-xl ${
                    isActive ? "bg-ink text-cream" : "hover:bg-sky"
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
            <a
              href={SITE.resume}
              target="_blank"
              rel="noopener"
              className="flex items-center gap-2 bg-sun px-5 py-3.5 font-display text-xl"
            >
              Résumé
              <FileText size={20} strokeWidth={2.5} />
            </a>
          </div>
        )}
      </div>
    </header>
  );
}

/** The site's mark: a black diamond with a yellow pupil. */
export function Mark({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className="shrink-0">
      <path d="M16 0L32 16L16 32L0 16Z" fill="#0A0A0A" />
      <rect x={11} y={11} width={10} height={10} fill="#FACC15" />
    </svg>
  );
}
