import type { PlatformId } from "../domain";

/**
 * Prices users checked themselves. There is no public API for Zomato or
 * Swiggy, so crowd reports are how the ledger gets real data at scale.
 */
export interface PriceReport {
  id: string;
  dishId: string;
  cityId: string;
  area: string;
  platformId: PlatformId;
  /** Final payable amount seen at checkout. */
  total: number;
  /** ISO timestamp. */
  at: string;
  note?: string;
  /** True for the illustrative reports seeded on a fresh device. */
  sample?: boolean;
}

export type Confidence = "low" | "medium" | "high";

export function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? Math.round((sorted[middle - 1] + sorted[middle]) / 2)
    : sorted[middle];
}

/**
 * Confidence grows with how many people agree and how fresh the reports are.
 * Three reports inside a week is "high"; a single month-old one is "low".
 */
export function confidence(reports: PriceReport[], now = Date.now()): Confidence {
  if (reports.length === 0) return "low";
  const weekAgo = now - 7 * 86_400_000;
  const fresh = reports.filter((report) => new Date(report.at).getTime() >= weekAgo).length;
  const spread = median(reports.map((report) => report.total));
  const outliers = reports.filter(
    (report) => Math.abs(report.total - spread) > spread * 0.25,
  ).length;

  const score = fresh * 2 + reports.length - outliers * 2;
  if (score >= 6) return "high";
  if (score >= 3) return "medium";
  return "low";
}

export interface ReportSummary {
  platformId: PlatformId;
  count: number;
  median: number;
  low: number;
  high: number;
  latestAt: string;
  confidence: Confidence;
}

export function summariseReports(reports: PriceReport[], now = Date.now()): ReportSummary[] {
  const byPlatform = new Map<PlatformId, PriceReport[]>();
  for (const report of reports) {
    byPlatform.set(report.platformId, [...(byPlatform.get(report.platformId) ?? []), report]);
  }

  return Array.from(byPlatform.entries()).map(([platformId, entries]) => {
    const totals = entries.map((entry) => entry.total);
    // Seeded samples illustrate the panel but are not evidence.
    const real = entries.filter((entry) => !entry.sample);
    return {
      platformId,
      count: entries.length,
      median: median(totals),
      low: Math.min(...totals),
      high: Math.max(...totals),
      latestAt: entries.map((entry) => entry.at).sort().at(-1)!,
      confidence: real.length === 0 ? "low" : confidence(real, now),
    };
  });
}

/** A report more than 40% away from the current bill is probably a typo. */
export function isPlausible(total: number, reference: number): boolean {
  if (!Number.isFinite(total) || total <= 0) return false;
  if (reference <= 0) return total < 100_000;
  return total >= reference * 0.6 && total <= reference * 1.4;
}
