const KEY = "plateiq.watchlist.v1";

export interface Watch {
  id: string;
  dishId: string;
  cityId: string;
  area: string;
  /** Alert when the cheapest total falls to or below this. */
  target: number;
  createdAt: string;
}

export function loadWatches(): Watch[] {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function save(watches: Watch[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(watches));
  } catch {
    // Ignore storage failures; the watchlist simply will not persist.
  }
}

export function watchId(dishId: string, cityId: string, area: string): string {
  return `${dishId}|${cityId}|${area}`;
}

export function addWatch(watch: Omit<Watch, "id" | "createdAt">): Watch {
  const watches = loadWatches().filter(
    (entry) => entry.id !== watchId(watch.dishId, watch.cityId, watch.area),
  );
  const entry: Watch = {
    ...watch,
    id: watchId(watch.dishId, watch.cityId, watch.area),
    createdAt: new Date().toISOString(),
  };
  save([entry, ...watches].slice(0, 50));
  return entry;
}

export function removeWatch(id: string) {
  save(loadWatches().filter((entry) => entry.id !== id));
}

export function findWatch(dishId: string, cityId: string, area: string): Watch | undefined {
  return loadWatches().find((entry) => entry.id === watchId(dishId, cityId, area));
}
