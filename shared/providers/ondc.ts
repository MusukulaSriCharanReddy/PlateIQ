import type { PricingSpec } from "../engine/pricing";
import { OFFERS_BY_PLATFORM } from "../catalogue/offers";
import { createProvider } from "./base";

/**
 * ONDC: seller-direct pricing over the open network. Cheapest menu prices and
 * small local sellers, with slower and less predictable delivery.
 */
const SPEC: PricingSpec = {
  itemMultiplier: 0.96,
  itemJitter: 8,
  packagingBase: 8,
  packagingPerUnit: 5,
  deliveryBase: 22,
  deliveryJitter: 20,
  freeDeliveryThreshold: 349,
  surgeMax: 0,
  offers: OFFERS_BY_PLATFORM.ondc,
};

export const ondcProvider = createProvider("ondc", SPEC, [30, 55]);
