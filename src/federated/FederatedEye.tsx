import { useEffect, useRef, useState, type CSSProperties } from "react";
import { RotateCcw, Server, ServerOff } from "lucide-react";
import { Ledge } from "../season/SeasonLayer.tsx";
import { useSeason, wantsStill } from "../season/store.ts";
import { Meter } from "../ui/Meter.tsx";
import { WEIGHT_COUNT } from "./network.ts";
import { EyePainter, HOSPITALS, layoutFor, SHAPE, type Progress } from "./painter.ts";
import { Simulation, type Topology } from "./simulation.ts";

const START: Progress = { round: 0, together: 0, alone: 0, done: false };

/** How tall the picture will be on a narrow and a wide card, before it has measured its own. */
const PLACE = {
  "--narrow": `${SHAPE.narrow * 100}cqw`,
  "--wide": `${SHAPE.wide * 100}cqw`,
} as CSSProperties;

/** Five pretend hospitals train one small network, live, without sharing records. */
export function FederatedEye() {
  const holder = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const simulation = useRef<Simulation | null>(null);
  const painter = useRef<EyePainter | null>(null);
  const [width, setWidth] = useState(0);
  const [progress, setProgress] = useState(START);
  const [plugged, setPlugged] = useState<boolean[]>(HOSPITALS.map(() => true));
  const [topology, setTopology] = useState<Topology>("server");
  const { on } = useSeason();

  useEffect(() => {
    const model = new Simulation();
    const eye = new EyePainter(canvas.current!, model, wantsStill(), setProgress);
    simulation.current = model;
    painter.current = eye;

    const size = new ResizeObserver(([entry]) => {
      const next = Math.round(entry.contentRect.width);
      if (next === 0) return;
      setWidth(next);
      eye.resize(next);
    });
    size.observe(holder.current!);

    // Nobody is watching: don't spend their battery.
    const sight = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) eye.play();
      else eye.pause();
    });
    sight.observe(holder.current!);

    return () => {
      size.disconnect();
      sight.disconnect();
      eye.destroy();
    };
  }, []);

  useEffect(() => painter.current?.keepStill(wantsStill()), [on]);

  const toggle = (hospital: number) => {
    const next = plugged.map((on, index) => (index === hospital ? !on : on));
    if (!next.some(Boolean)) return;
    setPlugged(next);
    simulation.current!.plugged[hospital] = next[hospital];
    painter.current!.changed();
    painter.current!.play();
  };

  const restart = (next: Topology) => {
    setTopology(next);
    simulation.current!.topology = next;
    painter.current!.restart();
    painter.current!.play();
  };

  const layout = width > 0 ? layoutFor(width) : null;
  const out = HOSPITALS.filter((_, index) => !plugged[index]);

  return (
    <section
      aria-label="Live demo: five pretend hospitals train one model together"
      className="panel relative shadow-[0_40px_90px_-60px_rgb(0_0_0/0.45)]"
    >
      <div className="pointer-events-none absolute inset-x-3 top-0 h-0">
        <Ledge border={0} />
      </div>
      <div className="px-5 pb-1 pt-5 sm:px-6">
        <h2 className="title-md">
          Training live in your browser
        </h2>
        <p className="mt-1.5 text-[0.97rem] leading-snug text-soft">
          Each pretend hospital holds one slice of an eye. They share what they learned, never the
          records.
        </p>
      </div>

      <div ref={holder} className="stage relative mx-3 my-4 sm:mx-6" style={PLACE}>
        <canvas
          ref={canvas}
          className="block w-full"
          style={{ height: layout?.height }}
          role="img"
          aria-label={`Five hospitals around a picture of an eye that the model is learning to draw. It is ${percent(progress.together)} right so far.`}
        />
        {layout?.nodes.map((node, hospital) => (
          <button
            key={HOSPITALS[hospital]}
            type="button"
            aria-pressed={!plugged[hospital]}
            aria-label={`${plugged[hospital] ? "Unplug" : "Plug in"} ${HOSPITALS[hospital]}`}
            title={`${plugged[hospital] ? "Unplug" : "Plug in"} ${HOSPITALS[hospital]}`}
            onClick={() => toggle(hospital)}
            className="absolute cursor-pointer"
            style={{ left: node.x, top: node.y, width: node.width, height: node.height }}
          />
        ))}
      </div>

      <div className="border-t border-line px-5 pb-5 pt-4 sm:px-6">
        <Meter label="All five together" share={progress.together} value={percent(progress.together)} />
        <Meter label="Best hospital alone" share={progress.alone} value={percent(progress.alone)} quiet />
        <p className="mt-3 text-[0.97rem] leading-snug" aria-live="polite">
          {out.length > 0
            ? `${list(out)} ${out.length === 1 ? "is" : "are"} unplugged. The rest carry on.`
            : progress.done
              ? `Done in ${progress.round} rounds. Now it can see you.`
              : "Tap a hospital to unplug it and watch its part of the picture suffer."}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            className="chip grow justify-center sm:grow-0"
            onClick={() => restart(topology === "server" ? "ring" : "server")}
          >
            {topology === "server" ? <ServerOff size={18} /> : <Server size={18} />}
            {topology === "server" ? "Remove the server" : "Bring the server back"}
          </button>
          <button type="button" className="chip grow justify-center sm:grow-0" onClick={() => restart(topology)}>
            <RotateCcw size={18} />
            Restart
          </button>
        </div>
        <p className="mt-3 text-[0.88rem] leading-snug text-soft">
          A real {WEIGHT_COUNT}-weight network on made-up points. It shows the idea behind my
          papers, not their results.
        </p>
      </div>
    </section>
  );
}

function percent(value: number): string {
  return `${Math.round(value * 100)}%`;
}

function list(names: readonly string[]): string {
  return names.length < 2 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}
