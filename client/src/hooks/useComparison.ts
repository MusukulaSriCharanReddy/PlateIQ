import { useEffect, useMemo, useState } from "react";
import { compare } from "@shared/providers";
import { mergeSources, resolveComparison } from "@shared/sources";
import type { City, Comparison, Dish, PlatformId, Quote, SourceStatus } from "@shared/domain";
import { loadLiveSettings, loadManualQuotes, recordSnapshots } from "@/lib/live";

interface UseComparisonArgs {
  dish: Dish | null;
  city: City;
  area: string;
  quantity: number;
  addOns: number;
}

interface UseComparisonResult {
  comparison: Comparison | null;
  /** True while the (simulated or live) platform fan-out is still resolving. */
  loading: boolean;
  error: string | null;
  /** Where each platform's price came from. */
  statuses: SourceStatus[];
  /** Non-fatal problems, e.g. a live gateway that could not be reached. */
  notices: string[];
  /** Re-reads manual prices and settings after the user edits them. */
  refresh: () => void;
}

const LIVE_EVENT = "plateiq:live";

export function notifyLiveChanged() {
  window.dispatchEvent(new Event(LIVE_EVENT));
}

export function useComparison({
  dish,
  city,
  area,
  quantity,
  addOns,
}: UseComparisonArgs): UseComparisonResult {
  const [version, setVersion] = useState(0);
  const [live, setLive] = useState<{ key: string; quotes: Quote[]; notices: string[] } | null>(null);
  const [liveLoading, setLiveLoading] = useState(false);

  const key = dish ? `${dish.id}|${city.id}|${area}` : "";

  useEffect(() => {
    const bump = () => setVersion((value) => value + 1);
    window.addEventListener(LIVE_EVENT, bump);
    window.addEventListener("storage", bump);
    return () => {
      window.removeEventListener(LIVE_EVENT, bump);
      window.removeEventListener("storage", bump);
    };
  }, []);

  // Live quotes are fetched once per dish/location, never on quantity changes.
  useEffect(() => {
    if (!dish) return;
    const settings = loadLiveSettings();
    if (!settings.enabled) {
      setLive(null);
      return;
    }

    const controller = new AbortController();
    setLiveLoading(true);
    resolveComparison(
      { dish, city, area, quantity: 1, addOns: 0 },
      { ondc: { endpoint: settings.endpoint, bapId: settings.bapId, token: settings.token } },
      controller.signal,
    )
      .then((result) => {
        if (controller.signal.aborted) return;
        const quotes = result.comparison.quotes.filter((quote) => quote.source === "live");
        setLive({ key, quotes, notices: result.notices });
      })
      .catch(() => {
        if (!controller.signal.aborted) setLive({ key, quotes: [], notices: ["Live lookup failed"] });
      })
      .finally(() => {
        if (!controller.signal.aborted) setLiveLoading(false);
      });

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, version, dish]);

  const manual = useMemo(
    () => (dish ? loadManualQuotes(dish.id, city.id, area) : {}),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dish, city.id, area, version],
  );

  const result = useMemo(() => {
    if (!dish) return { comparison: null, error: null };
    try {
      const base = compare({ dish, city, area, quantity, addOns });
      const liveQuotes = live?.key === key ? live.quotes : [];
      const merged = mergeSources({ dish, city, area, quantity, addOns }, base, {
        manual,
        liveQuotes,
      });
      return { comparison: merged.comparison, error: null };
    } catch (cause) {
      return {
        comparison: null,
        error: cause instanceof Error ? cause.message : "Could not compare prices.",
      };
    }
  }, [dish, city, area, quantity, addOns, manual, live, key]);

  useEffect(() => {
    if (result.comparison) recordSnapshots(result.comparison);
  }, [result.comparison]);

  // Only a dish/location change shows skeletons; quantity and cart changes
  // recalculate instantly. Readiness is keyed rather than toggled so the new
  // quotes never flash before the skeleton appears.
  const [readyKey, setReadyKey] = useState<string | null>(null);

  useEffect(() => {
    if (!dish) return;
    const timer = window.setTimeout(() => setReadyKey(key), 620);
    return () => window.clearTimeout(timer);
  }, [key, dish]);

  const notices = live?.key === key ? live.notices : [];

  return {
    comparison: result.comparison,
    error: result.error,
    loading: Boolean(dish) && (readyKey !== key || liveLoading),
    statuses: result.comparison
      ? result.comparison.quotes.map((quote: Quote) => ({
          platformId: quote.platformId as PlatformId,
          mode: quote.source ?? "simulated",
          note: quote.sourceNote,
        }))
      : [],
    notices,
    refresh: () => setVersion((value) => value + 1),
  };
}
