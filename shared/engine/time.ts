import type { Comparison, Quote, QuoteInput } from "../domain";
import { compare } from "../providers";
import { hourLabel, peakFactor } from "./peaks";

export interface HourPoint {
  hour: number;
  label: string;
  /** Cheapest bill if the order is placed at this hour. */
  total: number;
  winnerPlatformId: Quote["platformId"];
  /** Total on each platform at this hour, for the per-platform lines. */
  totals: Partial<Record<Quote["platformId"], number>>;
  peak: number;
}

/**
 * Prices the same cart at every hour of the day. Surge is the only thing that
 * moves with the clock — item prices, coupons and GST are unchanged — which is
 * exactly how surge behaves in the real apps.
 */
export function hourlyCurve(input: QuoteInput): HourPoint[] {
  return Array.from({ length: 24 }, (_, hour) => {
    const comparison: Comparison = compare({ ...input, hour });
    return {
      hour,
      label: hourLabel(hour),
      total: comparison.winner.total,
      winnerPlatformId: comparison.winner.platformId,
      totals: Object.fromEntries(
        comparison.quotes.map((quote) => [quote.platformId, quote.total]),
      ),
      peak: peakFactor(hour),
    };
  });
}

export interface BestWindow {
  hour: number;
  label: string;
  total: number;
  /** Rupees saved by waiting for this hour instead of ordering now. */
  saving: number;
  winnerPlatformId: Quote["platformId"];
}

export function bestWindow(curve: HourPoint[], nowHour = new Date().getHours()): BestWindow {
  const now = curve[nowHour] ?? curve[0];
  const min = Math.min(...curve.map((point) => point.total));
  // If the current hour already ties for cheapest, that *is* the window —
  // sending someone to 1am when 3pm costs the same would be nonsense.
  const cheapest =
    now.total === min ? now : [...curve].sort((a, b) => a.total - b.total)[0];
  return {
    hour: cheapest.hour,
    label: cheapest.label,
    total: cheapest.total,
    saving: Math.max(0, now.total - cheapest.total),
    winnerPlatformId: cheapest.winnerPlatformId,
  };
}

/** The most expensive hour, useful for the "avoid" hint. */
export function worstWindow(curve: HourPoint[]): HourPoint {
  return [...curve].sort((a, b) => b.total - a.total)[0];
}
