import type { Offer } from "../domain";
import type { PricingSpec } from "../engine/pricing";
import { createProvider } from "./base";

/**
 * Swiggy: fastest ETAs and the steepest surge, but a lower menu mark-up than
 * Zomato and a lower free-delivery threshold.
 */
const OFFERS: Offer[] = [
  { code: "SWIGGYIT", label: "60% off up to ₹120", kind: "percent", value: 60, maxDiscount: 120, minOrder: 249, requiresCoupon: false },
  { code: "FLAT100", label: "Flat ₹100 off", kind: "flat", value: 100, minOrder: 449, requiresCoupon: false },
  { code: "TRYNEW", label: "₹60 off new restaurants", kind: "flat", value: 60, minOrder: 199, requiresCoupon: true },
  { code: "FREEDEL", label: "Free delivery", kind: "free-delivery", value: 0, minOrder: 149, requiresCoupon: false },
];

const SPEC: PricingSpec = {
  itemMultiplier: 1.08,
  itemJitter: 10,
  packagingBase: 12,
  packagingPerUnit: 7,
  deliveryBase: 28,
  deliveryJitter: 14,
  freeDeliveryThreshold: 249,
  surgeMax: 40,
  offers: OFFERS,
};

export const swiggyProvider = createProvider("swiggy", SPEC, [19, 38]);
