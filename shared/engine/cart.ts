import type { PlatformId, QuoteInput } from "../domain";
import { OFFERS_BY_PLATFORM, offerTiers } from "../catalogue/offers";
import { PROVIDERS } from "../providers";
import { offerDiscount } from "./pricing";

export interface StackPoint {
  /** Extra rupees added to the cart beyond the current items. */
  addOn: number;
  /** Food value the coupons are measured against. */
  cart: number;
  total: number;
  code?: string;
  discount: number;
}

export interface StackResult {
  platformId: PlatformId;
  points: StackPoint[];
  /** The add-on amount that produces the lowest final bill on this platform. */
  best: StackPoint;
  /** The bill as it stands right now. */
  current: StackPoint;
  /** best.total − current.total. Negative means adding food *lowers* the bill. */
  delta: number;
}

const providerFor = (platformId: PlatformId) => PROVIDERS.find((entry) => entry.id === platformId)!;

/**
 * Prices a ladder of "add a little more" carts. Indian coupons are full of
 * cliffs — ₹199, ₹249, ₹399, ₹449, ₹599 — and crossing one often saves more
 * than the extra item costs, so the cheapest bill is not always the smallest
 * cart.
 */
export function exploreCart(
  input: QuoteInput,
  platformId: PlatformId,
  maxAddOn = 220,
  step = 10,
): StackResult {
  const provider = providerFor(platformId);
  const points: StackPoint[] = [];

  for (let extra = 0; extra <= maxAddOn; extra += step) {
    const quote = provider.quoteFor({ ...input, addOns: input.addOns + extra });
    points.push({
      addOn: extra,
      cart: quote.itemPrice * quote.quantity + quote.addOns,
      total: quote.total,
      code: quote.appliedOffer?.code,
      discount: quote.appliedOffer?.discount ?? 0,
    });
  }

  const best = points.reduce((lowest, point) =>
    point.total < lowest.total || (point.total === lowest.total && point.addOn < lowest.addOn)
      ? point
      : lowest,
  );

  const current = points[0];

  return { platformId, points, best, current, delta: best.total - current.total };
}

export interface CartRecommendation {
  platformId: PlatformId;
  result: StackResult;
}

/** Runs the ladder on every platform and returns the cheapest achievable bill. */
export function bestCart(input: QuoteInput, maxAddOn = 220): CartRecommendation {
  const results = PROVIDERS.map((provider) => exploreCart(input, provider.id, maxAddOn));
  const best = results.reduce((lowest, entry) =>
    entry.best.total < lowest.best.total ? entry : lowest,
  );
  return { platformId: best.platformId, result: best };
}

export interface TierUnlock {
  code: string;
  minOrder: number;
  /** Rupees still needed to reach the tier. */
  gap: number;
  /** Rupees the coupon would take off at the tier. */
  discount: number;
  /** Net effect of adding `gap` of food: positive means you spend more. */
  net: number;
}

/** The next coupon tier above the current cart, with its real net cost. */
export function nextUnlock(platformId: PlatformId, cart: number): TierUnlock | null {
  const tiers = offerTiers(platformId).filter((tier) => tier > cart);
  if (tiers.length === 0) return null;
  const minOrder = tiers[0];

  let best: TierUnlock | null = null;
  for (const offer of OFFERS_BY_PLATFORM[platformId]) {
    if (offer.minOrder !== minOrder) continue;
    const discount = offerDiscount(offer, minOrder, 0);
    // A flat discount also lowers the 5% GST charged on food.
    const net = minOrder - cart - discount * 1.05;
    if (!best || net < best.net) {
      best = { code: offer.code, minOrder, gap: minOrder - cart, discount, net: Math.round(net) };
    }
  }
  return best;
}
