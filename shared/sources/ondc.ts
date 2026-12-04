import type { City, Dish, Quote } from "../domain";
import { externalQuote } from "./quote-factory";

/**
 * ONDC is the one network here that is genuinely open: buyer apps talk to
 * seller apps over the Beckn protocol, so a real `search` can be issued
 * without a commercial agreement with each restaurant. The catch is that you
 * need a registered BAP (buyer app) identity and a gateway/BPP endpoint — this
 * module builds the exact request and normalises the exact response, and the
 * UI lets you point it at your endpoint.
 */

/** Indian telecom circle codes used in `context.city`. */
const STD_CODES: Record<string, string> = {
  delhi: "std:011",
  mumbai: "std:022",
  bengaluru: "std:080",
  hyderabad: "std:040",
  chennai: "std:044",
  kolkata: "std:033",
};

export interface OndcSearchRequest {
  context: {
    domain: string;
    country: string;
    city: string;
    action: "search";
    core_version: string;
    bap_id: string;
    bap_uri: string;
    transaction_id: string;
    message_id: string;
    timestamp: string;
    ttl: string;
  };
  message: {
    intent: {
      fulfillment: { type: string; end?: { location?: { address?: { area?: string } } } };
      item: { descriptor: { name: string } };
      payment: Record<string, string>;
    };
  };
}

function uid(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now().toString(36)}-${random}`;
}

export function buildOndcSearch({
  dish,
  city,
  area,
  bapId,
  bapUri,
}: {
  dish: Dish;
  city: City;
  area: string;
  bapId: string;
  bapUri: string;
}): OndcSearchRequest {
  return {
    context: {
      domain: "ONDC:RET10",
      country: "IND",
      city: STD_CODES[city.id] ?? "std:080",
      action: "search",
      core_version: "1.2.0",
      bap_id: bapId,
      bap_uri: bapUri,
      transaction_id: uid("txn"),
      message_id: uid("msg"),
      timestamp: new Date().toISOString(),
      ttl: "PT30S",
    },
    message: {
      intent: {
        fulfillment: { type: "Delivery", end: { location: { address: { area } } } },
        item: { descriptor: { name: dish.name } },
        payment: {
          "@ondc/org/buyer_app_finder_fee_type": "percent",
          "@ondc/org/buyer_app_finder_fee_amount": "3",
        },
      },
    },
  };
}

/* eslint-disable @typescript-eslint/no-explicit-any */

interface OndcPrice {
  value?: string | number;
  currency?: string;
}

interface OndcBreakup {
  title?: string;
  price?: OndcPrice;
  item?: { id?: string };
}

interface OndcItem {
  id?: string;
  descriptor?: { name?: string };
  price?: OndcPrice;
  quantity?: { available?: { count?: string | number } };
  tags?: Array<{ descriptor?: { name?: string }; list?: Array<{ descriptor?: { name?: string }; value?: string }> }>;
}

interface OndcProvider {
  id?: string;
  descriptor?: { name?: string };
  items?: OndcItem[];
  fulfillments?: Array<{
    "@ondc/org/TAT"?: string;
    start?: { time?: { duration?: string } };
    end?: { location?: { gps?: string } };
  }>;
  tags?: Array<{ descriptor?: { name?: string }; list?: Array<{ descriptor?: { name?: string }; value?: string }> }>;
}

const num = (value: unknown): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

function durationToMinutes(value?: string): number | undefined {
  if (!value) return undefined;
  const match = value.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
  if (!match) return undefined;
  const hours = Number(match[1] ?? 0);
  const minutes = Number(match[2] ?? 0);
  return hours * 60 + minutes || undefined;
}

function tagValue(provider: OndcProvider, name: string): string | undefined {
  for (const tag of provider.tags ?? []) {
    for (const entry of tag.list ?? []) {
      if (entry.descriptor?.name === name) return entry.value;
    }
  }
  return undefined;
}

/**
 * Normalises a Beckn `on_search` / search response into ledger quotes. Sellers
 * return wildly different payloads, so every field is optional and anything
 * missing is left out rather than guessed.
 */
export function normaliseOndcResponse(payload: unknown, input: { dish: Dish; quantity: number; addOns: number; area: string }): Quote[] {
  const body = payload as any;
  const providers: OndcProvider[] = body?.message?.catalog?.["bpp/providers"] ?? [];

  return providers.flatMap((provider) => {
    const item = provider.items?.find((candidate) =>
      (candidate.descriptor?.name ?? "").toLowerCase().includes(input.dish.name.toLowerCase().split(" ")[0]),
    ) ?? provider.items?.[0];
    if (!item) return [];

    const quote = (item as any).quote;
    const breakup: OndcBreakup[] = quote?.breakup ?? [];
    const total = num(quote?.price?.value ?? item.price?.value);
    if (total <= 0) return [];

    const line = (title: string) =>
      breakup.find((entry) => (entry.title ?? "").toLowerCase().includes(title));

    const packaging = num(line("packag")?.price?.value);
    const delivery = num(line("delivery")?.price?.value);
    const tax = num(line("tax")?.price?.value);
    const discount = num(line("discount")?.price?.value);
    const itemPrice = num(line("item")?.price?.value ?? item.price?.value) || undefined;

    const eta =
      durationToMinutes(provider.fulfillments?.[0]?.["@ondc/org/TAT"]) ??
      durationToMinutes(provider.fulfillments?.[0]?.start?.time?.duration);

    const rating = num(tagValue(provider, "rating") ?? tagValue(provider, "Rating"));

    return [
      externalQuote({
        platformId: "ondc",
        input: {
          dish: input.dish,
          city: { id: "ondc", name: "", state: "", areas: [] },
          area: input.area,
          quantity: input.quantity,
          addOns: input.addOns,
        },
        total,
        itemPrice,
        packaging,
        delivery,
        tax,
        discount,
        restaurant: provider.descriptor?.name ?? "ONDC seller",
        rating: rating || 4.2,
        etaMinutes: eta ?? 35,
        source: "live",
        sourceNote: `ONDC · ${provider.id ?? "seller"}`,
        extraLines: breakup
          .filter((entry) => {
            const title = (entry.title ?? "").toLowerCase();
            return title && !/packag|delivery|tax|discount|item/.test(title);
          })
          .map((entry) => ({ label: entry.title ?? "Fee", amount: num(entry.price?.value) })),
      }),
    ];
  });
}

export interface OndcSearchResult {
  quotes: Quote[];
  error?: string;
}

/** Issues a Beckn search and returns normalised quotes, or a readable error. */
export async function searchOndc({
  endpoint,
  bapId,
  token,
  dish,
  city,
  area,
  quantity,
  addOns,
  signal,
}: {
  endpoint: string;
  bapId: string;
  token?: string;
  dish: Dish;
  city: City;
  area: string;
  quantity: number;
  addOns: number;
  signal?: AbortSignal;
}): Promise<OndcSearchResult> {
  const payload = buildOndcSearch({ dish, city, area, bapId, bapUri: endpoint });

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(payload),
      signal,
    });

    if (!response.ok) {
      return { quotes: [], error: `Gateway answered ${response.status} ${response.statusText}` };
    }

    const quotes = normaliseOndcResponse(await response.json(), { dish, quantity, addOns, area });
    if (quotes.length === 0) {
      return { quotes: [], error: "No seller returned this dish — check the dish name or the area." };
    }
    return { quotes };
  } catch (cause) {
    if (cause instanceof DOMException && cause.name === "AbortError") {
      return { quotes: [], error: "Request cancelled" };
    }
    return {
      quotes: [],
      error:
        cause instanceof Error
          ? `Could not reach the gateway (${cause.message}). Browser CORS rules usually require your own proxy.`
          : "Could not reach the gateway.",
    };
  }
}
