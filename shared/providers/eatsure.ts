import type { PricingSpec } from "../engine/pricing";
import { OFFERS_BY_PLATFORM } from "../catalogue/offers";
import { createProvider } from "./base";

/**
 * EatSure: owned cloud kitchens. Delivery is always free and there is no
 * surge — but the menu is limited to the operator's own brands.
 */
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
  offers: OFFERS_BY_PLATFORM.eatsure,
};

export const eatsureProvider = createProvider("eatsure", SPEC, [26, 42]);
