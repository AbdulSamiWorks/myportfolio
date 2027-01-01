/** What /api/sky answers. Temperatures are in °C, codes are WMO weather codes. */
export interface Weather {
  temperature: number;
  code: number;
  isDay: boolean;
}

export interface Sky {
  /** The visitor's area. Missing when it can't be worked out. */
  near?: Weather & { southern: boolean };
  /** Islamabad, where Abdul Sami lives. */
  home?: Weather;
}

const CACHE_KEY = "sky";
const KEEP_FOR_MS = 20 * 60 * 1000;
const GIVE_UP_AFTER_MS = 5000;

function isWeather(value: unknown): value is Weather {
  const weather = value as Weather | null;
  return (
    typeof weather === "object" &&
    weather !== null &&
    typeof weather.temperature === "number" &&
    typeof weather.code === "number" &&
    typeof weather.isDay === "boolean"
  );
}

function readCache(): Sky | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(CACHE_KEY) ?? "null");
    return saved && Date.now() - saved.at < KEEP_FOR_MS ? (saved.sky as Sky) : null;
  } catch {
    return null;
  }
}

function writeCache(sky: Sky): void {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), sky }));
  } catch {
    // Private windows can refuse storage. The page works without it.
  }
}

/** Never throws. Without weather the site simply follows the calendar. */
export async function loadSky(): Promise<Sky | null> {
  const cached = readCache();
  if (cached) return cached;
  try {
    const response = await fetch("/api/sky", { signal: AbortSignal.timeout(GIVE_UP_AFTER_MS) });
    if (!response.ok) return null;
    const data = (await response.json()) as Sky;
    const sky: Sky = {};
    if (isWeather(data.near)) {
      sky.near = { ...data.near, southern: data.near.southern === true };
    }
    if (isWeather(data.home)) sky.home = data.home;
    writeCache(sky);
    return sky;
  } catch {
    return null;
  }
}

export function describeWeather(weather: Weather): string {
  const { code, isDay } = weather;
  if (code === 0) return isDay ? "sunny" : "clear";
  if (code <= 2) return "partly cloudy";
  if (code === 3) return "cloudy";
  if (code === 45 || code === 48) return "foggy";
  if (code >= 95) return "stormy";
  if (code >= 71 && code <= 77) return "snowing";
  if (code === 85 || code === 86) return "snowing";
  return "raining";
}
