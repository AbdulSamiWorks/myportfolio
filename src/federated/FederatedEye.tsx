import { useEffect, useRef, useState } from "react";
import { RotateCcw, Server, ServerOff } from "lucide-react";
import { Ledge } from "../season/SeasonLayer.tsx";
import { WEIGHT_COUNT } from "./network.ts";
import { EyePainter, HOSPITALS, layoutFor, type Progress } from "./painter.ts";
import { Simulation, type Topology } from "./simulation.ts";

const START: Progress = { round: 0, together: 0, alone: 0, done: false };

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

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const model = new Simulation();
    const eye = new EyePainter(canvas.current!, model, still, setProgress);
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
      eye.pause();
    };
  }, []);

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
      className="relative border-4 border-ink bg-white shadow-block-lg"
    >
      <Ledge />
      <div className="border-b-4 border-ink px-4 pb-3 pt-3.5 sm:px-5">
        <h2 className="font-display text-[1.15rem] leading-tight sm:text-[1.3rem]">
          Training live in your browser
        </h2>
        <p className="mt-1 text-[0.97rem] leading-snug">
          Each pretend hospital holds one slice of an eye. They share what they learned, never the
          records.
        </p>
      </div>

      <div ref={holder} className="relative mx-2 my-2 sm:mx-3">
        <canvas
          ref={canvas}
          className="block w-full"
          style={{ height: layout?.height ?? 360 }}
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

      <div className="border-t-4 border-ink px-4 py-4 sm:px-5">
        <Score label="All five together" value={progress.together} color="#2563EB" />
        <Score label="Best hospital alone" value={progress.alone} color="#FFA48E" />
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
            className="chip"
            onClick={() => restart(topology === "server" ? "ring" : "server")}
          >
            {topology === "server" ? <ServerOff size={18} /> : <Server size={18} />}
            {topology === "server" ? "Remove the server" : "Bring the server back"}
          </button>
          <button type="button" className="chip" onClick={() => restart(topology)}>
            <RotateCcw size={18} />
            Start again
          </button>
        </div>
        <p className="mt-3 text-[0.85rem] leading-snug text-ink/75">
          A real {WEIGHT_COUNT}-weight network on made-up points. It shows the idea behind my
          papers, not their results.
        </p>
      </div>
    </section>
  );
}

function Score({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="mb-2 grid grid-cols-[9.2rem_1fr_3rem] items-center gap-2 text-[0.95rem] font-bold sm:grid-cols-[10.5rem_1fr_3.2rem]">
      <span>{label}</span>
      <span className="h-5 border-[3px] border-ink bg-white" aria-hidden>
        <span
          className="block h-full origin-left transition-transform duration-300 ease-out"
          style={{ background: color, transform: `scaleX(${value})` }}
        />
      </span>
      <span className="text-right tabular-nums">{percent(value)}</span>
    </div>
  );
}

function percent(value: number): string {
  return `${Math.round(value * 100)}%`;
}

function list(names: readonly string[]): string {
  return names.length < 2 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}
