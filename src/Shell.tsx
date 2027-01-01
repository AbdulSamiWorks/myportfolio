import { Suspense, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { SeasonLayer } from "./season/SeasonLayer.tsx";
import { Closing } from "./ui/Closing.tsx";
import { Footer } from "./ui/Footer.tsx";
import { Header } from "./ui/Header.tsx";
import { ScrollKeeper } from "./ui/ScrollKeeper.tsx";
import { arriveAt } from "./ui/side.ts";

/** These pages are already about getting in touch. */
const WITHOUT_CLOSING = new Set(["/contact", "/linktree"]);

export function Shell() {
  const { pathname } = useLocation();
  useEffect(() => arriveAt(pathname), [pathname]);
  return (
    <>
      <ScrollKeeper />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to the content
      </a>
      <div aria-hidden className="sky" />
      <Header />
      <main id="main" tabIndex={-1} className="min-h-[80vh] outline-none">
        <Suspense fallback={<div className="min-h-screen" />}>
          <Outlet />
        </Suspense>
      </main>
      <Suspense>{!WITHOUT_CLOSING.has(pathname) && <Closing />}</Suspense>
      <Footer />
      <SeasonLayer />
    </>
  );
}
