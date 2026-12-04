import type { Offer } from "../domain";
import type { PricingSpec } from "../engine/pricing";
import { createProvider } from "./base";

/**
 * EatSure: owned cloud kitchens. Delivery is always free and there is no
 * surge — but the menu is limited to the operator's own brands.
 */
const OFFERS: Offer[] = [
  { code: "EAT20", label: "20% off up to ₹80", kind: "percent", value: 20, maxDiscount: 80, minOrder: 299, requiresCoupon: false },
  { code: "BIGBASKET", label: "₹120 off ₹599+", kind: "flat", value: 120, minOrder: 599, requiresCoupon: false },
  { code: "SURE10", label: "10% off up to ₹40", kind: "percent", value: 10, maxDiscount: 40, minOrder: 149, requiresCoupon: true },
];

const SPEC: PricingSpec = {
  itemMultiplier: 1.04,
  itemJitter: 6,
  packagingBase: 10,
  packagingPerUnit: 6,
  deliveryBase: 0,
  deliveryJitter: 0,
  freeDeliveryThreshold: 0,
  alwaysFreeDelivery: true,
  surgeMax: 0,
  offers: OFFERS,
};

export const eatsureProvider = createProvider("eatsure", SPEC, [26, 42]);
