import { ArrowUpRight, Clock, Star } from "lucide-react";
import { getPlatform } from "@shared/catalogue/platforms";
import { formatNumber, formatRupees } from "@shared/lib/format";
import { useCountUp } from "@/hooks/useCountUp";
import type { Quote } from "@shared/domain";
import { PlatformMark } from "./PlatformMark";

interface VerdictCardProps {
  winner: Quote;
  priciest: Quote;
  quantity: number;
  comparedCount: number;
  totalCount?: number;
  onViewBill: () => void;
  className?: string;
}

export function VerdictCard({
  winner,
  priciest,
  quantity,
  comparedCount,
  totalCount,
  onViewBill,
  className,
}: VerdictCardProps) {
  const platform = getPlatform(winner.platformId);
  const priciestPlatform = getPlatform(priciest.platformId);
  const total = useCountUp(winner.total);
  const savings = useCountUp(Math.max(priciest.total - winner.total, 0));

  return (
    <section
      id="verdict"
      aria-labelledby="verdict-heading"
      className={`relative scroll-mt-24 overflow-hidden rounded-[4px] bg-ink text-paper ${className ?? ""}`}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      <div className="relative p-5 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-paper/55">
              Verdict · {winner.area}
            </p>
            <h2
              id="verdict-heading"
              className="mt-2 max-w-md font-display text-2xl font-semibold leading-tight text-paper sm:text-[28px]"
            >
              <span className="text-lime">{platform.shortName}</span> is the cheapest
              way to get this.
            </h2>
          </div>

          <span className="stamp stamp-on-dark animate-stamp hidden shrink-0 px-2.5 py-1 font-mono text-[10px] font-semibold text-lime sm:inline-block">
            Cheapest
          </span>
        </div>

        <div className="mt-5 flex flex-wrap items-end gap-x-6 gap-y-3">
          <p className="font-mono text-5xl font-semibold leading-none tracking-[-0.04em] text-lime tabular sm:text-6xl">
            <span className="mr-0.5 text-3xl align-top text-lime/70">₹</span>
            {formatNumber(total)}
          </p>
          <div className="pb-1">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-paper/60">
              Final payable · {quantity} × dish
            </p>
            <p className="text-sm text-paper/80">
              {winner.restaurant} · everything in, one offer applied
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-[2px] bg-paper/10 px-2 py-1 font-mono text-[11px] text-paper/85">
            <Clock className="h-3 w-3" aria-hidden />
            {winner.etaMinutes} min
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-[2px] bg-paper/10 px-2 py-1 font-mono text-[11px] text-paper/85">
            <Star className="h-3 w-3" aria-hidden />
            {winner.rating.toFixed(1)}
          </span>
          {winner.appliedOffer && (
            <span className="inline-flex items-center gap-1.5 rounded-[2px] bg-paper/10 px-2 py-1 font-mono text-[11px] text-paper/85">
              {winner.appliedOffer.code} · −{formatRupees(winner.appliedOffer.discount)}
            </span>
          )}
          <span className="font-mono text-[11px] text-paper/45">
            {totalCount && comparedCount < totalCount
              ? `${comparedCount} of ${totalCount} platforms after filters`
              : `${comparedCount} platforms compared`}
          </span>
        </div>
      </div>

      <div className="relative flex flex-wrap items-center justify-between gap-3 border-t border-paper/15 bg-lime px-5 py-3.5 text-lime-ink sm:px-7">
        <p className="font-mono text-[12px] uppercase tracking-[0.1em] sm:text-[13px]">
          <span className="font-semibold">You save {formatRupees(savings)}</span>
          <span className="opacity-70"> vs {priciestPlatform.shortName} ({formatRupees(priciest.total)})</span>
        </p>
        <button
          type="button"
          onClick={onViewBill}
          className="inline-flex items-center gap-1.5 border border-lime-ink/30 px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors hover:bg-lime-ink hover:text-lime"
        >
          Full bill
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
        </button>
      </div>

      <div className="relative flex items-center gap-2 border-t border-paper/10 px-5 py-3 sm:px-7">
        <PlatformMark id={winner.platformId} size="sm" />
        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-paper/45">
          Simulated quote · {platform.blurb}
        </p>
      </div>
    </section>
  );
}
