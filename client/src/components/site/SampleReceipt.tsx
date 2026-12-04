import { motion } from "framer-motion";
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
      <div className="paper-card perforated relative rounded-sm px-5 py-6 shadow-[0_26px_60px_-30px_rgba(22,19,13,0.55)]">
        <span className="notch -left-1.5 top-1/2 -translate-y-1/2" aria-hidden />
        <span className="notch -right-1.5 top-1/2 -translate-y-1/2" aria-hidden />

        <div className="text-center">
          <p className="micro">
            PlateIQ · sample bill
          </p>
          <p className="mt-1.5 font-display text-lg font-semibold leading-tight">
            {comparison.dish.name}
          </p>
          <p className="mono-label">
            {comparison.dish.code} · {comparison.city.name} / {comparison.area}
          </p>
        </div>

        <div className="my-4 border-t border-dashed border-rule-strong" />

        <ul className="space-y-2.5">
          {comparison.quotes.map((quote, index) => {
            const platform = getPlatform(quote.platformId);
            const isWinner = quote.platformId === comparison.winner.platformId;
            return (
              <li key={quote.platformId} className="flex items-center gap-2">
                <span
                  aria-hidden
                  style={{ backgroundColor: platform.color }}
                  className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
                />
                <span
                  className={cn(
                    "w-14 shrink-0 font-mono text-[11px] uppercase tracking-[0.12em]",
                    isWinner ? "font-semibold text-ink" : "text-ink-soft",
                  )}
                >
                  {platform.shortName}
                </span>
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-paper-3">
                  <motion.span
                    initial={{ width: 0 }}
                    animate={{ width: `${(quote.total / max) * 100}%` }}
                    transition={{ duration: 0.9, delay: 0.15 + index * 0.08, ease: [0.22, 1, 0.36, 1] }}
                    className={cn(
                      "block h-full rounded-full",
                      isWinner
                        ? "bg-gradient-to-r from-lime-deep to-lime"
                        : "bg-gradient-to-r from-rule-strong to-ink-mute/70",
                    )}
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
          <span className="stamp bg-paper-2 px-2 py-1 font-mono text-[10px] font-semibold text-teal">
            Cheapest
          </span>
        </div>

        <p className="mono-label mt-4 text-center leading-relaxed">
          Simulated quote · fees, surge &amp; offers included
        </p>
      </div>
    </div>
  );
}
