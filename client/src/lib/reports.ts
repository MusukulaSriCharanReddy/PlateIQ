import type { Comparison, PlatformId } from "@shared/domain";
import type { PriceReport } from "@shared/engine/reports";
import { seeded } from "@shared/lib/rng";

const KEY = "plateiq.reports.v1";

function readAll(): PriceReport[] {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAll(reports: PriceReport[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(reports.slice(-400)));
  } catch {
    // Storage unavailable: reports simply will not persist.
  }
}

export function loadReports(dishId: string, cityId: string, area: string): PriceReport[] {
  return readAll().filter(
    (report) => report.dishId === dishId && report.cityId === cityId && report.area === area,
  );
}

export function addReport(
  report: Omit<PriceReport, "id" | "at"> & { at?: string; sample?: boolean },
): PriceReport {
  const entry: PriceReport = {
    ...report,
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    at: report.at ?? new Date().toISOString(),
  };
  writeAll([...readAll(), entry]);
  return entry;
}

export function removeReport(id: string) {
  writeAll(readAll().filter((report) => report.id !== id));
}

export function reportCount(): number {
  return readAll().length;
}

/**
 * Two sample reports per platform so the panel is not empty on a fresh device.
 * They are flagged `sample` and the UI labels them — never presented as real
 * submissions.
 */
export function ensureSamples(comparison: Comparison) {
  const existing = loadReports(comparison.dish.id, comparison.city.id, comparison.area);
  if (existing.length > 0) return;

  const random = seeded(`reports:${comparison.dish.id}:${comparison.city.id}:${comparison.area}`);
  const seededReports: PriceReport[] = [];

  for (const quote of comparison.quotes) {
    const platformId: PlatformId = quote.platformId;
    for (let index = 0; index < 2; index += 1) {
      const drift = 0.97 + random() * 0.06;
      seededReports.push({
        id: `sample-${platformId}-${index}`,
        dishId: comparison.dish.id,
        cityId: comparison.city.id,
        area: comparison.area,
        platformId,
        total: Math.round(quote.total * drift),
        at: new Date(Date.now() - (index + 1) * 86_400_000 * (1 + random())).toISOString(),
        note: "Sample report",
        sample: true,
      });
    }
  }

  writeAll([...readAll(), ...seededReports]);
}
