import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Database, DatabaseZap, Pause, Play, Users } from "lucide-react";
import { Ledge } from "../season/SeasonLayer.tsx";
import { Meter } from "../ui/Meter.tsx";
import { layoutFor, NARROW, TrafficPainter, type Report } from "./painter.ts";
import { SERVER_COUNT, Simulation, SLOWDOWN } from "./simulation.ts";

const START: Report = {
  typical: 0,
  slowest: 0,
  lost: 0,
  up: Array(SERVER_COUNT).fill(true),
  cacheOn: true,
  rushing: false,
};

/** How tall the picture will be on a narrow and a wide card, before it has measured its own. */
const PLACE = {
  "--narrow": `${layoutFor(NARROW - 1).height}px`,
  "--wide": `${layoutFor(NARROW).height}px`,
} as CSSProperties;

/** A bar is full when a page takes this long. */
const FULL_BAR = 1000;

/** An app under load that the visitor can try to break. It repairs itself. */
export function BusyShop() {
  const holder = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const simulation = useRef<Simulation | null>(null);
  const painter = useRef<TrafficPainter | null>(null);
  const inSight = useRef(false);
  const [width, setWidth] = useState(0);
  const [report, setReport] = useState(START);
  const [paused, setPaused] = useState(false);
  const [crashed, setCrashed] = useState(false);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const app = new Simulation();
    const picture = new TrafficPainter(canvas.current!, app, still, setReport);
    simulation.current = app;
    painter.current = picture;

    const size = new ResizeObserver(([entry]) => {
      const next = Math.round(entry.contentRect.width);
      if (next === 0) return;
      setWidth(next);
      picture.resize(next);
    });
    size.observe(holder.current!);

    return () => {
      size.disconnect();
      picture.destroy();
    };
  }, []);

  // Runs only while someone can see it, so it doesn't spend their battery.
  useEffect(() => {
    const picture = painter.current!;
    const update = () => (inSight.current && !paused ? picture.play() : picture.pause());
    const sight = new IntersectionObserver(([entry]) => {
      inSight.current = entry.isIntersecting;
      update();
    });
    sight.observe(holder.current!);
    return () => sight.disconnect();
  }, [paused]);

  const change = (act: (app: Simulation) => void) => {
    act(simulation.current!);
    painter.current!.changed();
    setPaused(false);
  };

  const layout = width > 0 ? layoutFor(width) : null;
  const down = report.up.flatMap((up, index) => (up ? [] : [index + 1]));

  return (
    <section
      id="demo"
      aria-label="Live demo: an online shop under load that you can try to break"
      className="panel relative shadow-[0_40px_90px_-60px_rgb(0_0_0/0.45)]"
    >
      <div className="pointer-events-none absolute inset-x-3 top-0 h-0">
        <Ledge border={0} />
      </div>
      <div className="px-5 pb-1 pt-5 sm:px-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="title-md">Try to break this app</h2>
          <button
            type="button"
            className="chip -my-1 -mr-1.5"
            aria-label={paused ? "Play" : "Pause"}
            title={paused ? "Play" : "Pause"}
            onClick={() => setPaused((value) => !value)}
          >
            {paused ? <Play size={17} /> : <Pause size={17} />}
          </button>
        </div>
        <p className="mt-1.5 text-[0.97rem] leading-snug text-soft">
          An online shop, live in your browser. Each dot is a shopper asking for a page. It turns
          green when the answer is on its way back.
        </p>
      </div>

      <div ref={holder} className="stage relative mx-4 mb-4 mt-2 sm:mx-6" style={PLACE}>
        <canvas
          ref={canvas}
          className="block w-full"
          style={{ height: layout?.height }}
          role="img"
          aria-label={`Requests pass through a load balancer, three servers, a cache and a database. Half of the pages arrive within ${Math.round(report.typical)} milliseconds.`}
        />
        {layout?.servers.map((box, index) => (
          <button
            key={index}
            type="button"
            disabled={!report.up[index]}
            aria-label={report.up[index] ? `Crash server ${index + 1}` : `Server ${index + 1} is restarting`}
            title={report.up[index] ? `Crash server ${index + 1}` : "Restarting"}
            onClick={() => {
              setCrashed(true);
              change((app) => app.crash(index));
            }}
            className="absolute cursor-pointer disabled:cursor-default"
            style={{ left: box.x, top: box.y, width: box.width, height: box.height }}
          />
        ))}
      </div>

      <div className="border-t border-line px-5 pb-5 pt-4 sm:px-6">
        <Meter label="A normal wait" share={report.typical / FULL_BAR} value={milliseconds(report.typical)} />
        <Meter
          label="Slowest 1 in 20"
          share={report.slowest / FULL_BAR}
          value={milliseconds(report.slowest)}
          quiet
        />
        <p className="mt-3 min-h-[4.05rem] text-[0.97rem] leading-snug sm:min-h-[2.7rem]" aria-live="polite">
          {story(report, down, crashed)}
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          <button
            type="button"
            className="chip grow justify-center sm:grow-0"
            aria-pressed={report.rushing}
            onClick={() => change((app) => app.rush())}
          >
            <Users size={18} />
            {report.rushing ? "Rush is on" : "Send a rush"}
          </button>
          <button
            type="button"
            className="chip grow justify-center sm:grow-0"
            onClick={() => change((app) => app.switchCache(!app.cacheOn))}
          >
            {report.cacheOn ? <Database size={18} /> : <DatabaseZap size={18} />}
            <span>
              <span className="hidden sm:inline">Turn the cache {report.cacheOn ? "off" : "on"}</span>
              <span className="sm:hidden">Cache {report.cacheOn ? "off" : "on"}</span>
            </span>
          </button>
        </div>
        <p className="mt-3 text-[0.88rem] leading-snug text-soft">
          A real simulation with made-up shoppers, slowed down {SLOWDOWN} times so you can follow it. At
          work I use the same ideas to make live Shopify apps faster.
        </p>
      </div>
    </section>
  );
}

function milliseconds(wait: number): string {
  return wait > 0 ? `${Math.round(wait)} ms` : "no pages";
}

/** What is going on right now, in one or two plain sentences. */
function story({ up, lost, cacheOn, rushing }: Report, down: number[], crashed: boolean): string {
  const errors = lost === 1 ? "1 shopper saw an error" : `${lost} shoppers saw an error`;
  if (down.length === up.length) {
    return `You did it, all three are down. ${errors}. Now watch: they restart by themselves.`;
  }
  if (down.length > 0) {
    const names = down.length === 1 ? `Server ${down[0]} is` : `Servers ${down.join(" and ")} are`;
    return `${names} down. The load balancer noticed and sends everyone to ${
      down.length === 1 ? "the other two" : "the one that is left"
    }.`;
  }
  if (rushing) {
    return cacheOn
      ? "Four times the shoppers. The cache answers most of them, so the database stays calm."
      : "A rush with no cache. The database can't keep up, so a crowd builds at the door.";
  }
  if (!cacheOn) return "Now every page has to ask the database. Watch the wait climb.";
  if (lost > 0) return `It repaired itself. ${errors} in total.`;
  if (crashed) return "It repaired itself, and nobody saw an error. Try a rush with the cache off.";
  return "Tap a server to crash it. Then send a rush with the cache off.";
}
