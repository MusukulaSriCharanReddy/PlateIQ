import type { Filters, Quote } from "@shared/domain";

export const DEFAULT_FILTERS: Filters = {
  vegOnly: false,
  maxEta: null,
  freeDeliveryOnly: false,
  couponOnly: false,
  sort: "cheapest",
};

export function countActiveFilters(filters: Filters): number {
  return (
    (filters.vegOnly ? 1 : 0) +
    (filters.maxEta !== null ? 1 : 0) +
    (filters.freeDeliveryOnly ? 1 : 0) +
    (filters.couponOnly ? 1 : 0) +
    (filters.sort !== "cheapest" ? 1 : 0)
  );
}

export function applyFilters(quotes: Quote[], filters: Filters): Quote[] {
  const filtered = quotes.filter((quote) => {
    if (filters.vegOnly && !quote.pureVeg) return false;
    if (filters.maxEta !== null && quote.etaMinutes > filters.maxEta) return false;
    if (filters.freeDeliveryOnly && !quote.deliveryWaived) return false;
    if (filters.couponOnly && !quote.appliedOffer) return false;
    return true;
  });

  switch (filters.sort) {
    case "fastest":
      return [...filtered].sort((a, b) => a.etaMinutes - b.etaMinutes || a.total - b.total);
    case "value":
      return [...filtered].sort((a, b) => b.score - a.score || a.total - b.total);
    case "cheapest":
    default:
      return [...filtered].sort((a, b) => a.total - b.total || a.etaMinutes - b.etaMinutes);
  }
}

/** Cheapest quote in the filtered set, regardless of the current sort order. */
export function cheapestOf(quotes: Quote[]): Quote | undefined {
  return [...quotes].sort((a, b) => a.total - b.total || a.etaMinutes - b.etaMinutes)[0];
}
