import type { Comparison, PlatformId } from "@shared/domain";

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
