import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

const WAIT_FOR_PAGE_MS = 1500;

/**
 * New pages start at the top, and links like /about#skills land on the section.
 * The focus moves along, so a screen reader or the Tab key starts in the new page.
 */
export function ScrollKeeper() {
  const { pathname, hash } = useLocation();
  const lastPage = useRef("");

  useEffect(() => {
    const samePage = lastPage.current === pathname;
    const arrived = lastPage.current === "";
    lastPage.current = pathname;
    if (!samePage && !arrived) document.getElementById("main")?.focus({ preventScroll: true });
    if (!hash) {
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    const started = performance.now();
    let frame = 0;
    // The section may still be loading, so look for it for a moment.
    const look = () => {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (target) target.scrollIntoView({ behavior: samePage ? "auto" : "instant" });
      else if (performance.now() - started < WAIT_FOR_PAGE_MS) frame = requestAnimationFrame(look);
    };
    look();
    return () => cancelAnimationFrame(frame);
  }, [pathname, hash]);

  return null;
}
