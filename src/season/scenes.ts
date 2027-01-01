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
export type Air = "snow" | "party" | "petals" | "leaves" | "rain" | "stars" | "seeds";

/** What hangs from the top bar. */
export type Trim = "none" | "lights" | "bunting" | "lanterns" | "blossom" | "sun" | "clouds";

export interface Scene {
  id: SceneId;
  name: string;
  /** Why the visitor is seeing it, in one short sentence. */
  reason: string;
  air: Air;
  trim: Trim;
  /** How busy the air is, where 1 is normal. */
  strength: number;
  /** New Year only: fireworks. */
  fireworks?: boolean;
  /** Small printed greeting on the home page. */
  greeting?: { text: string; urdu?: "eid" | "ramadan" | "azadi" | "newYear" };
  colors: string[];
}

const PARTY = ["#FACC15", "#2563EB", "#FFA48E", "#B9F2C6", "#FFFFFF"];
const SNOW = ["#FFFFFF"];

export const SCENES: Record<SceneId, Scene> = {
  "new-year": {
    id: "new-year",
    name: "New Year",
    reason: "It's New Year.",
    air: "snow",
    trim: "bunting",
    strength: 0.9,
    fireworks: true,
    greeting: { text: "Happy New Year", urdu: "newYear" },
    colors: PARTY,
  },
  christmas: {
    id: "christmas",
    name: "Christmas",
    reason: "It's Christmas.",
    air: "snow",
    trim: "lights",
    strength: 1.1,
    greeting: { text: "Merry Christmas" },
    colors: ["#E11D48", "#FACC15", "#16A34A", "#2563EB"],
  },
  ramadan: {
    id: "ramadan",
    name: "Ramadan",
    reason: "It's Ramadan.",
    air: "stars",
    trim: "lanterns",
    strength: 1,
    greeting: { text: "Ramadan Mubarak", urdu: "ramadan" },
    colors: ["#FACC15", "#FDE68A", "#FFFFFF"],
  },
  "eid-al-fitr": {
    id: "eid-al-fitr",
    name: "Eid al-Fitr",
    reason: "It's Eid al-Fitr.",
    air: "party",
    trim: "lanterns",
    strength: 1,
    greeting: { text: "Eid Mubarak", urdu: "eid" },
    colors: PARTY,
  },
  "eid-al-adha": {
    id: "eid-al-adha",
    name: "Eid al-Adha",
    reason: "It's Eid al-Adha.",
    air: "party",
    trim: "lanterns",
    strength: 0.9,
    greeting: { text: "Eid Mubarak", urdu: "eid" },
    colors: PARTY,
  },
  "independence-day": {
    id: "independence-day",
    name: "14 August",
    reason: "It's Pakistan's Independence Day.",
    air: "party",
    trim: "bunting",
    strength: 0.9,
    greeting: { text: "Happy Independence Day", urdu: "azadi" },
    colors: ["#15803D", "#FFFFFF", "#15803D", "#B9F2C6"],
  },
  snow: {
    id: "snow",
    name: "Snow",
    reason: "It's snowing near you.",
    air: "snow",
    trim: "clouds",
    strength: 1.6,
    colors: SNOW,
  },
  rain: {
    id: "rain",
    name: "Rain",
    reason: "It's raining near you.",
    air: "rain",
    trim: "clouds",
    strength: 1,
    colors: ["#2563EB"],
  },
  winter: {
    id: "winter",
    name: "Winter",
    reason: "It's winter.",
    air: "snow",
    trim: "none",
    strength: 1,
    colors: SNOW,
  },
  spring: {
    id: "spring",
    name: "Spring",
    reason: "It's spring.",
    air: "petals",
    trim: "blossom",
    strength: 1,
    colors: ["#F9A8D4", "#E9B8FF", "#FFFFFF", "#FBCFE8"],
  },
  summer: {
    id: "summer",
    name: "Summer",
    reason: "It's summer.",
    air: "seeds",
    trim: "sun",
    strength: 1,
    colors: ["#FFFFFF"],
  },
  autumn: {
    id: "autumn",
    name: "Autumn",
    reason: "It's autumn.",
    air: "leaves",
    trim: "none",
    strength: 1,
    colors: ["#EA580C", "#FACC15", "#B45309", "#DC2626"],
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
