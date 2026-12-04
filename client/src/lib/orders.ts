import type { Comparison, PlatformId } from "@shared/domain";
import { compare } from "@shared/providers";
import { DISHES } from "@shared/catalogue/dishes";
import { CITIES } from "@shared/catalogue/cities";

const KEY = "plateiq.orders.v1";

export interface OrderLog {
  id: string;
  dishId: string;
  cityId: string;
  area: string;
  platformId: PlatformId;
  /** What you actually paid. */
  paid: number;
  /** Cheapest bill on the day. */
  cheapest: number;
  cheapestPlatformId: PlatformId;
  /** Most expensive bill on the day. */
  priciest: number;
  at: string;
  /** True for the demo rows written by "Try a sample month". */
  sample?: boolean;
}

export function loadOrders(): OrderLog[] {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function logOrder(comparison: Comparison, platformId: PlatformId): OrderLog {
  const quote = comparison.quotes.find((entry) => entry.platformId === platformId);
  const entry: OrderLog = {
    id: `${Date.now().toString(36)}-${platformId}`,
    dishId: comparison.dish.id,
    cityId: comparison.city.id,
    area: comparison.area,
    platformId,
    paid: quote?.total ?? comparison.winner.total,
    cheapest: comparison.winner.total,
    cheapestPlatformId: comparison.winner.platformId,
    priciest: comparison.priciest.total,
    at: new Date().toISOString(),
  };
  try {
    localStorage.setItem(KEY, JSON.stringify([entry, ...loadOrders()].slice(0, 200)));
  } catch {
    // Ignore storage failures.
  }
  return entry;
}

export function clearOrders() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Ignore.
  }
}

/**
 * Writes three illustrative orders (a fortnight, a week and a day ago) so a
 * first-time visitor can see what the receipt looks like. Each row is built
 * from the same pricing engine as a real comparison and marked `sample`, so the
 * UI never passes it off as real spending.
 */
export function logSampleOrders(now = new Date()): OrderLog[] {
  const picks = [
    { dish: DISHES[0], city: CITIES[0], daysAgo: 14, hour: 13, platform: 1 },
    { dish: DISHES[1] ?? DISHES[0], city: CITIES[0], daysAgo: 7, hour: 20, platform: 0 },
    { dish: DISHES[2] ?? DISHES[0], city: CITIES[1] ?? CITIES[0], daysAgo: 1, hour: 21, platform: 2 },
  ];

  const entries: OrderLog[] = picks.map((pick, index) => {
    const comparison = compare({
      dish: pick.dish,
      city: pick.city,
      area: pick.city.areas[0],
      quantity: 1,
      addOns: 0,
      hour: pick.hour,
    });
    const quote = comparison.quotes[pick.platform % comparison.quotes.length];
    const at = new Date(now);
    at.setDate(at.getDate() - pick.daysAgo);
    return {
      id: `sample-${index}-${at.getTime().toString(36)}`,
      dishId: comparison.dish.id,
      cityId: comparison.city.id,
      area: comparison.area,
      platformId: quote.platformId,
      paid: quote.total,
      cheapest: comparison.winner.total,
      cheapestPlatformId: comparison.winner.platformId,
      priciest: comparison.priciest.total,
      at: at.toISOString(),
      sample: true,
    };
  });

  try {
    localStorage.setItem(KEY, JSON.stringify([...entries, ...loadOrders()].slice(0, 200)));
  } catch {
    // Ignore storage failures.
  }
  return entries;
}

export interface MonthSummary {
  label: string;
  orders: number;
  spent: number;
  /** Rupees not spent by choosing a platform other than the priciest. */
  savedVsPriciest: number;
  /** Rupees left on the table versus the cheapest option on the day. */
  overpaid: number;
  /** Orders that were the cheapest choice. */
  cheapestChoices: number;
  /** Consecutive most-recent orders that were the cheapest choice. */
  streak: number;
}

export function monthSummary(orders: OrderLog[], now = new Date()): MonthSummary {
  const inMonth = orders.filter((order) => {
    const date = new Date(order.at);
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  });

  let streak = 0;
  for (const order of [...orders].sort((a, b) => b.at.localeCompare(a.at))) {
    if (order.paid <= order.cheapest + 1) streak += 1;
    else break;
  }

  return {
    label: now.toLocaleDateString("en-IN", { month: "long", year: "numeric" }),
    orders: inMonth.length,
    spent: inMonth.reduce((sum, order) => sum + order.paid, 0),
    savedVsPriciest: inMonth.reduce(
      (sum, order) => sum + Math.max(0, order.priciest - order.paid),
      0,
    ),
    overpaid: inMonth.reduce((sum, order) => sum + Math.max(0, order.paid - order.cheapest), 0),
    cheapestChoices: inMonth.filter((order) => order.paid <= order.cheapest + 1).length,
    streak,
  };
}
