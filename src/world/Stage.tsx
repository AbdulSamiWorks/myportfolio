import type { ReactNode, RefObject } from "react";
import { planePath } from "./iso.ts";
import { PLATE_THICK, sizeFor, type Shape } from "./world.ts";

/** The place of a world on the page, with buttons on top if it has any. */
export function Stage({
  shape,
  stage,
  canvas,
  label,
  className = "",
  children,
}: {
  shape: Shape;
  stage: RefObject<HTMLDivElement>;
  canvas: RefObject<HTMLCanvasElement>;
  /** What the picture shows, for people who can't see it. */
  label: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div ref={stage} className={`relative ${className}`} style={{ aspectRatio: shape.wide / shape.high }}>
      <Plates shape={shape} />
      <canvas ref={canvas} className="absolute inset-0 h-full w-full" role="img" aria-label={label} />
      {children}
    </div>
  );
}

/** The empty plates, in the page before any code runs, so the place is never blank. */
function Plates({ shape }: { shape: Shape }) {
  const { view, width, height } = sizeFor(shape, 1000);
  return (
    <svg viewBox={`0 0 ${width} ${height}`} aria-hidden className="absolute inset-0 h-full w-full">
      {shape.plates.map((plate) => (
        <g key={`${plate.x} ${plate.y}`}>
          <path d={planePath(view, plate, -PLATE_THICK)} fill="rgb(var(--mid) / 0.6)" />
          <path d={planePath(view, plate, 0)} fill="rgb(var(--surface))" />
          <path d={planePath(view, plate, 0)} fill="rgb(var(--tint) / 0.3)" />
        </g>
      ))}
    </svg>
  );
}
