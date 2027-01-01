import type { Sky } from "./sky.ts";

/**
 * Decides how the site is dressed. Three questions, in this order:
 *   1. Is it a special day?           (New Year, Christmas, Ramadan, Eid, 14 August)
 *   2. Is it raining or snowing where the visitor is?
 *   3. Otherwise, what season is it there, and is it unusually hot or cold?
 */
export type SceneId =
  | "new-year"
  | "christmas"
  | "ramadan"
  | "eid-al-fitr"
  | "eid-al-adha"
  | "independence-day"
  | "snow"
  | "rain"
  | "winter"
  | "spring"
  | "summer"
  | "autumn";

/** What falls through the air. */
export type Air = "snow" | "petals" | "leaves" | "jasmine" | "rain" | "stars" | "seeds";

export interface Scene {
  id: SceneId;
  name: string;
  /** Why the visitor is seeing it, in one short sentence. */
  reason: string;
  air: Air;
  /** How busy the air is, where 1 is normal. */
  strength: number;
  /** Special days only: the words next to that day's drawings. */
  greeting?: { text: string; urdu?: "eid" | "ramadan" | "azadi" | "newYear" };
  /** What falls is one of these colours. Snow and rain take theirs from the page. */
  colors: string[];
}

const GOLD = ["#D9BE8C", "#E3CDA2"];
const ROSE = ["#E3B3BB", "#EBC8CC", "#D99DA8"];

export const SCENES: Record<SceneId, Scene> = {
  "new-year": {
    id: "new-year",
    name: "New Year",
    reason: "It's New Year.",
    air: "snow",
    strength: 1,
    greeting: { text: "Happy New Year", urdu: "newYear" },
    colors: [],
  },
  christmas: {
    id: "christmas",
    name: "Christmas",
    reason: "It's Christmas.",
    air: "snow",
    strength: 1.2,
    greeting: { text: "Merry Christmas" },
    colors: [],
  },
  ramadan: {
    id: "ramadan",
    name: "Ramadan",
    reason: "It's Ramadan.",
    air: "stars",
    strength: 1,
    greeting: { text: "Ramadan Mubarak", urdu: "ramadan" },
    colors: GOLD,
  },
  "eid-al-fitr": {
    id: "eid-al-fitr",
    name: "Eid al-Fitr",
    reason: "It's Eid al-Fitr.",
    air: "petals",
    strength: 1,
    greeting: { text: "Eid Mubarak", urdu: "eid" },
    colors: ROSE,
  },
  "eid-al-adha": {
    id: "eid-al-adha",
    name: "Eid al-Adha",
    reason: "It's Eid al-Adha.",
    air: "stars",
    strength: 0.7,
    greeting: { text: "Eid Mubarak", urdu: "eid" },
    colors: GOLD,
  },
  "independence-day": {
    id: "independence-day",
    name: "14 August",
    reason: "It's Pakistan's Independence Day.",
    air: "jasmine",
    strength: 1,
    greeting: { text: "Happy Independence Day", urdu: "azadi" },
    colors: GOLD,
  },
  snow: {
    id: "snow",
    name: "Snow",
    reason: "It's snowing near you.",
    air: "snow",
    strength: 1.7,
    colors: [],
  },
  rain: {
    id: "rain",
    name: "Rain",
    reason: "It's raining near you.",
    air: "rain",
    strength: 1,
    colors: [],
  },
  winter: {
    id: "winter",
    name: "Winter",
    reason: "It's winter.",
    air: "snow",
    strength: 1,
    colors: [],
  },
  spring: {
    id: "spring",
    name: "Spring",
    reason: "It's spring.",
    air: "petals",
    strength: 1,
    colors: ROSE,
  },
  summer: {
    id: "summer",
    name: "Summer",
    reason: "It's summer.",
    air: "seeds",
    strength: 1,
    colors: [],
  },
  autumn: {
    id: "autumn",
    name: "Autumn",
    reason: "It's autumn.",
    air: "leaves",
    strength: 1,
    colors: ["#C98F58", "#B8744F", "#D3AC73", "#9C6B4A"],
  },
};

export interface HijriDate {
  month: number;
  day: number;
}

/**
 * The browser knows the Islamic calendar, so nobody has to look up next year's
 * Ramadan. Returns null in the rare browser that doesn't.
 */
export function hijriDate(date: Date): HijriDate | null {
  try {
    const format = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", {
      day: "numeric",
      month: "numeric",
    });
    if (format.resolvedOptions().calendar !== "islamic-umalqura") return null;
    const parts = format.formatToParts(date);
    const read = (type: string) => Number(parts.find((part) => part.type === type)?.value);
    const month = read("month");
    const day = read("day");
    return Number.isInteger(month) && Number.isInteger(day) ? { month, day } : null;
  } catch {
    return null;
  }
}

/**
 * The calendar above is Saudi Arabia's. Pakistan usually sees the moon a day
 * later, so both Eids run one day longer here and nobody's Eid is missed.
 */
function specialDay(date: Date): SceneId | null {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  if ((month === 12 && day === 31) || (month === 1 && day <= 3)) return "new-year";

  const hijri = hijriDate(date);
  if (hijri?.month === 10 && hijri.day <= 4) return "eid-al-fitr";
  if (hijri?.month === 12 && hijri.day >= 10 && hijri.day <= 13) return "eid-al-adha";

  if (month === 8 && day === 14) return "independence-day";
  if (month === 12 && day >= 22 && day <= 26) return "christmas";
  if (hijri?.month === 9) return "ramadan";
  return null;
}

const SNOW_CODES = new Set([71, 73, 75, 77, 85, 86]);
const RAIN_CODES = new Set([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99]);

export function isSnow(code: number): boolean {
  return SNOW_CODES.has(code);
}

export function isRain(code: number): boolean {
  return RAIN_CODES.has(code);
}

const HOT = 30;
const FREEZING = 1;

export function seasonOf(date: Date, southern: boolean): SceneId {
  const month = (date.getMonth() + (southern ? 6 : 0)) % 12;
  if (month === 11 || month <= 1) return "winter";
  if (month <= 4) return "spring";
  if (month <= 7) return "summer";
  return "autumn";
}

export function sceneFor(date: Date, sky: Sky | null): SceneId {
  const special = specialDay(date);
  if (special) return special;

  const near = sky?.near;
  if (near) {
    if (isSnow(near.code)) return "snow";
    if (isRain(near.code)) return "rain";
    if (near.temperature >= HOT) return "summer";
    if (near.temperature <= FREEZING) return "winter";
  }
  return seasonOf(date, near?.southern ?? false);
}
