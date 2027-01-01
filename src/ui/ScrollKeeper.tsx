import { useEffect, useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const WAIT_FOR_PAGE_MS = 1500;

/** How far down each page of this visit was, so Back can return there. */
const left = new Map<string, number>();

/** Runs in the same moment the page changes. React only warns about it while building. */
const useAtOnce = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * New pages start at the top, links like /about#skills land on the section, and
 * Back returns to the exact spot. The focus moves along, so a screen reader or
 * the Tab key starts in the new page.
 */
export function ScrollKeeper() {
  const { pathname, hash, key } = useLocation();
  const how = useNavigationType();
  const lastPage = useRef("");
  /** Sections typed into the address all share one key, so the section counts too. */
  const place = key + hash;

  // The browser would also try to return, and the two get in each other's way. A
  // reload starts a new visit, so that one is the browser's again.
  useEffect(() => {
    const ours = () => (window.history.scrollRestoration = "manual");
    const theirs = () => (window.history.scrollRestoration = "auto");
    ours();
    window.addEventListener("pagehide", theirs);
    window.addEventListener("pageshow", ours);
    return () => {
      theirs();
      window.removeEventListener("pagehide", theirs);
      window.removeEventListener("pageshow", ours);
    };
  }, []);

  // At once, because the browser moves the page a little while the next one comes in.
  useAtOnce(() => {
    const remember = () => left.set(place, window.scrollY);
    if (!left.has(place)) remember();
    window.addEventListener("scroll", remember, { passive: true });
    return () => window.removeEventListener("scroll", remember);
  }, [place]);

  useEffect(() => {
    const samePage = lastPage.current === pathname;
    const arrived = lastPage.current === "";
    lastPage.current = pathname;
    // Someone typed a section into the address. The router didn't make that entry, so it has no number.
    const typed = hash !== "" && window.history.state?.idx === undefined;
    const spot = how === "POP" && !arrived && !typed ? left.get(place) : undefined;

    if (!samePage && !arrived) document.getElementById("main")?.focus({ preventScroll: true });
    if (spot === undefined && !hash) {
      if (!samePage && !arrived) window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }

    const go = (): boolean => {
      if (spot !== undefined) {
        if (document.documentElement.scrollHeight < spot + window.innerHeight) return false;
        window.scrollTo({ top: spot, behavior: "instant" });
        return true;
      }
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      target?.scrollIntoView({ behavior: samePage ? "auto" : "instant" });
      return target !== null;
    };
    // The page may still be loading, so try for a moment.
    const started = performance.now();
    let frame = 0;
    const attempt = () => {
      if (!go() && performance.now() - started < WAIT_FOR_PAGE_MS) frame = requestAnimationFrame(attempt);
    };
    attempt();
    return () => cancelAnimationFrame(frame);
  }, [pathname, hash, place, how]);

  return null;
}
