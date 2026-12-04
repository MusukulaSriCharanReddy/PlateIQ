import { CITIES, DEFAULT_CITY } from "@shared/catalogue/cities";
import type { City } from "@shared/domain";

const KEY = "plateiq:location";

export interface StoredLocation {
  city: City;
  area: string;
}

export function loadLocation(): StoredLocation {
  if (typeof window === "undefined") return { city: DEFAULT_CITY, area: DEFAULT_CITY.areas[0] };
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return { city: DEFAULT_CITY, area: DEFAULT_CITY.areas[0] };
    const parsed = JSON.parse(raw) as { cityId?: string; area?: string };
    const city = CITIES.find((item) => item.id === parsed.cityId) ?? DEFAULT_CITY;
    const area = parsed.area && city.areas.includes(parsed.area) ? parsed.area : city.areas[0];
    return { city, area };
  } catch {
    return { city: DEFAULT_CITY, area: DEFAULT_CITY.areas[0] };
  }
}

export function saveLocation(city: City, area: string): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ cityId: city.id, area }));
  } catch {
    // Storage may be unavailable in private mode; the session still works.
  }
}
