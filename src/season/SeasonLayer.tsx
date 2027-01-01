import { useEffect, useRef, type ReactNode } from "react";
import { SeasonEngine } from "./engine.ts";
import { shownScene, startSeason, useSeason } from "./store.ts";

let engine: SeasonEngine | null = null;
const waiting = new Set<(engine: SeasonEngine) => void>();

function whenReady(run: (engine: SeasonEngine) => void): () => void {
  if (engine) run(engine);
  else waiting.add(run);
  return () => waiting.delete(run);
}

/** What everything falls on: one canvas behind the words and one in front of the page. */
export function SeasonLayer() {
  const front = useRef<HTMLCanvasElement>(null);
  const back = useRef<HTMLCanvasElement>(null);
  const season = useSeason();
  const scene = shownScene(season);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const created = new SeasonEngine(front.current!, back.current!, still);
    engine = created;
    for (const run of waiting) run(created);
    waiting.clear();
    void startSeason();
    return () => {
      created.destroy();
      if (engine === created) engine = null;
    };
  }, []);

  useEffect(() => engine?.show(scene), [scene]);

  return (
    <>
      <canvas ref={back} aria-hidden className="pointer-events-none fixed left-0 top-0 -z-10" />
      <canvas ref={front} aria-hidden className="pointer-events-none fixed left-0 top-0 z-40" />
    </>
  );
}

/**
 * Put this inside a card and things will settle on the card's top edge.
 * The card needs `position: relative`.
 */
export function Ledge({ border = 1 }: { border?: number }): ReactNode {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current!;
    const card = element.parentElement!;
    let remove: (() => void) | undefined;
    const cancel = whenReady((ready) => {
      remove = ready.addLedge(card, element);
    });
    return () => {
      cancel();
      remove?.();
    };
  }, []);

  return (
    <canvas
      ref={canvas}
      aria-hidden
      className="pointer-events-none absolute z-10 max-w-none"
      // No size until the engine knows one, or the empty canvas counts as content that jumps.
      style={{ left: -border, bottom: `calc(100% + ${border}px)`, width: 0, height: 0 }}
    />
  );
}
