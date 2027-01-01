import { blend, type Look } from "../shared/draw.ts";
import type { Paint } from "./iso.ts";

/** One colour on a block, with the light from the left. */
export const shaded = (color: string, { surface, ink }: Look): Paint => ({
  top: blend(color, surface, 0.3),
  left: color,
  right: blend(color, ink, 0.24),
});

/** Every paint in the worlds comes from the day's own colours. */
export function paintsFrom({ surface, tint, two, three, mid, accent, ink, line, snow, page, ...look }: Look) {
  const block = (top: string, left: string, right: string): Paint => ({ top, left, right });
  return {
    plate: block(blend(surface, tint, 0.3), blend(tint, mid, 0.42), blend(tint, mid, 0.78)),
    road: blend(surface, mid, 0.34),
    kerb: blend(surface, mid, 0.52),
    ground: blend(tint, mid, 0.7),
    shadow: blend(ink, mid, 0.55).replace("rgb", "rgba").replace(")", ", 0.34)"),
    plain: block(surface, blend(surface, tint, 0.8), blend(tint, mid, 0.5)),
    server: block(surface, blend(surface, tint, 0.55), blend(tint, mid, 0.55)),
    off: block(blend(line, surface, 0.3), line, blend(line, ink, 0.12)),
    slot: blend(tint, mid, 0.42),
    snow: block(snow, blend(look["snow-edge"], snow, 0.35), look["snow-edge"]),
    cache: block(blend(three, surface, 0.4), three, blend(three, ink, 0.13)),
    emptyCell: blend(three, ink, 0.06),
    cell: blend(three, accent, 0.4),
    search: block(blend(two, surface, 0.35), two, blend(two, ink, 0.12)),
    pageEdge: blend(two, ink, 0.3),
    model: block(blend(accent, surface, 0.24), accent, blend(accent, ink, 0.42)),
    pen: blend(accent, ink, 0.22),
    phone: block(surface, blend(surface, tint, 0.7), blend(tint, mid, 0.6)),
    mine: block(blend(accent, surface, 0.25), accent, blend(accent, ink, 0.3)),
    paper: block(surface, blend(surface, line, 0.6), blend(line, ink, 0.08)),
    wood: block(blend(page, two, 0.5), blend(two, ink, 0.1), blend(two, ink, 0.2)),
  };
}

export type Paints = ReturnType<typeof paintsFrom>;
