import type { PricingSpec } from "../engine/pricing";
import { OFFERS_BY_PLATFORM } from "../catalogue/offers";
import { createProvider } from "./base";

/**
 * Zomato: the widest choice, the highest menu mark-up and the heaviest fee
 * stack. Swapping this adapter for a real API means replacing `fetchQuote`.
 */
const SPEC: PricingSpec = {
  itemMultiplier: 1.12,
  itemJitter: 12,
  packagingBase: 15,
  packagingPerUnit: 8,
  deliveryBase: 32,
  deliveryJitter: 16,
  freeDeliveryThreshold: 299,
  surgeMax: 30,
  offers: OFFERS_BY_PLATFORM.zomato,
};

export const zomatoProvider = createProvider("zomato", SPEC, [24, 45]);
