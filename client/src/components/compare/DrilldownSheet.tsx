import { Check, Clock, ExternalLink, MapPin, Star, X } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { getPlatform } from "@shared/catalogue/platforms";
import { orderLink } from "@shared/catalogue/links";
import { formatCompact, formatRupees } from "@shared/lib/format";
import type { City, Comparison, Dish, Quote } from "@shared/domain";
import { cn } from "@/lib/utils";
import { priceHistory } from "@/lib/history";
import { PlatformMark } from "./PlatformMark";
import { OrderLogButton } from "./OrderLogButton";
import { PriceSparkline } from "./PriceSparkline";

interface DrilldownSheetProps {
  quote: Quote | null;
  dish: Dish;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  city?: City;
  comparison?: Comparison | null;
}

const SCORE_LABELS: Array<{ key: keyof Quote["scoreParts"]; label: string }> = [
  { key: "price", label: "Price" },
  { key: "speed", label: "Speed" },
  { key: "quality", label: "Rating" },
  { key: "transparency", label: "Fee clarity" },
];

export function DrilldownSheet({ quote, dish, open, onOpenChange, city, comparison }: DrilldownSheetProps) {
  if (!quote) return null;
  const platform = getPlatform(quote.platformId);
  const link = city ? orderLink(quote.platformId, dish.name, city) : null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full overflow-y-auto border-l border-ink bg-paper p-0 sm:max-w-md"
      >
        <SheetHeader className="shrink-0 space-y-3 border-b border-dashed border-rule-strong bg-paper-2 p-5 pr-12 text-left">
          <div className="flex items-center gap-2.5">
            <PlatformMark id={quote.platformId} />
            <div>
              <p className="mono-label">
                Full bill
              </p>
              <SheetTitle className="font-display text-lg leading-tight">{platform.name}</SheetTitle>
            </div>
          </div>
          <SheetDescription className="text-sm text-ink-soft">
            {quote.restaurant} · {dish.name}
          </SheetDescription>

          <div className="flex flex-wrap gap-1.5 pt-1">
            <span className="tag">
              <Star className="h-3 w-3" aria-hidden />
              {quote.rating.toFixed(1)} · {formatCompact(quote.ratingCount)} ratings
            </span>
            <span className="tag">
              <Clock className="h-3 w-3" aria-hidden />
              {quote.etaMinutes} min
            </span>
            <span className="tag">
              <MapPin className="h-3 w-3" aria-hidden />
              {quote.distanceKm} km
            </span>
          </div>

          {city && (
            <div className="flex items-center justify-between gap-3 pt-2">
              <div>
                <p className="mono-label">14-day price</p>
                <PriceSparkline
                  points={priceHistory(dish.id, city.id, quote.area, quote.platformId, quote.total)}
                  height={30}
                />
              </div>
              {link?.available && (
                <a href={link.href} target="_blank" rel="noreferrer" className="btn btn-primary py-1.5">
                  {link.label}
                  <ExternalLink className="h-3 w-3" aria-hidden />
                </a>
              )}
            </div>
          )}
        </SheetHeader>

        <div className="p-5">
          <h4 className="mono-label">Line items</h4>
          <dl className="mt-2">
            {quote.lineItems.map((item) => (
              <div
                key={item.label}
                className="flex items-baseline gap-2 border-b border-dashed border-rule py-2 last:border-b-0"
              >
                <dt className={cn("text-[13px]", item.muted ? "text-ink" : "text-ink-soft")}>
                  {item.label}
                  {item.note && (
                    <span className="block font-mono text-[10px] text-ink-mute">{item.note}</span>
                  )}
                </dt>
                <span className="dotted-leader" aria-hidden />
                <dd
                  className={cn(
                    "font-mono text-sm tabular",
                    item.amount < 0 ? "font-semibold text-ink" : "text-ink",
                  )}
                >
                  {item.amount < 0
                    ? `−${formatRupees(Math.abs(item.amount))}`
                    : formatRupees(item.amount)}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-2 flex items-baseline justify-between border-t-2 border-ink pt-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em]">Payable</span>
            <span className="font-mono text-2xl font-semibold tabular">
              {formatRupees(quote.total)}
            </span>
          </div>

          {comparison && (
            <div className="mt-3 grid gap-2">
              <OrderLogButton comparison={comparison} platformId={quote.platformId} />
            </div>
          )}

          <h4 className="mono-label mt-7">Offers checked</h4>
          <ul className="mt-2 space-y-1.5">
            {quote.appliedOffer && (
              <li className="flex items-start gap-2 rounded-[2px] bg-lime/35 px-2.5 py-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block font-mono text-[11px] font-semibold">
                    {quote.appliedOffer.code} · {quote.appliedOffer.label}
                  </span>
                  <span className="block text-[11px] text-ink-soft">
                    Applied — saves {formatRupees(quote.appliedOffer.discount)}
                    {quote.appliedOffer.requiresCoupon ? " (enter the code at checkout)" : ""}
                  </span>
                </span>
              </li>
            )}
            {quote.rejectedOffers.map((offer) => (
              <li key={offer.code} className="flex items-start gap-2 px-2.5 py-2">
                <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-mute" aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block font-mono text-[11px] text-ink-soft">
                    {offer.code} · {offer.label}
                  </span>
                  <span className="block text-[11px] text-ink-mute">{offer.reason}</span>
                </span>
              </li>
            ))}
          </ul>

          <h4 className="mono-label mt-7">Value score · {quote.score}/100</h4>
          <div className="mt-2 space-y-2">
            {SCORE_LABELS.map((entry) => (
              <div key={entry.key} className="flex items-center gap-3">
                <span className="mono-label w-20">
                  {entry.label}
                </span>
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-paper-3">
                  <span
                    className="block h-full bg-ink"
                    style={{ width: `${quote.scoreParts[entry.key]}%` }}
                  />
                </span>
                <span className="w-6 text-right font-mono text-[10px] tabular">
                  {quote.scoreParts[entry.key]}
                </span>
              </div>
            ))}
          </div>

          <p className="mt-7 border-t border-dashed border-rule pt-3 text-[11px] leading-relaxed text-ink-mute">
            {quote.source === "live"
              ? `Live quote from the ONDC network${quote.sourceNote ? ` (${quote.sourceNote})` : ""}. Fees come from the seller's own quote breakup.`
              : quote.source === "manual"
                ? `Price you checked in the ${platform.shortName} app${quote.sourceNote ? ` — ${quote.sourceNote}` : ""}. Only the final amount was recorded, so fee lines are not itemised.`
                : `Simulated quote. Fees, surge and offers are generated by the ${platform.shortName} adapter from a seeded catalogue — no live prices are fetched.`}
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
