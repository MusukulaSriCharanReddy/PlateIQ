import { CITIES } from "@shared/catalogue/cities";
import { DISHES } from "@shared/catalogue/dishes";
import { PLATFORMS } from "@shared/catalogue/platforms";
import type { PlatformId } from "@shared/domain";
import { compare } from "@shared/providers";
import { loadLiveSettings, loadManualQuotes, manualStats, snapshotStats } from "./live";
import { reportCount } from "./reports";

export interface PlatformFreshness {
  platformId: PlatformId;
  /** Dish/location pairs in the catalogue, all simulated by default. */
  sampleSize: number;
  /** How many of them you have a checked price for. */
  checked: number;
  live: boolean;
  share: number;
}

export interface FreshnessReport {
  sampleSize: number;
  checkedPrices: number;
  checkedLocations: number;
  snapshots: number;
  series: number;
  reports: number;
  liveEnabled: boolean;
  platforms: PlatformFreshness[];
}

export function loadFreshness(): FreshnessReport {
  const manual = manualStats();
  const snapshots = snapshotStats();
  const settings = loadLiveSettings();

  const platforms: PlatformFreshness[] = PLATFORMS.map((platform) => {
    let checked = 0;
    for (const city of CITIES) {
      for (const area of city.areas) {
        for (const dish of DISHES) {
          if (loadManualQuotes(dish.id, city.id, area)[platform.id]) checked += 1;
        }
      }
    }
    const sampleSize = CITIES.reduce(
      (sum, city) => sum + city.areas.length * DISHES.length,
      0,
    );
    return {
      platformId: platform.id,
      sampleSize,
      checked,
      live: settings.enabled && platform.id === "ondc",
      share: sampleSize === 0 ? 0 : checked / sampleSize,
    };
  });

  return {
    sampleSize: platforms[0]?.sampleSize ?? 0,
    checkedPrices: manual.entries,
    checkedLocations: manual.locations,
    snapshots: snapshots.points,
    series: snapshots.series,
    reports: reportCount(),
    liveEnabled: settings.enabled,
    platforms,
  };
}

/** A cheap sanity check that the simulation still prices every catalogue slot. */
export function catalogueIsComplete(): boolean {
  const city = CITIES[0];
  const dish = DISHES[0];
  return compare({ dish, city, area: city.areas[0], quantity: 1, addOns: 0 }).quotes.length === PLATFORMS.length;
}
