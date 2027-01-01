import { useCallback, useEffect, useRef, useState } from "react";

const A_WHILE = 7000;

/**
 * The words under a world change all the time. A screen reader should only read
 * them out for a while after someone pressed something, not in an endless loop.
 */
export function useSpoken(): { live: "polite" | "off"; speak: () => void } {
  const [live, setLive] = useState(false);
  const timer = useRef(0);
  const speak = useCallback(() => {
    setLive(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setLive(false), A_WHILE);
  }, []);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return { live: live ? "polite" : "off", speak };
}
