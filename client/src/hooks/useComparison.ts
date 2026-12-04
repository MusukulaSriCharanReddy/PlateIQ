import { useEffect, useMemo, useState } from "react";
import { compare } from "@shared/providers";
import type { City, Comparison, Dish } from "@shared/domain";

interface UseComparisonArgs {
  dish: Dish | null;
  city: City;
  area: string;
  quantity: number;
  addOns: number;
}

interface UseComparisonResult {
  comparison: Comparison | null;
  /** True while the (simulated) platform fan-out is still resolving. */
  loading: boolean;
  error: string | null;
}

export function useComparison({
  dish,
  city,
  area,
  quantity,
  addOns,
}: UseComparisonArgs): UseComparisonResult {
  const result = useMemo(() => {
    if (!dish) return { comparison: null, error: null };
    try {
      return { comparison: compare({ dish, city, area, quantity, addOns }), error: null };
    } catch (cause) {
      return {
        comparison: null,
        error: cause instanceof Error ? cause.message : "Could not compare prices.",
      };
    }
  }, [dish, city, area, quantity, addOns]);

  // Only a dish/location change shows skeletons; quantity and cart changes
  // recalculate instantly. Readiness is keyed rather than toggled so the new
  // quotes never flash before the skeleton appears.
  const key = dish ? `${dish.id}|${city.id}|${area}` : "";
  const [readyKey, setReadyKey] = useState<string | null>(null);

  useEffect(() => {
    if (!dish) return;
    const timer = window.setTimeout(() => setReadyKey(key), 620);
    return () => window.clearTimeout(timer);
  }, [key, dish]);

  return {
    comparison: result.comparison,
    error: result.error,
    loading: Boolean(dish) && readyKey !== key,
  };
}
