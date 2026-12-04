import type { Offer } from "../domain";
import type { PricingSpec } from "../engine/pricing";
import { createProvider } from "./base";

/**
 * ONDC: seller-direct pricing over the open network. Cheapest menu prices and
 * small local sellers, with slower and less predictable delivery.
 */
const OFFERS: Offer[] = [
  { code: "ONDC10", label: "10% off up to ₹60", kind: "percent", value: 10, maxDiscount: 60, minOrder: 149, requiresCoupon: false },
  { code: "NETFREE", label: "Free delivery on ₹299+", kind: "free-delivery", value: 0, minOrder: 299, requiresCoupon: false },
  { code: "FIRST50", label: "₹50 off first order", kind: "flat", value: 50, minOrder: 249, requiresCoupon: true },
];

const SPEC: PricingSpec = {
  itemMultiplier: 0.96,
  itemJitter: 8,
  packagingBase: 8,
  packagingPerUnit: 5,
  deliveryBase: 22,
  deliveryJitter: 20,
  freeDeliveryThreshold: 349,
  surgeMax: 0,
  offers: OFFERS,
};

export const ondcProvider = createProvider("ondc", SPEC, [30, 55]);
