import { getPlatform } from "@shared/catalogue/platforms";
import { formatRupees } from "@shared/lib/format";
import type { Comparison } from "@shared/domain";
import { cn } from "@/lib/utils";

/**
 * A live, miniature version of the comparison rendered as a thermal receipt.
 * It uses the same provider data as the real comparison page.
 */
export function SampleReceipt({ comparison }: { comparison: Comparison }) {
  const max = comparison.priciest.total;

  return (
    <div className="relative mx-auto w-full max-w-[340px]">
      <div className="paper-card perforated relative rounded-[2px] px-5 py-6 shadow-[0_18px_40px_-24px_rgba(20,18,14,0.45)]">
        <span className="notch -left-1.5 top-1/2 -translate-y-1/2" aria-hidden />
        <span className="notch -right-1.5 top-1/2 -translate-y-1/2" aria-hidden />

        <div className="text-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-ink-mute">
            PlateIQ · sample bill
          </p>
          <p className="mt-1.5 font-display text-lg font-semibold leading-tight">
            {comparison.dish.name}
          </p>
          <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">
            {comparison.dish.code} · {comparison.city.name} / {comparison.area}
          </p>
        </div>

        <div className="my-4 border-t border-dashed border-rule-strong" />

        <ul className="space-y-2.5">
          {comparison.quotes.map((quote) => {
            const platform = getPlatform(quote.platformId);
            const isWinner = quote.platformId === comparison.winner.platformId;
            return (
              <li key={quote.platformId} className="flex items-center gap-2">
                <span
                  aria-hidden
                  style={{ backgroundColor: platform.color }}
                  className="h-2.5 w-2.5 shrink-0 rounded-[1px]"
                />
                <span
                  className={cn(
                    "w-14 shrink-0 font-mono text-[11px] uppercase tracking-[0.06em]",
                    isWinner ? "font-semibold text-ink" : "text-ink-soft",
                  )}
                >
                  {platform.shortName}
                </span>
                <span className="h-1 flex-1 overflow-hidden rounded-full bg-paper-3">
                  <span
                    className={cn("block h-full", isWinner ? "bg-ink" : "bg-rule-strong")}
                    style={{ width: `${(quote.total / max) * 100}%` }}
                  />
                </span>
                <span
                  className={cn(
                    "w-14 text-right font-mono text-[11px] tabular",
                    isWinner ? "font-semibold text-ink" : "text-ink-soft",
                  )}
                >
                  {formatRupees(quote.total)}
                </span>
              </li>
            );
          })}
        </ul>

        <div className="my-4 border-t border-dashed border-rule-strong" />

        <div className="flex items-end justify-between">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-mute">
              Pay this much
            </p>
            <p className="font-mono text-2xl font-semibold leading-none tabular">
              {formatRupees(comparison.winner.total)}
            </p>
          </div>
          <span className="stamp bg-paper-2 px-2 py-1 font-mono text-[9px] font-semibold text-ink">
            Cheapest
          </span>
        </div>

        <p className="mt-4 text-center font-mono text-[9px] uppercase leading-relaxed tracking-[0.12em] text-ink-mute">
          Simulated quote · fees, surge &amp; offers included
        </p>
      </div>
    </div>
  );
}
