import type { DishCategory, PlatformId, PlatformProvider, Quote, QuoteInput } from "../domain";
import { between, pick, seeded } from "../lib/rng";
import { buildQuote, type PricingSpec, type ProviderMeta } from "../engine/pricing";

export const RESTAURANTS: Record<PlatformId, string[]> = {
  zomato: [
    "Dum Pukht Lane",
    "Tandoor Theory",
    "The Curry Lab",
    "Copper Pot Kitchen",
    "Bombay Spice Co.",
    "Saffron & Smoke",
  ],
  swiggy: [
    "Nawabi Handi",
    "Spice Route Kitchen",
    "The Rolling Pin",
    "Biryani Junction",
    "Charcoal & Co.",
    "Masala Mercantile",
  ],
  eatsure: [
    "Rebel Bowl",
    "Wood-Fired Co.",
    "Handi House",
    "Dosa Dock",
    "Wok This Way",
    "Patty Palace",
  ],
  ondc: [
    "Ghar Ka Khana",
    "Annapurna Tiffins",
    "Local Spice Corner",
    "Shreeji Kitchen",
    "Mitti & Masala",
    "Neighbourhood Tandoor",
  ],
  brand: [
    "Crust & Co.",
    "Patty Palace",
    "Handi House",
    "Dosa Dock",
    "Copper Pot",
    "Wok This Way",
    "Chaat Chowk",
    "Roll Republic",
  ],
};

const BRAND_BY_CATEGORY: Record<DishCategory, string> = {
  Biryani: "Handi House",
  Pizza: "Crust & Co.",
  Burgers: "Patty Palace",
  "South Indian": "Dosa Dock",
  "North Indian": "Copper Pot",
  Chinese: "Wok This Way",
  "Street Food": "Chaat Chowk",
  Rolls: "Roll Republic",
};

function restaurantFor(platformId: PlatformId, input: QuoteInput): string {
  if (platformId === "brand") {
    return `${BRAND_BY_CATEGORY[input.dish.category]} (own app)`;
  }
  const random = seeded(`name:${platformId}:${input.dish.id}:${input.city.id}`);
  return pick(random, RESTAURANTS[platformId]);
}

export function metaFor(
  platformId: PlatformId,
  input: QuoteInput,
  etaRange: [number, number],
): ProviderMeta {
  const random = seeded(`meta:${platformId}:${input.dish.id}:${input.city.id}:${input.area}`);
  return {
    restaurant: restaurantFor(platformId, input),
    // Only a vegetarian dish can come from a pure-veg kitchen.
    pureVeg: input.dish.veg && seeded(`veg:${platformId}:${input.dish.id}:${input.city.id}`)() > 0.35,
    rating: Number((3.9 + random() * 0.8).toFixed(1)),
    ratingCount: between(random, 480, 9800),
    etaMinutes: between(random, etaRange[0], etaRange[1]),
    distanceKm: Number((1.1 + random() * 5.6).toFixed(1)),
  };
}

export interface SyncProvider extends PlatformProvider {
  quoteFor(input: QuoteInput): Quote;
}

/**
 * Builds a provider from a pricing spec. `quoteFor` is the synchronous path the
 * comparison board uses for live recalculation; `fetchQuote` is the async
 * contract a real HTTP client would implement.
 */
export function createProvider(
  id: PlatformId,
  spec: PricingSpec,
  etaRange: [number, number],
): SyncProvider {
  const quoteFor = (input: QuoteInput) => buildQuote(id, spec, input, metaFor(id, input, etaRange));
  return {
    id,
    quoteFor,
    async fetchQuote(input: QuoteInput) {
      return quoteFor(input);
    },
  };
}
