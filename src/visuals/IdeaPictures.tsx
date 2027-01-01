import { ACCENT, MID, ROSE, SURFACE } from "../shared/paints.ts";

/** Five places around a middle, in the order a ring passes them. */
const PLACES = [
  [120, 20],
  [212, 46],
  [178, 98],
  [62, 98],
  [28, 46],
] as const;
const MIDDLE = [120, 62] as const;

const between = ([x, y]: readonly [number, number], [toX, toY]: readonly [number, number], t: number) =>
  [x + (toX - x) * t, y + (toY - y) * t] as const;

/**
 * Three ways to learn from data that lives in five places: copy the records to
 * one place, send the model around, or let the places pass it on themselves.
 */
export function IdeaPicture({ kind }: { kind: "collect" | "send" | "ring" }) {
  const roads =
    kind === "ring"
      ? PLACES.map((place, index) => [place, PLACES[(index + 1) % PLACES.length]] as const)
      : PLACES.map((place) => [place, MIDDLE] as const);
  return (
    <svg
      aria-hidden
      viewBox="0 0 240 120"
      preserveAspectRatio="xMinYMid meet"
      className="h-28 w-full"
      fill="none"
      stroke="rgb(var(--ink))"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {roads.map(([from, to]) => (
        <path key={`${from}`} d={`M${from}L${to}`} strokeWidth={1.3} opacity={0.35} />
      ))}

      {kind === "collect" && (
        <>
          {PLACES.map((place) => (
            <Sheet key={`${place}`} at={between(place, MIDDLE, 0.5)} />
          ))}
          <path d="M98 50Q98 43 120 43T142 50V78Q142 85 120 85T98 78Z" fill={ROSE} />
          <path d="M98 50Q98 57 120 57T142 50M98 64Q98 71 120 71T142 64" />
        </>
      )}
      {kind === "send" && (
        <>
          {PLACES.map((place) => (
            <Numbers key={`${place}`} at={between(place, MIDDLE, 0.47)} />
          ))}
          <Model at={MIDDLE} size={1} />
        </>
      )}
      {kind === "ring" &&
        roads.map(([from, to]) => <Numbers key={`${from}`} at={between(from, to, 0.5)} />)}

      {PLACES.map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path d="M-17 15V-4L0 -17L17 -4V15Z" fill={SURFACE} />
          {kind !== "collect" && <Sheet at={[0, 3]} />}
        </g>
      ))}
    </svg>
  );
}

/** A record: what has to stay private. */
function Sheet({ at: [x, y] }: { at: readonly [number, number] }) {
  return (
    <g transform={`translate(${x} ${y})`} strokeWidth={1.2}>
      <path d="M-6 -8H6V8H-6Z" fill={MID} />
      <path d="M-3 -3.500H3M-3 0H3M-3 3.500H1" />
    </g>
  );
}

/** What the model learned: only numbers. */
function Numbers({ at: [x, y] }: { at: readonly [number, number] }) {
  return <circle cx={x} cy={y} r={4} fill={ACCENT} stroke={SURFACE} strokeWidth={1.5} />;
}

function Model({ at: [x, y], size }: { at: readonly [number, number]; size: number }) {
  const nodes = [
    [-11, 6],
    [0, -12],
    [12, 5],
    [3, 12],
  ] as const;
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <circle r={22} fill={SURFACE} />
      <path d="M-11 6L0 -12L12 5M-11 6L3 12L12 5M0 -12L3 12" strokeWidth={1.3} />
      {nodes.map(([nodeX, nodeY]) => (
        <circle key={nodeX} cx={nodeX} cy={nodeY} r={3.6} fill={ACCENT} stroke="none" />
      ))}
    </g>
  );
}
