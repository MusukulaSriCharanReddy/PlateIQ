import { motion } from "framer-motion";
import { ArrowUpRight, Clock, Leaf, Star, Truck } from "lucide-react";
import { getPlatform } from "@shared/catalogue/platforms";
import { formatRupees } from "@shared/lib/format";
import type { Quote } from "@shared/domain";
import { cn } from "@/lib/utils";
import { CostBar } from "./CostBar";
import { PlatformMark } from "./PlatformMark";
import { PriceSparkline } from "./PriceSparkline";
import { SourceBadge } from "./SourceStrip";
import type { HistoryPoint } from "@/lib/history";

interface PlatformCardProps {
  quote: Quote;
  rank: number;
  isWinner: boolean;
  maxBar: number;
  history?: HistoryPoint[];
  onSelect: () => void;
}

export function PlatformCard({ quote, rank, isWinner, maxBar, history, onSelect }: PlatformCardProps) {
  const platform = getPlatform(quote.platformId);

  return (
    <motion.article
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.99 }}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      className={cn(
        "relative overflow-hidden rounded-md border bg-paper-2 p-4 transition-shadow",
        isWinner
          ? "border-ink shadow-[3px_3px_0_rgba(22,19,13,0.9)]"
          : "border-rule hover:border-rule-strong hover:shadow-[0_18px_30px_-24px_rgba(22,19,13,0.6)]",
      )}
    >
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 w-[3px]"
        style={{ backgroundColor: platform.color }}
      />

      <div className="flex items-start gap-3 pl-1">
        <span className="mt-0.5 w-5 shrink-0 font-mono text-[11px] text-ink-mute tabular">
          {String(rank).padStart(2, "0")}
        </span>
        <PlatformMark id={quote.platformId} />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="truncate font-display text-lg font-semibold">{platform.name}</h3>
            <span
              className={cn(
                "shrink-0 font-mono text-lg font-semibold tabular",
                isWinner && "text-ink",
              )}
            >
              {formatRupees(quote.total)}
            </span>
          </div>
          <p className="flex items-center gap-1.5 truncate text-[12px] text-ink-mute">
            <span className="truncate">{quote.restaurant}</span>
            <SourceBadge status={{ platformId: quote.platformId, mode: quote.source ?? "simulated", note: quote.sourceNote }} />
          </p>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-3 pl-8">
        <CostBar quote={quote} max={maxBar} className="flex-1" />
        {history && <PriceSparkline points={history} height={26} showDelta={false} />}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5 pl-8">
        <span className="tag">
          <Clock className="h-3 w-3" aria-hidden />
          {quote.etaMinutes} min
        </span>
        <span className="tag">
          <Star className="h-3 w-3" aria-hidden />
          {quote.rating.toFixed(1)}
        </span>
        {quote.deliveryWaived && (
          <span className="tag bg-teal-soft text-teal">
            <Truck className="h-3 w-3" aria-hidden />
            Free delivery
          </span>
        )}
        {quote.pureVeg && (
          <span className="tag">
            <Leaf className="h-3 w-3" aria-hidden />
            Pure veg
          </span>
        )}
        {quote.appliedOffer && (
          <span className="tag bg-lime/60">
            {quote.appliedOffer.code} −{formatRupees(quote.appliedOffer.discount)}
          </span>
        )}
      </div>

      {isWinner && (
        <span className="stamp absolute -top-2.5 right-3 bg-paper-2 px-2 py-0.5 font-mono text-[10px] font-semibold text-teal">
          Cheapest
        </span>
      )}

      <button
        type="button"
        onClick={onSelect}
        className="mono-label mt-3 ml-8 inline-flex items-center gap-1 border-b border-ink pb-0.5 text-ink transition-opacity hover:opacity-60"
      >
        Full bill
        <ArrowUpRight className="h-3 w-3" aria-hidden />
      </button>
    </motion.article>
  );
}
