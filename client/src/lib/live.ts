import type { Comparison, PlatformId } from "@shared/domain";
import type { ManualQuoteMap } from "@shared/sources";

const SETTINGS_KEY = "plateiq.live.v1";
const MANUAL_KEY = "plateiq.manual.v1";
const SNAPSHOT_KEY = "plateiq.snapshots.v1";

export interface LiveSettings {
  enabled: boolean;
  endpoint: string;
  bapId: string;
  token: string;
}

export const EMPTY_SETTINGS: LiveSettings = {
  enabled: false,
  endpoint: "",
  bapId: "",
  token: "",
};

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? ({ ...fallback, ...JSON.parse(raw) } as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or blocked: the app keeps working without persistence.
  }
}

export function loadLiveSettings(): LiveSettings {
  const stored = read<LiveSettings>(SETTINGS_KEY, EMPTY_SETTINGS);
  return {
    ...stored,
    enabled: Boolean(stored.enabled && stored.endpoint.trim()),
  };
}

export function saveLiveSettings(settings: LiveSettings) {
  write(SETTINGS_KEY, { ...settings, endpoint: settings.endpoint.trim() });
}

export function locationKey(dishId: string, cityId: string, area: string): string {
  return `${dishId}|${cityId}|${area}`;
}

type ManualStore = Record<string, ManualQuoteMap>;

export function loadManualQuotes(dishId: string, cityId: string, area: string): ManualQuoteMap {
  const store = read<ManualStore>(MANUAL_KEY, {});
  return store[locationKey(dishId, cityId, area)] ?? {};
}

export function saveManualQuote(
  dishId: string,
  cityId: string,
  area: string,
  platformId: PlatformId,
  entry: { total: number; restaurant?: string } | null,
) {
  const store = read<ManualStore>(MANUAL_KEY, {});
  const key = locationKey(dishId, cityId, area);
  const current = { ...(store[key] ?? {}) };

  if (entry) {
    current[platformId] = { ...entry, at: new Date().toISOString() };
  } else {
    delete current[platformId];
  }

  store[key] = current;
  write(MANUAL_KEY, store);
}

interface Snapshot {
  at: string;
  total: number;
}

type SnapshotStore = Record<string, Snapshot[]>;

/** Keeps one snapshot per platform per day, so history reflects real checks. */
export function recordSnapshots(comparison: Comparison) {
  const store = read<SnapshotStore>(SNAPSHOT_KEY, {});
  const today = new Date().toISOString().slice(0, 10);
  let changed = false;

  for (const quote of comparison.quotes) {
    if (quote.source === "simulated") continue;
    const key = `${locationKey(comparison.dish.id, comparison.city.id, comparison.area)}|${quote.platformId}`;
    const entries = store[key] ?? [];
    if (entries.some((entry) => entry.at.slice(0, 10) === today)) continue;
    store[key] = [...entries.slice(-59), { at: new Date().toISOString(), total: quote.total }];
    changed = true;
  }

  if (changed) write(SNAPSHOT_KEY, store);
}

export function loadSnapshots(dishId: string, cityId: string, area: string, platformId: PlatformId): Snapshot[] {
  const store = read<SnapshotStore>(SNAPSHOT_KEY, {});
  return store[`${locationKey(dishId, cityId, area)}|${platformId}`] ?? [];
}

export interface ManualStats {
  /** Number of platform prices the user has checked. */
  entries: number;
  /** Number of dish/location combinations those prices belong to. */
  locations: number;
}

export function manualStats(): ManualStats {
  const store = read<ManualStore>(MANUAL_KEY, {});
  let entries = 0;
  let locations = 0;
  for (const map of Object.values(store)) {
    const count = Object.keys(map).length;
    if (count > 0) {
      locations += 1;
      entries += count;
    }
  }
  return { entries, locations };
}

export interface SnapshotStats {
  points: number;
  series: number;
}

export function snapshotStats(): SnapshotStats {
  const store = read<SnapshotStore>(SNAPSHOT_KEY, {});
  const series = Object.keys(store).length;
  const points = Object.values(store).reduce((sum, entries) => sum + entries.length, 0);
  return { points, series };
}
