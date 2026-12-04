import type { Comparison, PlatformId, Quote } from "../domain";
import { firstOrderOffers } from "../catalogue/offers";
import { offerDiscount } from "./pricing";
import { rupees } from "../lib/rng";

export interface PlatformSplit {
  platformId: PlatformId;
  /** Bill when ordered on a normal account. */
  baseTotal: number;
  /** Bill when the new user in the group places the order. */
  firstOrderTotal: number;
  firstOrderSaving: number;
  /** Best available total for the group. */
  total: number;
  perHead: number;
  /** True when the first-order coupon is what makes this the best option. */
  usesFirstOrder: boolean;
}

export interface SplitResult {
  people: number;
  rows: PlatformSplit[];
  best: PlatformSplit;
  /** Cheapest per-head amount across platforms. */
  perHead: number;
}

function cartOf(quote: Quote): number {
  return quote.itemPrice * quote.quantity + quote.addOns;
}

/**
 * One coupon per order, so a first-order code *replaces* whatever discount the
 * quote already applied rather than stacking on top of it. GST is charged after
 * the discount, so swapping coupons moves the tax by 5% of the difference.
 */
function totalWithFirstOrder(quote: Quote): number {
  const cart = cartOf(quote);
  const flat = firstOrderOffers(quote.platformId)
    .filter((offer) => cart >= offer.minOrder)
    .reduce((max, offer) => Math.max(max, offerDiscount(offer, cart, 0)), 0);

  if (flat <= 0) return quote.total;

  const existing =
    quote.appliedOffer && quote.appliedOffer.kind !== "free-delivery"
      ? quote.appliedOffer.discount
      : 0;

  return Math.max(0, rupees(quote.total + existing * 1.05 - flat * 1.05));
}

export function splitComparison(
  comparison: Comparison,
  people: number,
  options: { firstOrder?: boolean } = {},
): SplitResult {
  const heads = Math.max(1, Math.min(6, Math.round(people)));

  const rows: PlatformSplit[] = comparison.quotes.map((quote) => {
    const baseTotal = quote.total;
    const firstOrderTotal = options.firstOrder ? totalWithFirstOrder(quote) : baseTotal;
    const total = Math.min(baseTotal, firstOrderTotal);
    return {
      platformId: quote.platformId,
      baseTotal,
      firstOrderTotal,
      firstOrderSaving: baseTotal - firstOrderTotal,
      total,
      perHead: Math.round(total / heads),
      usesFirstOrder: firstOrderTotal < baseTotal,
    };
  });

  const best = rows.reduce((lowest, row) => (row.total < lowest.total ? row : lowest));

  return { people: heads, rows, best, perHead: best.perHead };
}
