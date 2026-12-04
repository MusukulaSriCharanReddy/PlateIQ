import type { Comparison, Quote } from "../domain";
import { seeded } from "../lib/rng";

/**
 * A single paid placement, chosen deterministically and *never* the winner.
 * It is rendered in its own labelled slot, so it cannot change the ranking,
 * the verdict or the savings figure.
 */
export function sponsoredFor(comparison: Comparison): Quote | undefined {
  const candidates = comparison.quotes.filter(
    (quote) => quote.platformId !== comparison.winner.platformId,
  );
  if (candidates.length === 0) return undefined;
  const random = seeded(
    `sponsor:${comparison.dish.id}:${comparison.city.id}:${comparison.area}`,
  );
  return candidates[Math.floor(random() * candidates.length)];
}
