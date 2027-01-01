import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { FileText, Menu, X } from "lucide-react";
import { SITE } from "../content/site.ts";
import { Ledge } from "../season/SeasonLayer.tsx";
import { SeasonButton } from "../season/SeasonButton.tsx";
import { useSide } from "./side.ts";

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
  const { home, cv } = useSide();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 md:pt-4">
      <div className="relative mx-auto max-w-page">
        <nav
          aria-label="Main"
          className="relative flex items-center justify-between gap-2 rounded-2xl border border-line bg-surface py-1.5 pl-4 pr-1.5"
        >
          <div className="pointer-events-none absolute inset-x-3 top-0 h-0">
            <Ledge border={0} />
          </div>

          <Link to={home} className="flex items-center gap-2.5 whitespace-nowrap py-2 pr-2 font-semibold">
            <Mark />
            {SITE.name}
          </Link>

          <div className="hidden items-center gap-1 lg:flex">
            {LINKS.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `rounded-lg px-3.5 py-2 text-[1rem] font-medium leading-none transition-colors ${
                    isActive ? "bg-tint text-accent" : "text-soft hover:text-ink"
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
              href={cv.href}
              target="_blank"
              rel="noopener"
              className="hidden h-11 items-center gap-2 rounded-xl bg-accent px-3.5 font-medium text-white transition-colors hover:bg-ink min-[385px]:flex lg:px-4"
            >
              <FileText size={17} className="hidden lg:block" />
              {/* The long name of the research CV has no room next to the menu. */}
              <span className="lg:hidden">{cv.short}</span>
              <span className="hidden lg:inline">{cv.label}</span>
            </a>
            <button
              type="button"
              aria-expanded={open}
              aria-controls="menu"
              aria-label={open ? "Close the menu" : "Open the menu"}
              onClick={() => setOpen((value) => !value)}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-line lg:hidden"
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </nav>

        {open && (
          <div id="menu" className="panel relative mt-2 p-2 shadow-[0_24px_60px_-30px_rgb(0_0_0/0.35)] lg:hidden">
            {LINKS.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `block rounded-xl px-4 py-3 text-[1.1rem] font-medium ${
                    isActive ? "bg-tint text-accent" : "hover:bg-tint"
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
            <a
              href={cv.href}
              target="_blank"
              rel="noopener"
              className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 text-[1.05rem] font-medium text-white"
            >
              <FileText size={18} />
              {cv.label}
            </a>
          </div>
        )}
      </div>
    </header>
  );
}

/** The site's mark: a diamond with a square pupil, like the eye in the research demo. */
export function Mark({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className="shrink-0">
      <path d="M16 0L32 16L16 32L0 16Z" className="fill-accent" />
      <rect x={11.5} y={11.5} width={9} height={9} className="fill-surface" />
    </svg>
  );
}
