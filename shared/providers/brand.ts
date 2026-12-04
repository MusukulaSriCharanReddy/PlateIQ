import type { PricingSpec } from "../engine/pricing";
import { OFFERS_BY_PLATFORM } from "../catalogue/offers";
import { createProvider } from "./base";

/**
 * Brand direct: the chain's own app. Menu price equals the in-store price and
 * there is no aggregator commission, but the menu is one brand only.
 */
const SPEC: PricingSpec = {
  itemMultiplier: 1.0,
  itemJitter: 4,
  packagingBase: 0,
  packagingPerUnit: 5,
  deliveryBase: 35,
  deliveryJitter: 10,
  freeDeliveryThreshold: 399,
  surgeMax: 0,
  offers: OFFERS_BY_PLATFORM.brand,
};

export const brandProvider = createProvider("brand", SPEC, [25, 46]);
