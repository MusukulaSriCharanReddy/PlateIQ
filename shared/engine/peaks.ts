/**
 * Time-of-day demand. Indian delivery demand has two sharp shoulders — lunch
 * and dinner — plus a thin late-night tail. The factor multiplies each
 * platform's own surge ceiling, so a quiet ONDC seller stays quiet at 8pm while
 * Swiggy hits its cap.
 */

export interface PeakBand {
  /** Inclusive start hour. */
  from: number;
  /** Exclusive end hour (24 means midnight). */
  to: number;
  factor: number;
  label: string;
}

export const PEAK_BANDS: PeakBand[] = [
  { from: 12, to: 14, factor: 0.55, label: "Lunch rush" },
  { from: 19, to: 22, factor: 0.95, label: "Dinner rush" },
  { from: 22, to: 24, factor: 0.4, label: "Late-night demand" },
  { from: 0, to: 1, factor: 0.4, label: "Late-night demand" },
];

/** 0 (quiet) … 1 (peak). */
export function peakFactor(hour: number): number {
  const band = PEAK_BANDS.find((entry) => hour >= entry.from && hour < entry.to);
  return band?.factor ?? 0;
}

export function peakLabel(hour: number): string | undefined {
  return PEAK_BANDS.find((entry) => hour >= entry.from && hour < entry.to)?.label;
}

export function hourLabel(hour: number): string {
  const suffix = hour < 12 ? "am" : "pm";
  const display = hour % 12 === 0 ? 12 : hour % 12;
  return `${display}${suffix}`;
}
