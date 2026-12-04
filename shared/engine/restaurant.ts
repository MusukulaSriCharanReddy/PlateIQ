import type { PlatformId, Quote, QuoteInput } from "../domain";
import { PROVIDERS } from "../providers";
import { RESTAURANTS } from "../providers/base";

export interface RestaurantEntry {
  /** Normalised name, without the "(own app)" suffix. */
  name: string;
  slug: string;
  rows: { platformId: PlatformId; quote: Quote }[];
  cheapest: Quote;
  /** Platforms that carry this kitchen for the selected dish. */
  platforms: PlatformId[];
}

export function restaurantSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/\(own app\)/g, "")
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function normaliseRestaurant(name: string): string {
  return name.replace(/\s*\(own app\)\s*$/i, "").trim();
}

/** Every restaurant the simulation knows about, with its platform list. */
export function restaurantDirectory(input: QuoteInput): RestaurantEntry[] {
  const entries = new Map<string, RestaurantEntry>();

  for (const provider of PROVIDERS) {
    const quote = provider.quoteFor(input);
    const name = normaliseRestaurant(quote.restaurant);
    const slug = restaurantSlug(name);
    const existing = entries.get(slug) ?? {
      name,
      slug,
      rows: [],
      cheapest: quote,
      platforms: [],
    };
    existing.rows.push({ platformId: provider.id, quote });
    existing.platforms.push(provider.id);
    if (quote.total < existing.cheapest.total) existing.cheapest = quote;
    entries.set(slug, existing);
  }

  // Kitchens that exist in the city but were not the pick for this dish are
  // still real restaurants, so they are listed with no rows.
  for (const [platformId, names] of Object.entries(RESTAURANTS) as [PlatformId, string[]][]) {
    for (const raw of names) {
      const name = normaliseRestaurant(raw);
      const slug = restaurantSlug(name);
      if (entries.has(slug)) continue;
      entries.set(slug, {
        name,
        slug,
        rows: [],
        cheapest: undefined as unknown as Quote,
        platforms: [platformId],
      });
    }
  }

  return Array.from(entries.values())
    .filter((entry) => entry.rows.length > 0)
    .sort((a, b) => a.cheapest.total - b.cheapest.total);
}

export function findRestaurant(input: QuoteInput, slug: string): RestaurantEntry | undefined {
  return restaurantDirectory(input).find((entry) => entry.slug === slug);
}
