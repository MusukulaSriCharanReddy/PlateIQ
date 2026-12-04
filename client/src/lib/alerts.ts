import { compare } from "@shared/providers";
import { getDish } from "@shared/catalogue/dishes";
import { getCity } from "@shared/catalogue/cities";
import { loadWatches, type Watch } from "./watchlist";

const KEY = "plateiq.alerts.v1";

export function alertsSupported(): boolean {
  return typeof window !== "undefined" && "Notification" in window;
}

export function alertPermission(): NotificationPermission | "unsupported" {
  return alertsSupported() ? Notification.permission : "unsupported";
}

export async function requestAlertPermission(): Promise<boolean> {
  if (!alertsSupported()) return false;
  if (Notification.permission === "granted") return true;
  if (Notification.permission === "denied") return false;
  const result = await Notification.requestPermission();
  return result === "granted";
}

export interface TriggeredAlert {
  watch: Watch;
  dishName: string;
  total: number;
  saving: number;
}

function readFired(): Record<string, string> {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeFired(value: Record<string, string>) {
  try {
    localStorage.setItem(KEY, JSON.stringify(value));
  } catch {
    // Ignore.
  }
}

/** Watches whose current cheapest bill is at or below the target. */
export function evaluateWatches(): TriggeredAlert[] {
  return loadWatches().flatMap((watch) => {
    const dish = getDish(watch.dishId);
    const city = getCity(watch.cityId);
    if (!dish || !city) return [];
    const comparison = compare({ dish, city, area: watch.area, quantity: 1, addOns: 0 });
    if (comparison.winner.total > watch.target) return [];
    return [
      {
        watch,
        dishName: dish.name,
        total: comparison.winner.total,
        saving: watch.target - comparison.winner.total,
      },
    ];
  });
}

/**
 * Fires one browser notification per watch per day, so opening the app three
 * times does not produce three alerts for the same price.
 */
export async function notifyDueAlerts(): Promise<TriggeredAlert[]> {
  const triggered = evaluateWatches();
  if (triggered.length === 0 || !alertsSupported() || Notification.permission !== "granted") {
    return [];
  }

  const today = new Date().toISOString().slice(0, 10);
  const fired = readFired();
  const fresh: TriggeredAlert[] = [];

  for (const alert of triggered) {
    const key = `${alert.watch.id}|${today}`;
    if (fired[key]) continue;
    fired[key] = alert.total.toString();
    fresh.push(alert);
    new Notification(`${alert.dishName} is at your price`, {
      body: `₹${alert.total} in ${alert.watch.area} — ₹${Math.max(0, alert.saving)} below your target.`,
      tag: alert.watch.id,
      icon: "/icons/icon-192.png",
    });
  }

  writeFired(fired);
  return fresh;
}
