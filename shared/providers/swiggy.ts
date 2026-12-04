import type { PricingSpec } from "../engine/pricing";
import { OFFERS_BY_PLATFORM } from "../catalogue/offers";
import { createProvider } from "./base";

/**
 * Swiggy: fastest ETAs and the steepest surge, but a lower menu mark-up than
 * Zomato and a lower free-delivery threshold.
 */
const SPEC: PricingSpec = {
  itemMultiplier: 1.08,
  itemJitter: 10,
  packagingBase: 12,
  packagingPerUnit: 7,
  deliveryBase: 28,
  deliveryJitter: 14,
  freeDeliveryThreshold: 249,
  surgeMax: 40,
  offers: OFFERS_BY_PLATFORM.swiggy,
};

export const swiggyProvider = createProvider("swiggy", SPEC, [19, 38]);
