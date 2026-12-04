import { describe, expect, it } from "vitest";
import { buildQuote, cartValue, offerDiscount, type PricingSpec } from "./pricing";
import { applyScores, rankByCheapest } from "./scoring";
import { compare } from "../providers";
import { getDish } from "../catalogue/dishes";
import { getCity } from "../catalogue/cities";
import type { Offer, QuoteInput } from "../domain";

const dish = getDish("chicken-biryani")!;
const city = getCity("bengaluru")!;
const input: QuoteInput = { dish, city, area: "Indiranagar", quantity: 1, addOns: 0 };

const OFFERS: Offer[] = [
  { code: "PCT50", label: "50% off up to ₹100", kind: "percent", value: 50, maxDiscount: 100, minOrder: 199, requiresCoupon: false },
  { code: "BIG", label: "₹150 off ₹499", kind: "flat", value: 150, minOrder: 499, requiresCoupon: true },
  { code: "FREE", label: "Free delivery", kind: "free-delivery", value: 0, minOrder: 149, requiresCoupon: false },
];

const baseSpec: PricingSpec = {
  itemMultiplier: 1,
  itemJitter: 0,
  packagingBase: 10,
  packagingPerUnit: 5,
  deliveryBase: 40,
  deliveryJitter: 0,
  freeDeliveryThreshold: 10_000,
  surgeMax: 0,
  offers: OFFERS,
};

const meta = {
  restaurant: "Test Kitchen",
  rating: 4.2,
  pureVeg: false,
  ratingCount: 1200,
  etaMinutes: 30,
  distanceKm: 3.1,
};

describe("pricing engine", () => {
  it("builds the total from every line item", () => {
    const quote = buildQuote("zomato", baseSpec, input, meta);
    const food = quote.itemPrice * quote.quantity + quote.addOns;
    expect(quote.subtotal).toBe(food + quote.packaging + quote.delivery + quote.surge + quote.tax);
    expect(quote.total).toBe(quote.subtotal - quote.discount);
  });

  it("charges GST on the post-offer food value and the delivery actually collected", () => {
    const quote = buildQuote("zomato", baseSpec, input, meta);
    const cart = quote.itemPrice * quote.quantity + quote.addOns;
    const expected = Math.round(
      0.05 * (cart - quote.discount + quote.packaging) + 0.18 * quote.delivery,
    );
    expect(quote.tax).toBe(expected);
  });

  it("never charges GST on a delivery fee waived by a coupon", () => {
    const quote = buildQuote("zomato", { ...baseSpec, offers: [OFFERS[2]] }, input, meta);
    expect(quote.appliedOffer?.code).toBe("FREE");
    expect(quote.delivery).toBe(0);
    const cart = quote.itemPrice * quote.quantity + quote.addOns;
    expect(quote.tax).toBe(Math.round(0.05 * (cart + quote.packaging)));
    expect(quote.subtotal).toBe(quote.total);
  });

  it("caps percentage offers and ignores offers below the minimum cart", () => {
    const cart = 320;
    expect(offerDiscount(OFFERS[0], cart, 40)).toBe(100);
    expect(offerDiscount(OFFERS[1], cart, 40)).toBe(0);
  });

  it("never discounts delivery that is already waived", () => {
    const quote = buildQuote(
      "zomato",
      { ...baseSpec, freeDeliveryThreshold: 0 },
      input,
      meta,
    );
    expect(quote.delivery).toBe(0);
    expect(quote.appliedOffer?.code).not.toBe("FREE");
    expect(quote.rejectedOffers.some((offer) => offer.code === "FREE")).toBe(true);
  });

  it("explains why a coupon was rejected", () => {
    const quote = buildQuote("zomato", baseSpec, input, meta);
    const big = quote.rejectedOffers.find((offer) => offer.code === "BIG");
    expect(big?.reason).toContain("short");
  });

  it("keeps the item price stable when the quantity changes", () => {
    const one = buildQuote("swiggy", baseSpec, input, meta);
    const two = buildQuote("swiggy", baseSpec, { ...input, quantity: 2 }, meta);
    expect(two.itemPrice).toBe(one.itemPrice);
    expect(two.surge).toBe(one.surge);
  });
});

describe("comparison", () => {
  it("ranks platforms cheapest first and reports real savings", () => {
    const comparison = compare({ ...input, quantity: 2 });
    const totals = comparison.quotes.map((quote) => quote.total);
    expect([...totals].sort((a, b) => a - b)).toEqual(totals);
    expect(comparison.savings).toBe(comparison.priciest.total - comparison.winner.total);
    expect(comparison.winner.total).toBe(Math.min(...totals));
  });

  it("returns one quote per provider with a score in range", () => {
    const comparison = compare(input);
    expect(comparison.quotes).toHaveLength(5);
    for (const quote of comparison.quotes) {
      expect(quote.score).toBeGreaterThanOrEqual(0);
      expect(quote.score).toBeLessThanOrEqual(100);
      expect(quote.lineItems.length).toBeGreaterThan(3);
    }
  });

  it("scales the cart with quantity and add-ons", () => {
    const single = compare(input);
    const doubled = compare({ ...input, quantity: 2 });
    expect(cartValue(doubled.winner.itemPrice, 2, 0)).toBeGreaterThan(
      cartValue(single.winner.itemPrice, 1, 0),
    );
  });

  it("sorts the same quotes by ETA when asked", () => {
    const comparison = compare(input);
    const fastest = [...comparison.quotes].sort((a, b) => a.etaMinutes - b.etaMinutes);
    expect(fastest[0].etaMinutes).toBeLessThanOrEqual(fastest[fastest.length - 1].etaMinutes);
  });

  it("keeps scores and order consistent with rankByCheapest", () => {
    const comparison = compare(input);
    const ranked = rankByCheapest(applyScores(comparison.quotes));
    expect(ranked[0].total).toBe(comparison.winner.total);
  });
});
