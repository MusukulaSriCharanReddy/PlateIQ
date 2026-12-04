import { ExternalLink, Megaphone } from "lucide-react";
import { getPlatform } from "@shared/catalogue/platforms";
import { orderLink } from "@shared/catalogue/links";
import { sponsoredFor } from "@shared/catalogue/sponsor";
import { formatRupees } from "@shared/lib/format";
import type { Comparison } from "@shared/domain";
import { PlatformMark } from "./PlatformMark";

/**
 * One clearly-labelled paid placement, shown *after* the ledger. It never
 * changes the ranking, the verdict or the savings number.
 */
export function SponsoredSlot({ comparison }: { comparison: Comparison }) {
  const quote = sponsoredFor(comparison);
  if (!quote) return null;

  const platform = getPlatform(quote.platformId);
  const link = orderLink(quote.platformId, comparison.dish.name, comparison.city);
  const gap = quote.total - comparison.winner.total;

  return (
    <aside
      aria-label="Sponsored placement"
      className="flex flex-wrap items-center gap-3 border border-dashed border-rule-strong bg-paper-2 px-4 py-3"
    >
      <span className="inline-flex items-center gap-1.5 bg-paper-3 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-ink-mute">
        <Megaphone className="h-3 w-3" aria-hidden />
        Sponsored
      </span>

      <PlatformMark id={quote.platformId} size="sm" />
      <p className="min-w-0 flex-1 text-[12px] text-ink-soft">
        <span className="font-semibold text-ink">{platform.name}</span> · {quote.restaurant} ·{" "}
        {formatRupees(quote.total)}
        {gap > 0 ? ` (${formatRupees(gap)} more than the winner)` : ""}
      </p>

      {link.available && (
        <a href={link.href} target="_blank" rel="noreferrer sponsored" className="btn btn-ghost py-1.5">
          {link.label}
          <ExternalLink className="h-3 w-3" aria-hidden />
        </a>
      )}

      <p className="w-full font-mono text-[9px] uppercase tracking-[0.12em] text-ink-mute">
        Paid placement · does not affect the ranking or the verdict
      </p>
    </aside>
  );
}
