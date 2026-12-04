import type { Offer, PlatformId } from "../domain";

/**
 * Every coupon PlateIQ knows about, in one place. The provider adapters price
 * with these, and the deal-stack and split-bill engines read the same list so
 * a tier shown in the UI is exactly a tier the pricing engine can apply.
 */
export const OFFERS_BY_PLATFORM: Record<PlatformId, Offer[]> = {
  zomato: [
    { code: "ZOM50", label: "50% off up to ₹100", kind: "percent", value: 50, maxDiscount: 100, minOrder: 199, requiresCoupon: false },
    { code: "FLAT75", label: "Flat ₹75 off", kind: "flat", value: 75, minOrder: 399, requiresCoupon: false },
    { code: "NEW150", label: "₹150 off first order", kind: "flat", value: 150, minOrder: 499, requiresCoupon: true },
    { code: "FREEDEL", label: "Free delivery", kind: "free-delivery", value: 0, minOrder: 249, requiresCoupon: false },
  ],
  swiggy: [
    { code: "SWIGGYIT", label: "60% off up to ₹120", kind: "percent", value: 60, maxDiscount: 120, minOrder: 249, requiresCoupon: false },
    { code: "FLAT100", label: "Flat ₹100 off", kind: "flat", value: 100, minOrder: 449, requiresCoupon: false },
    { code: "TRYNEW", label: "₹60 off new restaurants", kind: "flat", value: 60, minOrder: 199, requiresCoupon: true },
    { code: "FREEDEL", label: "Free delivery", kind: "free-delivery", value: 0, minOrder: 149, requiresCoupon: false },
  ],
  eatsure: [
    { code: "EAT20", label: "20% off up to ₹80", kind: "percent", value: 20, maxDiscount: 80, minOrder: 299, requiresCoupon: false },
    { code: "BIGBASKET", label: "₹120 off ₹599+", kind: "flat", value: 120, minOrder: 599, requiresCoupon: false },
    { code: "SURE10", label: "10% off up to ₹40", kind: "percent", value: 10, maxDiscount: 40, minOrder: 149, requiresCoupon: true },
  ],
  ondc: [
    { code: "ONDC10", label: "10% off up to ₹60", kind: "percent", value: 10, maxDiscount: 60, minOrder: 149, requiresCoupon: false },
    { code: "NETFREE", label: "Free delivery on ₹299+", kind: "free-delivery", value: 0, minOrder: 299, requiresCoupon: false },
    { code: "FIRST50", label: "₹50 off first order", kind: "flat", value: 50, minOrder: 249, requiresCoupon: true },
  ],
  brand: [
    { code: "DIRECT50", label: "₹50 off orders ₹299+", kind: "flat", value: 50, minOrder: 299, requiresCoupon: false },
    { code: "APP15", label: "15% off up to ₹90 on the app", kind: "percent", value: 15, maxDiscount: 90, minOrder: 399, requiresCoupon: false },
    { code: "FREESHIP", label: "Free delivery ₹399+", kind: "free-delivery", value: 0, minOrder: 399, requiresCoupon: false },
  ],
};

/** Flat coupons that only work on a customer's first order on that platform. */
export function firstOrderOffers(platformId: PlatformId): Offer[] {
  return OFFERS_BY_PLATFORM[platformId].filter(
    (offer) => offer.requiresCoupon && offer.kind === "flat",
  );
}

/** Every distinct minimum-order tier on a platform, ascending. */
export function offerTiers(platformId: PlatformId): number[] {
  return Array.from(new Set(OFFERS_BY_PLATFORM[platformId].map((offer) => offer.minOrder))).sort(
    (a, b) => a - b,
  );
}
