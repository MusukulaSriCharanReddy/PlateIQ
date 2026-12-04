import { describe, expect, it } from "vitest";
import { getCity } from "../catalogue/cities";
import { getDish } from "../catalogue/dishes";
import { PLATFORMS } from "../catalogue/platforms";
import { compare } from "../providers";
import { hourlyCurve, bestWindow } from "./time";
import { peakFactor } from "./peaks";
import { exploreCart, bestCart, nextUnlock } from "./cart";
import { splitComparison } from "./split";
import { confidence, isPlausible, median, summariseReports, type PriceReport } from "./reports";
import { restaurantDirectory, restaurantSlug } from "./restaurant";
import { orderLink, withAttribution } from "../catalogue/links";
import { sponsoredFor } from "../catalogue/sponsor";

const dish = getDish("chicken-biryani")!;
const city = getCity("hyderabad")!;
const input = { dish, city, area: city.areas[0], quantity: 1, addOns: 0 };

describe("time-of-day pricing", () => {
  it("surges at lunch and dinner, not at 4am", () => {
    expect(peakFactor(13)).toBeGreaterThan(0);
    expect(peakFactor(20)).toBeGreaterThan(peakFactor(13));
    expect(peakFactor(4)).toBe(0);
  });

  it("produces 24 points and a cheapest window at or below now", () => {
    const curve = hourlyCurve(input);
    expect(curve).toHaveLength(24);
    const best = bestWindow(curve, 20);
    expect(best.total).toBeLessThanOrEqual(curve[20].total);
    expect(best.saving).toBeGreaterThanOrEqual(0);
  });

  it("is cheaper off-peak than at dinner on every platform", () => {
    const quiet = compare({ ...input, hour: 4 });
    const dinner = compare({ ...input, hour: 20 });
    for (const quote of quiet.quotes) {
      const dinnerQuote = dinner.quotes.find((entry) => entry.platformId === quote.platformId)!;
      expect(dinnerQuote.total).toBeGreaterThanOrEqual(quote.total);
    }
  });
});

describe("deal stack", () => {
  it("never recommends a cart more expensive than the best point", () => {
    const result = exploreCart(input, "swiggy");
    expect(result.best.total).toBeLessThanOrEqual(result.current.total);
    expect(result.best.total).toBe(Math.min(...result.points.map((point) => point.total)));
  });

  it("returns the cheapest platform ladder overall", () => {
    const best = bestCart(input);
    const each = PLATFORMS.map((platform) => exploreCart(input, platform.id).best.total);
    expect(best.result.best.total).toBe(Math.min(...each));
  });

  it("reports a next tier above the current cart, if one exists", () => {
    const unlock = nextUnlock("zomato", 120);
    expect(unlock?.minOrder).toBeGreaterThan(120);
    expect(unlock?.gap).toBe(unlock!.minOrder - 120);
  });
});

describe("split bill", () => {
  const comparison = compare(input);

  it("splits the bill evenly across heads", () => {
    const split = splitComparison(comparison, 3);
    expect(split.rows).toHaveLength(comparison.quotes.length);
    for (const row of split.rows) {
      expect(row.perHead).toBe(Math.round(row.total / 3));
    }
  });

  it("uses the first-order coupon only when asked", () => {
    const plain = splitComparison(comparison, 2);
    const withCoupon = splitComparison(comparison, 2, { firstOrder: true });
    expect(withCoupon.best.total).toBeLessThanOrEqual(plain.best.total);
  });

  it("replaces the current coupon instead of stacking a second one", () => {
    const split = splitComparison(comparison, 2, { firstOrder: true });
    for (const row of split.rows) {
      // The biggest first-order flat coupon is ₹150, and GST adds 5% of it.
      expect(row.firstOrderSaving).toBeLessThanOrEqual(Math.round(150 * 1.05) + 1);
    }
  });
});

describe("crowd reports", () => {
  const report = (total: number, daysAgo: number): PriceReport => ({
    id: `${total}-${daysAgo}`,
    dishId: dish.id,
    cityId: city.id,
    area: city.areas[0],
    platformId: "zomato",
    total,
    at: new Date(Date.now() - daysAgo * 86_400_000).toISOString(),
  });

  it("takes the median of an odd and even set", () => {
    expect(median([100, 300, 200])).toBe(200);
    expect(median([100, 200, 300, 400])).toBe(250);
  });

  it("raises confidence with more fresh, agreeing reports", () => {
    expect(confidence([report(300, 40)])).toBe("low");
    expect(confidence([report(300, 1), report(302, 2), report(298, 3)])).toBe("high");
  });

  it("never treats seeded samples as high confidence", () => {
    const summaries = summariseReports([
      { ...report(300, 1), sample: true },
      { ...report(301, 1), sample: true },
      { ...report(302, 1), sample: true },
    ]);
    expect(summaries[0].confidence).toBe("low");
  });

  it("summarises per platform", () => {
    const summaries = summariseReports([report(300, 1), report(320, 2)]);
    expect(summaries).toHaveLength(1);
    expect(summaries[0].median).toBe(310);
    expect(summaries[0].count).toBe(2);
  });

  it("rejects implausible amounts", () => {
    expect(isPlausible(320, 300)).toBe(true);
    expect(isPlausible(900, 300)).toBe(false);
    expect(isPlausible(0, 300)).toBe(false);
  });
});

describe("restaurant board", () => {
  it("lists kitchens with their platform rows, cheapest first", () => {
    const entries = restaurantDirectory(input);
    expect(entries.length).toBeGreaterThan(0);
    expect(entries[0].cheapest.total).toBeLessThanOrEqual(entries.at(-1)!.cheapest.total);
    expect(entries[0].rows.length).toBeGreaterThan(0);
  });

  it("normalises slugs", () => {
    expect(restaurantSlug("Handi House (own app)")).toBe("handi-house");
  });
});

describe("links and sponsorship", () => {
  it("adds attribution to outbound order links", () => {
    const link = orderLink("swiggy", "Chicken Biryani", city);
    expect(link.href).toContain("utm_source=plateiq");
    expect(link.tracked).toBe(true);
    expect(withAttribution("https://example.com/a?x=1")).toContain("utm_campaign=price-compare");
  });

  it("never sponsors the winner", () => {
    const comparison = compare(input);
    for (const area of city.areas) {
      const sponsored = sponsoredFor(compare({ ...input, area }));
      if (sponsored) expect(sponsored.platformId).not.toBe(compare({ ...input, area }).winner.platformId);
    }
  });
});
