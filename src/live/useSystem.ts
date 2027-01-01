import { useCallback, useEffect, useRef, useState } from "react";
import { wantsStill } from "../season/store.ts";
import { useWorld } from "../world/useWorld.ts";
import { layoutFor } from "./plan.ts";
import { ScenePainter, type Report } from "./scene.ts";
import { Simulation } from "./simulation.ts";

/** The live system, and what visitors can do with it. */
export function useSystem() {
  const app = useRef<Simulation | null>(null);
  const [report, setReport] = useState<Report | null>(null);
  const [paused, setPaused] = useState(false);
  const { stage, canvas, world, width, busy, update } = useWorld((canvas, still) => {
    app.current = new Simulation();
    return new ScenePainter(canvas, app.current, still, setReport);
  }, paused);
  /** The visitor's question that is still on its way. It arrives even when nobody looks. */
  const waitingFor = useRef(0);

  useEffect(() => {
    if (report?.outcome?.id !== waitingFor.current) return;
    busy.current = false;
    update();
  }, [report, busy, update]);

  /** Switches something in the system, and shows it at once. */
  const change = useCallback(
    (act: (app: Simulation) => void) => {
      if (!app.current) return;
      act(app.current);
      world.current?.changed();
      setPaused(false);
    },
    [world],
  );

  /**
   * Sends the visitor's question on its way. Returns its number, or null when
   * nothing will move, because then there is nothing to wait for.
   */
  const send = useCallback(
    (topic: number, found: string[]): number | null => {
      if (!app.current || !world.current || wantsStill()) return null;
      world.current.teach(topic, found);
      waitingFor.current = app.current.ask(topic);
      busy.current = true;
      setPaused(false);
      world.current.play();
      return waitingFor.current;
    },
    [world, busy],
  );

  return { stage, canvas, layout: width > 0 ? layoutFor(width) : null, report, paused, setPaused, change, send };
}
