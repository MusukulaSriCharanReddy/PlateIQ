import { useMemo, useState } from "react";
import { Minus, Plus, Users } from "lucide-react";
import { splitComparison } from "@shared/engine/split";
import { getPlatform } from "@shared/catalogue/platforms";
import { formatRupees } from "@shared/lib/format";
import type { Comparison } from "@shared/domain";
import { PlatformMark } from "./PlatformMark";

export function SplitPanel({ comparison }: { comparison: Comparison }) {
  const [people, setPeople] = useState(2);
  const [firstOrder, setFirstOrder] = useState(true);

  const split = useMemo(
    () => splitComparison(comparison, people, { firstOrder }),
    [comparison, people, firstOrder],
  );

  const winner = getPlatform(split.best.platformId);
  const baseWinner = comparison.quotes.find((quote) => quote.platformId === split.best.platformId);

  return (
    <div className="paper-card p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="mono-label">Split bill</p>
          <h3 className="font-display text-xl font-bold tracking-[-0.02em]">
            Who should place the order?
          </h3>
          <p className="mt-1 max-w-lg text-[12px] leading-relaxed text-ink-soft">
            Every platform's first-order coupon can only be used once. If someone in the group is
            new to {winner.name}, they order and the whole table saves.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center border border-rule bg-paper-2">
            <button
              type="button"
              aria-label="Fewer people"
              onClick={() => setPeople((value) => Math.max(2, value - 1))}
              className="flex h-9 w-9 items-center justify-center text-ink-soft transition-colors hover:text-ink"
            >
              <Minus className="h-3.5 w-3.5" aria-hidden />
            </button>
            <span className="flex w-16 items-center justify-center gap-1 font-mono text-[12px] tabular">
              <Users className="h-3 w-3" aria-hidden />
              {people} people
            </span>
            <button
              type="button"
              aria-label="More people"
              onClick={() => setPeople((value) => Math.min(6, value + 1))}
              className="flex h-9 w-9 items-center justify-center text-ink-soft transition-colors hover:text-ink"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden />
            </button>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-[11px]">
            <input
              type="checkbox"
              checked={firstOrder}
              onChange={(event) => setFirstOrder(event.target.checked)}
              className="h-3.5 w-3.5 accent-ink"
            />
            Someone's first order
          </label>
        </div>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {split.rows.map((row) => {
          const platform = getPlatform(row.platformId);
          const best = row.platformId === split.best.platformId;
          return (
            <div
              key={row.platformId}
              className={`border p-3 ${best ? "border-teal bg-teal-soft" : "border-rule bg-paper-2"}`}
            >
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em]">
                  <PlatformMark id={row.platformId} size="sm" />
                  {platform.shortName}
                </span>
                {best && (
                  <span className="bg-teal px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-paper-2">
                    Order here
                  </span>
                )}
              </div>

              <p className="mt-2 font-mono text-xl font-semibold tabular">
                {formatRupees(row.perHead)}
                <span className="ml-1 font-sans text-[11px] font-normal text-ink-mute">/ head</span>
              </p>

              <p className="mt-0.5 font-mono text-[10px] text-ink-mute tabular">
                {formatRupees(row.total)} total
                {row.usesFirstOrder ? ` · first-order saves ${formatRupees(row.firstOrderSaving)}` : ""}
              </p>

              {row.usesFirstOrder && firstOrder && (
                <p className="mt-1.5 border-t border-dashed border-rule pt-1.5 text-[10px] text-ink-soft">
                  Use the new-user code; {formatRupees(row.firstOrderTotal)} after it
                </p>
              )}
            </div>
          );
        })}
      </div>

      <p className="mono-label mt-3 leading-relaxed">
        {firstOrder
          ? `Best: ${winner.name} with the new-user coupon — ${formatRupees(split.best.firstOrderSaving)} off, ${formatRupees(split.perHead)} each`
          : `Best: ${winner.name} — ${formatRupees(split.perHead)} each`}
        {baseWinner && firstOrder ? " · coupon eligibility is per account, so check yours at checkout" : ""}
      </p>
    </div>
  );
}
