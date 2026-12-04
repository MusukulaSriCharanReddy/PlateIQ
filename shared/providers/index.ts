import type { Comparison, PlatformId, Quote, QuoteInput } from "../domain";
import { applyScores, rankByCheapest } from "../engine/scoring";
import type { SyncProvider } from "./base";
import { brandProvider } from "./brand";
import { eatsureProvider } from "./eatsure";
import { ondcProvider } from "./ondc";
import { swiggyProvider } from "./swiggy";
import { zomatoProvider } from "./zomato";

/**
 * Every platform is a separate adapter. To go live, replace a provider's
 * `fetchQuote` with a real client — the comparison, scoring and UI do not
 * change.
 */
export const PROVIDERS: SyncProvider[] = [
  zomatoProvider,
  swiggyProvider,
  eatsureProvider,
  ondcProvider,
  brandProvider,
];

export interface ComparisonResult {
  comparison: Comparison;
  failures: PlatformId[];
}

export function assemble(input: QuoteInput, quotes: Quote[]): Comparison {
  const scored = rankByCheapest(applyScores(quotes));
  const winner = scored[0];
  const priciest = scored[scored.length - 1];
  const savings = priciest.total - winner.total;

  return {
    dish: input.dish,
    city: input.city,
    area: input.area,
    quotes: scored,
    winner,
    priciest,
    savings,
    savingsPerItem: input.quantity > 0 ? savings / input.quantity : savings,
    generatedAt: new Date().toISOString(),
  };
}

/** Synchronous comparison used for live recalculation in the calculator. */
export function compare(input: QuoteInput): Comparison {
  const quotes = PROVIDERS.map((provider) => provider.quoteFor(input));
  return assemble(input, quotes);
}

/** Async fan-out: tolerates individual platform failures. */
export async function compareQuotes(input: QuoteInput): Promise<ComparisonResult> {
  const settled = await Promise.allSettled(
    PROVIDERS.map((provider) => provider.fetchQuote(input)),
  );

  const quotes: Quote[] = [];
  const failures: PlatformId[] = [];

  settled.forEach((result, index) => {
    if (result.status === "fulfilled") {
      quotes.push(result.value);
    } else {
      failures.push(PROVIDERS[index].id);
      console.warn(`[provider:${PROVIDERS[index].id}]`, result.reason);
    }
  });

  if (quotes.length === 0) {
    throw new Error("No platform returned a price for this dish.");
  }

  return { comparison: assemble(input, quotes), failures };
}
