import { useEffect, useRef, useState, type ReactNode } from "react";
import { shownScene, useSeason } from "./store.ts";

const INK = "#0A0A0A";

/** What hangs from the top bar today: lights, bunting, lanterns, a sun, clouds. */
export function Trim() {
  const scene = shownScene(useSeason());
  const holder = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const size = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    size.observe(holder.current!);
    return () => size.disconnect();
  }, []);

  let trim: ReactNode = null;
  if (scene && width > 0) {
    if (scene.trim === "lights") trim = <Lights width={width} colors={scene.colors} />;
    if (scene.trim === "bunting") trim = <Bunting width={width} colors={scene.colors} />;
    if (scene.trim === "lanterns") trim = <Lanterns width={width} />;
  }

  return (
    <>
      <div
        ref={holder}
        aria-hidden
        className="pointer-events-none absolute inset-x-8 top-full h-0 overflow-visible"
      >
        {trim}
      </div>
      {scene?.trim === "sun" && <Sun />}
      {scene?.trim === "clouds" && <Clouds />}
      {scene?.trim === "blossom" && <Blossom />}
    </>
  );
}

/** A rope in even swags. `at` gives points along it: [x, y, slope]. */
function useSwags(width: number, depth: number, spots: readonly number[], step: number) {
  const count = Math.max(2, Math.round(width / step));
  const each = width / count;
  let path = "M0 0";
  const at: [number, number, number][] = [];
  for (let swag = 0; swag < count; swag++) {
    const from = swag * each;
    path += ` Q${(from + each / 2).toFixed(1)} ${depth * 2} ${(from + each).toFixed(1)} 0`;
    for (const t of spots) {
      at.push([from + each * t, 4 * depth * t * (1 - t), ((4 * depth * (1 - 2 * t)) / each) * 57.3]);
    }
  }
  return { path, at };
}

function Lights({ width, colors }: { width: number; colors: string[] }) {
  const { path, at } = useSwags(width, 11, [0.18, 0.5, 0.82], 128);
  return (
    <svg width={width} height={48} className="block overflow-visible">
      <path d={path} fill="none" stroke={INK} strokeWidth={3} />
      {at.map(([x, y, slope], index) => (
        <g key={index} transform={`translate(${x} ${y}) rotate(${slope * 0.4})`}>
          <rect x={-3.5} y={0} width={7} height={6} fill={INK} />
          <ellipse
            cx={0}
            cy={13}
            rx={6}
            ry={8}
            fill={colors[index % colors.length]}
            stroke={INK}
            strokeWidth={2.5}
            className="twinkle"
            style={{ animationDelay: `${(index % 4) * -0.55}s` }}
          />
        </g>
      ))}
    </svg>
  );
}

function Bunting({ width, colors }: { width: number; colors: string[] }) {
  const { path, at } = useSwags(width, 9, [0.1, 0.3, 0.5, 0.7, 0.9], 168);
  return (
    <svg width={width} height={44} className="block overflow-visible">
      {at.map(([x, y, slope], index) => (
        <path
          key={index}
          d="M-11 0H11L0 23Z"
          transform={`translate(${x} ${y}) rotate(${slope})`}
          fill={colors[index % colors.length]}
          stroke={INK}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
      ))}
      <path d={path} fill="none" stroke={INK} strokeWidth={3} />
    </svg>
  );
}

function Lanterns({ width }: { width: number }) {
  const small = width < 560;
  const spots: [number, number, "lantern" | "moon"][] = small
    ? [
        [0.04, 8, "lantern"],
        [0.82, 5, "moon"],
        [0.97, 10, "lantern"],
      ]
    : [
        [0.01, 12, "lantern"],
        [0.075, 4, "lantern"],
        [0.5, 4, "moon"],
        [0.925, 4, "lantern"],
        [0.99, 12, "lantern"],
      ];
  return (
    <svg width={width} height={70} className="block overflow-visible">
      {spots.map(([at, rope, kind], index) => (
        <g key={index} transform={`translate(${at * width} 0)`}>
          <g className="sway" style={{ animationDelay: `${index * -1.3}s` }}>
            <path d={`M0 0V${rope}`} stroke={INK} strokeWidth={3} />
            <g transform={`translate(0 ${rope})`}>{kind === "moon" ? <Moon /> : <Lantern />}</g>
          </g>
        </g>
      ))}
    </svg>
  );
}

function Lantern() {
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
      <path d="M-7 9Q0 -5 7 9Z" fill="#2563EB" />
      <path d="M-11 9H11L8 34H-8Z" fill="#FACC15" />
      <path d="M0 9V34M-9.5 21H9.5" strokeWidth={2} />
      <path d="M-9 34H9L5 41H-5Z" fill="#2563EB" />
      <path d="M0 41V47" />
    </g>
  );
}

function Moon() {
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
      <path d="M9 3A16 16 0 1 0 9 33A12.5 12.5 0 1 1 9 3Z" fill="#FACC15" />
      <path d="M8 11L10 16L15 16.5L11 20L12.5 25L8 22L3.5 25L5 20L1 16.5L6 16Z" fill="#FFFFFF" strokeWidth={2} />
    </g>
  );
}

function Sun() {
  return (
    <svg
      aria-hidden
      viewBox="-70 -70 140 140"
      className="pointer-events-none absolute -bottom-12 right-10 -z-10 h-36 w-36 md:-bottom-16 md:right-20 md:h-44 md:w-44"
    >
      <g className="turn-slowly" stroke={INK} strokeWidth={3} strokeLinejoin="round">
        {Array.from({ length: 12 }, (_, ray) => (
          <path key={ray} d="M-7 -44L0 -66L7 -44Z" fill="#FFA48E" transform={`rotate(${ray * 30})`} />
        ))}
      </g>
      <circle r={38} fill="#FACC15" stroke={INK} strokeWidth={3.5} />
    </svg>
  );
}

function Clouds() {
  const cloud =
    "M14 44H78Q92 44 92 32Q92 21 80 21Q78 6 60 7Q50 -3 36 4Q26 8 25 18Q8 17 7 31Q7 44 14 44Z";
  return (
    <>
      {["left-10 -bottom-7 w-24 md:w-28", "right-16 -bottom-5 w-20 md:right-28 md:w-24"].map((place) => (
        <svg
          key={place}
          aria-hidden
          viewBox="0 -4 98 54"
          className={`pointer-events-none absolute -z-10 ${place}`}
        >
          <path d={cloud} fill="#FFFFFF" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        </svg>
      ))}
    </>
  );
}

const FLOWERS: [number, number, number, string][] = [
  [22, 30, 1.15, "#F9A8D4"],
  [50, 18, 0.85, "#FFFFFF"],
  [44, 46, 0.95, "#E9B8FF"],
  [74, 36, 0.7, "#F9A8D4"],
];

function Blossom() {
  return (
    <>
      {["-left-3 -top-8 rotate-0 md:-left-2 md:-top-4", "-right-2 -bottom-8 rotate-180"].map((place) => (
        <svg
          key={place}
          aria-hidden
          viewBox="0 0 96 66"
          className={`pointer-events-none absolute z-10 w-20 md:w-24 ${place}`}
        >
          <path d="M2 52Q30 20 92 30" fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
          {FLOWERS.map(([x, y, scale, color], index) => (
            <g key={index} transform={`translate(${x} ${y}) scale(${scale})`} stroke={INK} strokeWidth={2.4}>
              {[0, 72, 144, 216, 288].map((angle) => (
                <ellipse key={angle} cx={0} cy={-7.5} rx={5.6} ry={7} fill={color} transform={`rotate(${angle})`} />
              ))}
              <circle r={3.8} fill="#FACC15" />
            </g>
          ))}
        </svg>
      ))}
    </>
  );
}
