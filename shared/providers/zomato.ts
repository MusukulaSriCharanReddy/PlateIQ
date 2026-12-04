import type { Offer } from "../domain";
import type { PricingSpec } from "../engine/pricing";
import { createProvider } from "./base";

/**
 * Zomato: the widest choice, the highest menu mark-up and the heaviest fee
 * stack. Swapping this adapter for a real API means replacing `fetchQuote`.
 */
const OFFERS: Offer[] = [
  { code: "ZOM50", label: "50% off up to ₹100", kind: "percent", value: 50, maxDiscount: 100, minOrder: 199, requiresCoupon: false },
  { code: "FLAT75", label: "Flat ₹75 off", kind: "flat", value: 75, minOrder: 399, requiresCoupon: false },
  { code: "NEW150", label: "₹150 off first order", kind: "flat", value: 150, minOrder: 499, requiresCoupon: true },
  { code: "FREEDEL", label: "Free delivery", kind: "free-delivery", value: 0, minOrder: 249, requiresCoupon: false },
];

const SPEC: PricingSpec = {
  itemMultiplier: 1.12,
  itemJitter: 12,
  packagingBase: 15,
  packagingPerUnit: 8,
  deliveryBase: 32,
  deliveryJitter: 16,
  freeDeliveryThreshold: 299,
  surgeMax: 30,
  offers: OFFERS,
};

export const zomatoProvider = createProvider("zomato", SPEC, [24, 45]);
