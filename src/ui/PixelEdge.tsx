import { seededRandom } from "../federated/network.ts";

const SIZE = 16;
const COLUMNS = 48;
const DENSITY = [0.2, 0.5, 0.82];

const random = seededRandom(7);
const SQUARES = DENSITY.flatMap((share, row) =>
  Array.from({ length: COLUMNS }, (_, column) =>
    random() < share ? `M${column * SIZE} ${row * SIZE}h${SIZE}v${SIZE}h-${SIZE}z` : "",
  ),
).join("");

/** Where one section ends and the next begins, the edge breaks into squares. */
export function PixelEdge({ color, flip = false }: { color: string; flip?: boolean }) {
  const id = `edge-${color.slice(1)}`;
  return (
    <svg aria-hidden className={`pixel-edge ${flip ? "-scale-y-100" : ""}`}>
      <defs>
        <pattern id={id} width={COLUMNS * SIZE} height={SIZE * 3} patternUnits="userSpaceOnUse">
          <path d={SQUARES} fill={color} shapeRendering="crispEdges" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
