import { between, seeded } from "@shared/lib/rng";
import type { PlatformId } from "@shared/domain";
import { loadSnapshots } from "./live";

export interface HistoryPoint {
  /** ISO date, one per day. */
  at: string;
  total: number;
  /** True for points that come from a real check rather than the backfill. */
  recorded: boolean;
}

/**
 * A 14-day series for a dish/platform/area. Recorded snapshots win; the days
 * before the first real check are backfilled from the same deterministic seed
 * the simulator uses, so the line is stable between renders and honest about
 * which points are estimates (`recorded: false`).
 */
export function priceHistory(
  dishId: string,
  cityId: string,
  area: string,
  platformId: PlatformId,
  currentTotal: number,
  days = 14,
): HistoryPoint[] {
  const random = seeded(`history:${platformId}:${dishId}:${cityId}:${area}`);
  const snapshots = loadSnapshots(dishId, cityId, area, platformId);
  const points: HistoryPoint[] = [];

  for (let index = days - 1; index >= 0; index -= 1) {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() - index);
    const iso = date.toISOString();
    const day = iso.slice(0, 10);
    const recorded = snapshots.find((entry) => entry.at.slice(0, 10) === day);

    if (recorded) {
      points.push({ at: iso, total: recorded.total, recorded: true });
    } else if (index === 0) {
      points.push({ at: iso, total: currentTotal, recorded: false });
    } else {
      const drift = between(random, -0.07, 0.07);
      points.push({
        at: iso,
        total: Math.max(1, Math.round(currentTotal * (1 + drift))),
        recorded: false,
      });
    }
  }

  return points;
}

/** Percent change between the first and last point, rounded. */
export function historyDelta(points: HistoryPoint[]): number {
  if (points.length < 2) return 0;
  const first = points[0].total;
  const last = points[points.length - 1].total;
  return first === 0 ? 0 : Math.round(((last - first) / first) * 100);
}
