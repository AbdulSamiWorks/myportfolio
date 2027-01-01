/**
 * GET /api/sky: the weather near the visitor and in Islamabad.
 *
 * Vercel works out a rough location from the request and passes it in headers.
 * It is rounded to about 10 km before it is used, it is never stored, and it is
 * never sent back to the browser. The weather comes from Open-Meteo (free, no key).
 */
const ISLAMABAD = { latitude: 33.68, longitude: 73.05 };
const GIVE_UP_AFTER_MS = 3500;

/** One place, or null when the header is missing or isn't a real coordinate. */
export function readPlace(headers) {
  const latitude = Number.parseFloat(headers["x-vercel-ip-latitude"]);
  const longitude = Number.parseFloat(headers["x-vercel-ip-longitude"]);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return null;
  return { latitude: Math.round(latitude * 10) / 10, longitude: Math.round(longitude * 10) / 10 };
}

function toWeather(current) {
  if (!current || typeof current.temperature_2m !== "number") return undefined;
  return {
    temperature: Math.round(current.temperature_2m),
    code: current.weather_code,
    isDay: current.is_day === 1,
  };
}

export default async function handler(request, response) {
  const place = readPlace(request.headers);
  const places = place ? [ISLAMABAD, place] : [ISLAMABAD];
  const query = new URLSearchParams({
    latitude: places.map((p) => p.latitude).join(","),
    longitude: places.map((p) => p.longitude).join(","),
    current: "temperature_2m,weather_code,is_day",
  });

  // Each visitor gets their own weather, so only their own browser may keep it.
  response.setHeader("Cache-Control", "private, max-age=900");
  try {
    const answer = await fetch(`https://api.open-meteo.com/v1/forecast?${query}`, {
      signal: AbortSignal.timeout(GIVE_UP_AFTER_MS),
    });
    if (!answer.ok) throw new Error(`Open-Meteo answered ${answer.status}`);
    const data = await answer.json();
    // One place comes back as an object, several as a list.
    const [home, near] = (Array.isArray(data) ? data : [data]).map((d) => toWeather(d.current));
    response.status(200).json({
      home,
      near: near && { ...near, southern: place.latitude < 0 },
    });
  } catch (error) {
    console.error("sky:", error);
    response.setHeader("Cache-Control", "no-store");
    response.status(200).json({});
  }
}
