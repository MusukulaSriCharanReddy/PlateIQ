import type {
  Comparison,
  PlatformId,
  Quote,
  QuoteInput,
  SourceStatus,
} from "../domain";
import { applyScores, rankByCheapest } from "../engine/scoring";
import { compare } from "../providers";
import { searchOndc } from "./ondc";
import { externalQuote } from "./quote-factory";

export interface ManualQuote {
  /** Final payable amount, as shown in the app at checkout. */
  total: number;
  restaurant?: string;
  /** ISO timestamp of when the user checked. */
  at?: string;
}

export type ManualQuoteMap = Partial<Record<PlatformId, ManualQuote>>;

export interface LiveConfig {
  ondc?: {
    endpoint: string;
    bapId: string;
    token?: string;
  };
  manual?: ManualQuoteMap;
  /** Quotes already fetched from the network, keyed by platform. */
  liveQuotes?: Quote[];
}

export interface ResolveResult {
  comparison: Comparison;
  statuses: SourceStatus[];
  /** Non-fatal problems, e.g. the gateway timing out. */
  notices: string[];
}

function manualQuote(platformId: PlatformId, input: QuoteInput, entry: ManualQuote): Quote {
  const when = entry.at ? new Date(entry.at) : undefined;
  const age = when ? Math.max(0, Math.round((Date.now() - when.getTime()) / 60000)) : null;
  return externalQuote({
    platformId,
    input,
    total: entry.total,
    restaurant: entry.restaurant?.trim() || "Checked in the app",
    source: "manual",
    sourceNote:
      age === null ? "Entered by you" : age < 1 ? "Checked just now" : `Checked ${age} min ago`,
  });
}

function assemble(input: QuoteInput, quotes: Quote[]): Comparison {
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

/**
 * Merges every available source, in order of trust: hand-checked prices beat
 * live network prices, which beat the simulation. A platform with no better
 * data keeps its simulated quote, clearly labelled as such.
 */
export function mergeSources(
  input: QuoteInput,
  base: Comparison,
  config: LiveConfig = {},
): ResolveResult {
  const byId = new Map<PlatformId, Quote>(
    base.quotes.map((quote) => [quote.platformId, { ...quote, source: quote.source ?? "simulated" }]),
  );

  for (const quote of config.liveQuotes ?? []) {
    byId.set(quote.platformId, quote);
  }

  for (const [platformId, entry] of Object.entries(config.manual ?? {}) as Array<
    [PlatformId, ManualQuote]
  >) {
    if (entry && Number.isFinite(entry.total) && entry.total > 0) {
      byId.set(platformId, manualQuote(platformId, input, entry));
    }
  }

  const quotes = [...byId.values()];
  const comparison = assemble(input, quotes);

  const statuses: SourceStatus[] = quotes.map((quote) => ({
    platformId: quote.platformId,
    mode: quote.source ?? "simulated",
    note: quote.sourceNote,
  }));

  return { comparison, statuses, notices: [] };
}

/**
 * Fetches live quotes (if configured) and merges them with the simulation and
 * any hand-checked prices. Never throws for a failing gateway — it degrades to
 * simulated data and reports why.
 */
export async function resolveComparison(
  input: QuoteInput,
  config: LiveConfig = {},
  signal?: AbortSignal,
): Promise<ResolveResult> {
  const base = compare(input);
  const notices: string[] = [];
  let liveQuotes: Quote[] | undefined;

  if (config.ondc?.endpoint) {
    const result = await searchOndc({
      endpoint: config.ondc.endpoint,
      bapId: config.ondc.bapId || "plateiq-bap",
      token: config.ondc.token,
      dish: input.dish,
      city: input.city,
      area: input.area,
      quantity: input.quantity,
      addOns: input.addOns,
      signal,
    });

    if (result.error) {
      notices.push(`ONDC: ${result.error}`);
    } else if (result.quotes.length > 0) {
      // The network returns several sellers; keep the cheapest as ONDC's
      // representative price for this dish.
      liveQuotes = [[...result.quotes].sort((a, b) => a.total - b.total)[0]];
    }
  }

  const merged = mergeSources(input, base, { ...config, liveQuotes });
  return { ...merged, notices };
}
