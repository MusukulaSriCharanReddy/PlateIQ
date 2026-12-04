import { describe, expect, it } from "vitest";
import { compare } from "../providers";
import { mergeSources } from "./index";
import { buildOndcSearch, normaliseOndcResponse } from "./ondc";
import { getDish } from "../catalogue/dishes";
import { getCity } from "../catalogue/cities";
import { externalQuote } from "./quote-factory";

const dish = getDish("chicken-biryani")!;
const city = getCity("bengaluru")!;
const input = { dish, city, area: city.areas[0], quantity: 1, addOns: 0 };

describe("ONDC adapter", () => {
  it("builds a Beckn search with the right domain and telecom circle", () => {
    const request = buildOndcSearch({ dish, city, area: "Indiranagar", bapId: "bap.test", bapUri: "https://bap.test" });
    expect(request.context.domain).toBe("ONDC:RET10");
    expect(request.context.city).toBe("std:080");
    expect(request.context.action).toBe("search");
    expect(request.message.intent.item.descriptor.name).toBe(dish.name);
    expect(request.message.intent.fulfillment.type).toBe("Delivery");
    expect(request.context.transaction_id).toMatch(/^txn-/);
  });

  it("normalises an on_search payload into a ledger quote", () => {
    const payload = {
      message: {
        catalog: {
          "bpp/providers": [
            {
              id: "seller-1",
              descriptor: { name: "Meghana Foods" },
              fulfillments: [{ "@ondc/org/TAT": "PT38M" }],
              items: [
                {
                  id: "item-1",
                  descriptor: { name: "Hyderabadi Chicken Biryani" },
                  price: { value: "349", currency: "INR" },
                  quote: {
                    price: { value: "423" },
                    breakup: [
                      { title: "Item price", price: { value: "349" } },
                      { title: "Packaging charges", price: { value: "20" } },
                      { title: "Delivery charges", price: { value: "39" } },
                      { title: "Tax", price: { value: "15" } },
                    ],
                  },
                },
              ],
            },
          ],
        },
      },
    };

    const quotes = normaliseOndcResponse(payload, { dish, quantity: 1, addOns: 0, area: "Indiranagar" });
    expect(quotes).toHaveLength(1);
    expect(quotes[0].platformId).toBe("ondc");
    expect(quotes[0].total).toBe(423);
    expect(quotes[0].delivery).toBe(39);
    expect(quotes[0].packaging).toBe(20);
    expect(quotes[0].source).toBe("live");
    expect(quotes[0].restaurant).toBe("Meghana Foods");
    expect(quotes[0].etaMinutes).toBe(38);
  });

  it("ignores sellers with no usable price", () => {
    const payload = { message: { catalog: { "bpp/providers": [{ id: "x", items: [{ descriptor: { name: dish.name } }] }] } } };
    expect(normaliseOndcResponse(payload, { dish, quantity: 1, addOns: 0, area: "Indiranagar" })).toEqual([]);
  });
});

describe("source merging", () => {
  const base = compare(input);

  it("labels every simulated quote", () => {
    const merged = mergeSources(input, base);
    expect(merged.comparison.quotes.every((quote) => quote.source === "simulated")).toBe(true);
    expect(merged.statuses).toHaveLength(base.quotes.length);
  });

  it("lets a hand-checked price override the simulation", () => {
    const merged = mergeSources(input, base, { manual: { zomato: { total: 199 } } });
    const zomato = merged.comparison.quotes.find((quote) => quote.platformId === "zomato")!;
    expect(zomato.total).toBe(199);
    expect(zomato.source).toBe("manual");
    expect(merged.comparison.winner.total).toBeLessThanOrEqual(199);
  });

  it("ranks a live quote against the simulation and beats it when cheaper", () => {
    const live = externalQuote({
      platformId: "ondc",
      input,
      total: 120,
      restaurant: "Live seller",
      source: "live",
    });
    const merged = mergeSources(input, base, { liveQuotes: [live] });
    expect(merged.comparison.winner.platformId).toBe("ondc");
    expect(merged.comparison.winner.source).toBe("live");
  });

  it("prefers a checked price over a live one for the same platform", () => {
    const live = externalQuote({ platformId: "ondc", input, total: 300, source: "live", restaurant: "Live" });
    const merged = mergeSources(input, base, { liveQuotes: [live], manual: { ondc: { total: 250 } } });
    const ondc = merged.comparison.quotes.find((quote) => quote.platformId === "ondc")!;
    expect(ondc.total).toBe(250);
    expect(ondc.source).toBe("manual");
  });
});
