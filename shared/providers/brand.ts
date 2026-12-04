import type { Offer } from "../domain";
import type { PricingSpec } from "../engine/pricing";
import { createProvider } from "./base";

/**
 * Brand direct: the chain's own app. Menu price equals the in-store price and
 * there is no aggregator commission, but the menu is one brand only.
 */
const OFFERS: Offer[] = [
  { code: "DIRECT50", label: "₹50 off orders ₹299+", kind: "flat", value: 50, minOrder: 299, requiresCoupon: false },
  { code: "APP15", label: "15% off up to ₹90 on the app", kind: "percent", value: 15, maxDiscount: 90, minOrder: 399, requiresCoupon: false },
  { code: "FREESHIP", label: "Free delivery ₹399+", kind: "free-delivery", value: 0, minOrder: 399, requiresCoupon: false },
];

const SPEC: PricingSpec = {
  itemMultiplier: 1.0,
  itemJitter: 4,
  packagingBase: 0,
  packagingPerUnit: 5,
  deliveryBase: 35,
  deliveryJitter: 10,
  freeDeliveryThreshold: 399,
  surgeMax: 0,
  offers: OFFERS,
};

export const brandProvider = createProvider("brand", SPEC, [25, 46]);
