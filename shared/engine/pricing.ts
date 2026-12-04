import type {
  AppliedOffer,
  LineItem,
  Offer,
  PlatformId,
  Quote,
  QuoteInput,
  RejectedOffer,
} from "../domain";
import { between, pick, rupees, seeded } from "../lib/rng";
import { peakFactor, peakLabel } from "./peaks";

export const GST_FOOD = 0.05;
export const GST_DELIVERY = 0.18;

export interface PricingSpec {
  /** Multiplier applied to the dish's market price on this platform. */
  itemMultiplier: number;
  /** ± rupees of per-item variation so platforms do not move in lockstep. */
  itemJitter: number;
  packagingBase: number;
  packagingPerUnit: number;
  deliveryBase: number;
  deliveryJitter: number;
  freeDeliveryThreshold: number;
  /** Cloud kitchens and brand apps often ship free regardless of cart size. */
  alwaysFreeDelivery?: boolean;
  /** Maximum surge in rupees (0 disables surge entirely). */
  surgeMax: number;
  offers: Offer[];
}

export interface ProviderMeta {
  restaurant: string;
  rating: number;
  pureVeg: boolean;
  ratingCount: number;
  etaMinutes: number;
  distanceKm: number;
}

const SURGE_REASONS = [
  "Heavy rain in the area",
  "Peak-hour demand",
  "High demand right now",
  "Weekend dinner rush",
];

/** The cart value that coupons and free-delivery thresholds are measured against. */
export function cartValue(itemPrice: number, quantity: number, addOns: number): number {
  return itemPrice * quantity + addOns;
}

export function offerDiscount(offer: Offer, cart: number, delivery: number): number {
  if (cart < offer.minOrder) return 0;
  switch (offer.kind) {
    case "percent": {
      const raw = (cart * offer.value) / 100;
      const capped = offer.maxDiscount ? Math.min(raw, offer.maxDiscount) : raw;
      return rupees(Math.min(capped, cart));
    }
    case "flat":
      return rupees(Math.min(offer.value, cart));
    case "free-delivery":
      return delivery;
    default:
      return 0;
  }
}

interface BestOffer {
  applied?: AppliedOffer;
  rejected: RejectedOffer[];
}

function chooseBestOffer(offers: Offer[], cart: number, delivery: number): BestOffer {
  const evaluated = offers.map((offer) => {
    const discount = offerDiscount(offer, cart, delivery);
    let reason: string | null = null;
    if (cart < offer.minOrder) {
      reason = `Needs a ₹${offer.minOrder} cart — you're ₹${offer.minOrder - cart} short`;
    } else if (discount <= 0 && offer.kind === "free-delivery") {
      reason = "Delivery is already free";
    }
    return { offer, discount, reason };
  });

  const eligible = evaluated.filter((entry) => entry.reason === null && entry.discount > 0);
  const best = eligible.sort((a, b) => b.discount - a.discount)[0];

  const rejected: RejectedOffer[] = evaluated
    .filter((entry) => entry.offer.code !== best?.offer.code)
    .map((entry) => ({
      code: entry.offer.code,
      label: entry.offer.label,
      reason:
        entry.reason ??
        (best
          ? `Saves ₹${Math.max(entry.discount, 0)} less than ${best.offer.code}`
          : "No saving on this cart"),
    }));

  return {
    applied: best
      ? {
          code: best.offer.code,
          label: best.offer.label,
          discount: best.discount,
          requiresCoupon: best.offer.requiresCoupon,
          kind: best.offer.kind,
        }
      : undefined,
    rejected,
  };
}

export function buildQuote(
  platformId: PlatformId,
  spec: PricingSpec,
  input: QuoteInput,
  meta: ProviderMeta,
): Quote {
  const { dish, city, area, quantity, addOns } = input;
  const random = seeded(`${platformId}:${dish.id}:${city.id}:${area}`);

  const jitter = between(random, -spec.itemJitter, spec.itemJitter);
  const itemPrice = rupees(dish.basePrice * spec.itemMultiplier + jitter);
  const cart = cartValue(itemPrice, quantity, addOns);

  const packaging = rupees(spec.packagingBase + spec.packagingPerUnit * quantity);

  const deliveryRaw = spec.deliveryBase + between(random, 0, spec.deliveryJitter);
  const thresholdWaived = Boolean(spec.alwaysFreeDelivery) || cart >= spec.freeDeliveryThreshold;
  const deliveryBeforeOffers = thresholdWaived ? 0 : deliveryRaw;

  const surgeRoll = random();
  // With an hour supplied, surge is a function of demand at that hour rather
  // than a dice roll, so the hourly curve is stable and explainable.
  const timed = input.hour !== undefined;
  const timedFactor = timed ? peakFactor(input.hour as number) : 0;
  const surge = timed
    ? spec.surgeMax > 0 && timedFactor > 0
      ? rupees(spec.surgeMax * timedFactor)
      : 0
    : spec.surgeMax > 0 && surgeRoll > 0.55
      ? rupees(spec.surgeMax * (0.5 + random() * 0.5))
      : 0;
  const surgeReason = timed
    ? surge > 0
      ? peakLabel(input.hour as number)
      : undefined
    : surge > 0
      ? pick(random, SURGE_REASONS)
      : undefined;

  const { applied, rejected } = chooseBestOffer(spec.offers, cart, deliveryBeforeOffers);

  // A free-delivery coupon only ever waives a fee that is actually charged, so
  // it is applied to the delivery line rather than as a separate discount.
  const freeDeliveryApplied = applied?.kind === "free-delivery";
  const delivery = freeDeliveryApplied ? 0 : deliveryBeforeOffers;
  const foodDiscount = freeDeliveryApplied ? 0 : (applied?.discount ?? 0);

  // GST is charged on the taxable value *after* the offer, and never on a
  // delivery fee that is not collected.
  const tax = rupees(GST_FOOD * (cart - foodDiscount + packaging) + GST_DELIVERY * delivery);

  const subtotal = cart + packaging + delivery + surge + tax;
  const total = Math.max(subtotal - foodDiscount, 0);

  const deliveryNote = freeDeliveryApplied
    ? `Waived with ${applied?.code}`
    : thresholdWaived
      ? spec.alwaysFreeDelivery
        ? "Always free here"
        : `Waived over ₹${spec.freeDeliveryThreshold}`
      : undefined;

  const lineItems: LineItem[] = [
    { label: `Item × ${quantity}`, amount: itemPrice * quantity, note: `₹${itemPrice} each` },
  ];
  if (addOns > 0) lineItems.push({ label: "Other cart items", amount: addOns });
  lineItems.push({ label: "Packaging", amount: packaging });
  lineItems.push({ label: "Delivery", amount: delivery, note: deliveryNote });
  if (surge > 0) {
    lineItems.push({ label: "Rain / peak surcharge", amount: surge, note: surgeReason });
  }
  lineItems.push({ label: "GST (5% food · 18% delivery)", amount: tax });
  if (foodDiscount > 0) {
    lineItems.push({
      label: `Offer ${applied?.code}`,
      amount: -foodDiscount,
      note: applied?.label,
      muted: true,
    });
  }

  return {
    platformId,
    restaurant: meta.restaurant,
    area,
    rating: meta.rating,
    pureVeg: meta.pureVeg,
    ratingCount: meta.ratingCount,
    etaMinutes: meta.etaMinutes,
    distanceKm: meta.distanceKm,
    itemPrice,
    quantity,
    addOns,
    packaging,
    delivery,
    deliveryWaived: delivery === 0,
    freeDeliveryThreshold: spec.freeDeliveryThreshold,
    surge,
    surgeReason,
    tax,
    discount: foodDiscount,
    subtotal,
    total,
    appliedOffer: applied,
    rejectedOffers: rejected,
    lineItems,
    score: 0,
    scoreParts: { price: 0, speed: 0, quality: 0, transparency: 0 },
  };
}
