const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const compact = new Intl.NumberFormat("en-IN", {
  notation: "compact",
  maximumFractionDigits: 1,
});

/** ₹1,234 */
export function formatRupees(value: number): string {
  return inr.format(Math.round(value)).replace(/^\u20b9\s?/, "₹");
}

/** Plain number for big display type: 1,234 */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(
    Math.round(value),
  );
}

/** 9.8K */
export function formatCompact(value: number): string {
  return compact.format(value);
}

export function formatEta(minutes: number): string {
  return `${minutes} min`;
}

export function pluralise(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}
