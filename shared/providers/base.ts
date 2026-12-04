import type { DishCategory, PlatformId, PlatformProvider, Quote, QuoteInput } from "../domain";
import { between, pick, seeded } from "../lib/rng";
import { buildQuote, type PricingSpec, type ProviderMeta } from "../engine/pricing";

/**
 * Kitchens by cuisine. A kitchen can appear on several platforms — which is
 * exactly how it works in India — so the restaurant board can show the same
 * kitchen priced side by side instead of five unrelated names.
 */
export const KITCHENS: Record<DishCategory, string[]> = {
  Biryani: ["Handi House", "Biryani Junction", "Nawabi Handi", "Dum Pukht Lane"],
  Pizza: ["Crust & Co.", "Wood-Fired Co.", "The Rolling Pin"],
  Burgers: ["Patty Palace", "Charcoal & Co.", "Crust & Co."],
  "South Indian": ["Dosa Dock", "Annapurna Tiffins", "Neighbourhood Tandoor"],
  "North Indian": [
    "Copper Pot",
    "Tandoor Theory",
    "Masala Mercantile",
    "Spice Route Kitchen",
    "The Curry Lab",
    "Ghar Ka Khana",
    "Mitti & Masala",
    "Shreeji Kitchen",
  ],
  Chinese: ["Wok This Way", "Rebel Bowl", "Saffron & Smoke"],
  "Street Food": ["Chaat Chowk", "Bombay Spice Co.", "Local Spice Corner"],
  Rolls: ["Roll Republic", "The Rolling Pin"],
};

/** Every kitchen name, used by the restaurant directory to list empty slots. */
export const RESTAURANTS: Record<PlatformId, string[]> = {
  zomato: Array.from(new Set(Object.values(KITCHENS).flat())),
  swiggy: Array.from(new Set(Object.values(KITCHENS).flat())),
  eatsure: Array.from(new Set(Object.values(KITCHENS).flat())),
  ondc: Array.from(new Set(Object.values(KITCHENS).flat())),
  brand: Array.from(new Set(Object.values(KITCHENS).flat())),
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
  // A burger brand never serves a dosa: the kitchen is chosen from the dish's
  // own cuisine, then the platform's seed decides which one.
  return pick(random, KITCHENS[input.dish.category]);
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
