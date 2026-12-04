import { useMemo, useState } from "react";
import { Plus, TrendingDown } from "lucide-react";
import { bestCart, exploreCart, nextUnlock } from "@shared/engine/cart";
import { getPlatform, PLATFORMS } from "@shared/catalogue/platforms";
import { formatRupees } from "@shared/lib/format";
import type { City, Dish, PlatformId } from "@shared/domain";
import { PlatformMark } from "./PlatformMark";

interface DealStackPanelProps {
  dish: Dish;
  city: City;
  area: string;
  quantity: number;
  addOns: number;
  onApplyAddOn?: (addOns: number) => void;
}

export function DealStackPanel({ dish, city, area, quantity, addOns, onApplyAddOn }: DealStackPanelProps) {
  const input = useMemo(
    () => ({ dish, city, area, quantity, addOns }),
    [dish, city, area, quantity, addOns],
  );

  const recommendation = useMemo(() => bestCart(input), [input]);
  const [platformId, setPlatformId] = useState<PlatformId>(recommendation.platformId);
  const ladder = useMemo(() => exploreCart(input, platformId), [input, platformId]);
  const unlock = useMemo(() => nextUnlock(platformId, ladder.current.cart), [platformId, ladder]);

  const best = recommendation.result;
  const magic = best.delta < 0;
  const extra = best.best.addOn;

  return (
    <div className="paper-card p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="mono-label">Deal stack</p>
          <h3 className="font-display text-xl font-bold tracking-[-0.02em]">
            Add a little, pay less
          </h3>
          <p className="mt-1 max-w-lg text-[12px] leading-relaxed text-ink-soft">
            Coupons unlock at cart thresholds (₹149, ₹199, ₹249, ₹399, ₹449, ₹599). Crossing one can
            save more than the extra item costs, so the cheapest bill is not always the smallest cart.
          </p>
        </div>

        <div className={`rounded-[3px] border px-3 py-2 ${magic ? "border-lime-deep bg-lime/30" : "border-rule bg-paper-2"}`}>
          <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-soft">
            <TrendingDown className="h-3 w-3" aria-hidden />
            Best cart today
          </p>
          <p className="mt-0.5 font-mono text-lg font-semibold tabular">
            {formatRupees(best.best.total)}
          </p>
          <p className="text-[11px] text-ink-soft">
            {extra > 0 ? `Add ${formatRupees(extra)} of food on ${getPlatform(best.platformId).shortName}` : "Your current cart is already optimal"}
            {magic ? ` — saves ${formatRupees(-best.delta)}` : ""}
          </p>
          {extra > 0 && onApplyAddOn && (
            <button
              type="button"
              onClick={() => onApplyAddOn(addOns + extra)}
              className="btn btn-primary mt-2 w-full justify-center py-1.5"
            >
              <Plus className="h-3 w-3" aria-hidden />
              Apply to cart
            </button>
          )}
        </div>
      </div>

      <div role="tablist" aria-label="Platform ladder" className="mt-4 flex flex-wrap gap-1">
        {PLATFORMS.map((platform) => {
          const selected = platform.id === platformId;
          return (
            <button
              key={platform.id}
              role="tab"
              aria-selected={selected}
              type="button"
              onClick={() => setPlatformId(platform.id)}
              className={`flex items-center gap-1.5 border px-2 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors ${
                selected ? "border-ink bg-ink text-paper" : "border-rule bg-paper-2 text-ink-soft hover:border-ink"
              }`}
            >
              <PlatformMark id={platform.id} size="sm" />
              {platform.shortName}
            </button>
          );
        })}
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_190px]">
        <div className="border border-rule bg-paper-2 p-3">
          <div className="flex h-28 items-end gap-[3px]" aria-hidden>
            {ladder.points.map((point) => {
              const totals = ladder.points.map((entry) => entry.total);
              const min = Math.min(...totals);
              const max = Math.max(...totals);
              const height = max === min ? 60 : 20 + ((point.total - min) / (max - min)) * 80;
              const isBest = point.addOn === ladder.best.addOn;
              return (
                <span
                  key={point.addOn}
                  title={`+₹${point.addOn} → ₹${point.total}${point.code ? ` (${point.code})` : ""}`}
                  className="flex-1 rounded-t-[1px] transition-all"
                  style={{
                    height: `${height}%`,
                    background: isBest ? "#0f8f7c" : point.total < ladder.current.total ? "#ccf250" : "#16130d",
                    opacity: isBest ? 1 : 0.55,
                  }}
                />
              );
            })}
          </div>
          <div className="mt-2 flex justify-between font-mono text-[9px] text-ink-mute">
            <span>+₹0</span>
            <span>+₹{ladder.points.at(-1)?.addOn ?? 0} of food</span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="border border-rule bg-paper-2 p-2.5">
            <p className="mono-label">Now</p>
            <p className="font-mono text-sm font-semibold tabular">{formatRupees(ladder.current.total)}</p>
            <p className="text-[10px] text-ink-mute">{ladder.current.code ?? "No coupon yet"}</p>
          </div>
          <div className="border border-teal/40 bg-teal-soft p-2.5">
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-teal">Best</p>
            <p className="font-mono text-sm font-semibold tabular">+₹{ladder.best.addOn} → {formatRupees(ladder.best.total)}</p>
            <p className="text-[10px] text-ink-soft">{ladder.best.code ?? "No coupon"}</p>
          </div>
          {unlock && (
            <div className="border border-dashed border-rule p-2.5">
              <p className="mono-label">Next unlock</p>
              <p className="text-[11px] leading-snug">
                Add <span className="font-mono font-semibold">₹{unlock.gap}</span> for{" "}
                <span className="font-mono">{unlock.code}</span> ({formatRupees(unlock.discount)} off)
              </p>
              <p className={`text-[10px] ${unlock.net <= 0 ? "text-teal" : "text-ink-mute"}`}>
                Net {unlock.net <= 0 ? "saves" : "costs"} ₹{Math.abs(unlock.net)}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
