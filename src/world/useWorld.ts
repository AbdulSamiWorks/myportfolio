import { useCallback, useEffect, useRef, useState } from "react";
import type { World } from "./world.ts";

export const lessMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Puts a world on a canvas. It runs only while someone can see it, so it doesn't
 * spend their battery, or while `busy` says that something has to be finished.
 */
export function useWorld<W extends World>(create: (canvas: HTMLCanvasElement, still: boolean) => W, paused = false) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef<W | null>(null);
  const firstCreate = useRef(create);
  const busy = useRef(false);
  const inSight = useRef(false);
  const [width, setWidth] = useState(0);

  const update = useCallback(() => {
    if (!paused && (inSight.current || busy.current)) world.current?.play();
    else world.current?.pause();
  }, [paused]);

  useEffect(() => {
    const made = firstCreate.current(canvas.current!, lessMotion());
    world.current = made;
    const size = new ResizeObserver(([entry]) => {
      const width = Math.round(entry.contentRect.width);
      if (width === 0) return;
      setWidth(width);
      made.resize(width);
    });
    size.observe(stage.current!);
    return () => {
      size.disconnect();
      made.destroy();
      world.current = null;
    };
  }, []);

  useEffect(() => {
    update();
    const sight = new IntersectionObserver(([entry]) => {
      inSight.current = entry.isIntersecting;
      update();
    });
    sight.observe(stage.current!);
    return () => sight.disconnect();
  }, [update]);

  return { stage, canvas, world, width, busy, update };
}
