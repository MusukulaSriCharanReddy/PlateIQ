import { ArrowUpRight, Clock, Leaf, Star, Truck } from "lucide-react";
import { getPlatform } from "@shared/catalogue/platforms";
import { formatRupees } from "@shared/lib/format";
import type { Quote } from "@shared/domain";
import { cn } from "@/lib/utils";
import { CostBar } from "./CostBar";
import { PlatformMark } from "./PlatformMark";

interface PlatformCardProps {
  quote: Quote;
  rank: number;
  isWinner: boolean;
  maxBar: number;
  onSelect: () => void;
}

export function PlatformCard({ quote, rank, isWinner, maxBar, onSelect }: PlatformCardProps) {
  const platform = getPlatform(quote.platformId);

  return (
    <article
      className={cn(
        "relative rounded-[3px] border bg-paper-2 p-4 transition-shadow",
        isWinner
          ? "border-ink shadow-[3px_3px_0_rgba(20,18,14,0.9)]"
          : "border-rule hover:border-rule-strong",
      )}
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 w-5 shrink-0 font-mono text-[11px] text-ink-mute tabular">
          {String(rank).padStart(2, "0")}
        </span>
        <PlatformMark id={quote.platformId} />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="truncate font-display text-[15px] font-semibold">{platform.name}</h3>
            <span
              className={cn(
                "shrink-0 font-mono text-lg font-semibold tabular",
                isWinner && "text-ink",
              )}
            >
              {formatRupees(quote.total)}
            </span>
          </div>
          <p className="truncate text-[12px] text-ink-mute">{quote.restaurant}</p>
        </div>
      </div>

      <div className="mt-3 pl-8">
        <CostBar quote={quote} max={maxBar} />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5 pl-8">
        <span className="inline-flex items-center gap-1 rounded-[2px] bg-paper-3 px-1.5 py-0.5 font-mono text-[10px]">
          <Clock className="h-3 w-3" aria-hidden />
          {quote.etaMinutes} min
        </span>
        <span className="inline-flex items-center gap-1 rounded-[2px] bg-paper-3 px-1.5 py-0.5 font-mono text-[10px]">
          <Star className="h-3 w-3" aria-hidden />
          {quote.rating.toFixed(1)}
        </span>
        {quote.deliveryWaived && (
          <span className="inline-flex items-center gap-1 rounded-[2px] bg-paper-3 px-1.5 py-0.5 font-mono text-[10px]">
            <Truck className="h-3 w-3" aria-hidden />
            Free delivery
          </span>
        )}
        {quote.pureVeg && (
          <span className="inline-flex items-center gap-1 rounded-[2px] bg-paper-3 px-1.5 py-0.5 font-mono text-[10px]">
            <Leaf className="h-3 w-3" aria-hidden />
            Pure veg
          </span>
        )}
        {quote.appliedOffer && (
          <span className="inline-flex items-center gap-1 rounded-[2px] bg-lime/60 px-1.5 py-0.5 font-mono text-[10px]">
            {quote.appliedOffer.code} −{formatRupees(quote.appliedOffer.discount)}
          </span>
        )}
      </div>

      {isWinner && (
        <span className="stamp absolute -top-2.5 right-3 bg-paper-2 px-2 py-0.5 font-mono text-[9px] font-semibold text-ink">
          Cheapest
        </span>
      )}

      <button
        type="button"
        onClick={onSelect}
        className="mt-3 ml-8 inline-flex items-center gap-1 border-b border-ink pb-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-ink transition-opacity hover:opacity-60"
      >
        Full bill
        <ArrowUpRight className="h-3 w-3" aria-hidden />
      </button>
    </article>
  );
}
