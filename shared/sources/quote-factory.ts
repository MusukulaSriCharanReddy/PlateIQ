import type { LineItem, PlatformId, Quote, QuoteInput, QuoteSource } from "../domain";
import { rupees } from "../lib/rng";

export interface ExternalQuoteInput {
  platformId: PlatformId;
  input: QuoteInput;
  /** Final payable amount, already inclusive of every fee and discount. */
  total: number;
  itemPrice?: number;
  packaging?: number;
  delivery?: number;
  tax?: number;
  discount?: number;
  restaurant: string;
  rating?: number;
  ratingCount?: number;
  etaMinutes?: number;
  distanceKm?: number;
  source: QuoteSource;
  sourceNote?: string;
  /** Extra descriptive lines from the upstream bill, e.g. ONDC quote breakups. */
  extraLines?: LineItem[];
}

/**
 * Builds a ledger-compatible quote from an amount we did not compute
 * ourselves. Unknown fee lines stay at zero rather than being invented, so a
 * live or hand-entered bill never shows numbers the source did not provide.
 */
export function externalQuote({
  platformId,
  input,
  total,
  itemPrice,
  packaging = 0,
  delivery = 0,
  tax = 0,
  discount = 0,
  restaurant,
  rating = 4.2,
  ratingCount = 1200,
  etaMinutes = 35,
  distanceKm = 3,
  source,
  sourceNote,
  extraLines = [],
}: ExternalQuoteInput): Quote {
  const quantity = Math.max(input.quantity, 1);
  const knownItem = itemPrice ?? Math.max(total + discount - packaging - delivery - tax, 0);
  const subtotal = knownItem + packaging + delivery + tax;

  const lineItems: LineItem[] = [
    { label: `Item × ${quantity}`, amount: knownItem },
    ...(input.addOns > 0 ? [{ label: "Other cart items", amount: input.addOns }] : []),
    ...(packaging > 0 ? [{ label: "Packaging", amount: packaging }] : []),
    ...(delivery > 0 ? [{ label: "Delivery", amount: delivery }] : []),
    ...extraLines,
    ...(tax > 0 ? [{ label: "GST", amount: tax }] : []),
    ...(discount > 0 ? [{ label: "Offer", amount: -discount, muted: true }] : []),
  ];

  return {
    platformId,
    restaurant,
    area: input.area,
    rating,
    ratingCount,
    pureVeg: input.dish.veg,
    etaMinutes,
    distanceKm,
    itemPrice: rupees(knownItem / quantity),
    quantity,
    addOns: input.addOns,
    packaging: rupees(packaging),
    delivery: rupees(delivery),
    deliveryWaived: delivery === 0,
    freeDeliveryThreshold: 0,
    surge: 0,
    tax: rupees(tax),
    discount: rupees(discount),
    subtotal: rupees(subtotal),
    total: rupees(total),
    rejectedOffers: [],
    lineItems,
    score: 0,
    scoreParts: { price: 0, speed: 0, quality: 0, transparency: 0 },
    source,
    sourceNote,
  };
}
