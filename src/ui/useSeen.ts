import { useEffect, useRef, useState } from "react";

/** True once the element has come into view. Stays true after that. */
export function useSeen<T extends HTMLElement>(share = 0.35) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    if (seen) return;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setSeen(true);
      },
      { threshold: share },
    );
    watcher.observe(ref.current!);
    return () => watcher.disconnect();
  }, [seen, share]);

  return [ref, seen] as const;
}
