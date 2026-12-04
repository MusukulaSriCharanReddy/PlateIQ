import { useState } from "react";
import { Check, Copy, Tag, X } from "lucide-react";
import { getPlatform } from "@shared/catalogue/platforms";
import { formatRupees } from "@shared/lib/format";
import type { PlatformId, Quote } from "@shared/domain";

interface Entry {
  platformId: PlatformId;
  code: string;
  label: string;
  discount: number;
  applied: boolean;
  reason?: string;
}

/** Every coupon found across platforms, applied or not, with the gap to unlock it. */
export function CouponExplorer({ quotes }: { quotes: Quote[] }) {
  const [copied, setCopied] = useState<string | null>(null);

  const entries: Entry[] = quotes.flatMap((quote) => {
    const applied: Entry[] = quote.appliedOffer
      ? [
          {
            platformId: quote.platformId,
            code: quote.appliedOffer.code,
            label: quote.appliedOffer.label,
            discount: quote.appliedOffer.discount,
            applied: true,
          },
        ]
      : [];
    const rejected: Entry[] = quote.rejectedOffers.map((offer) => ({
      platformId: quote.platformId,
      code: offer.code,
      label: offer.label,
      discount: 0,
      applied: false,
      reason: offer.reason,
    }));
    return [...applied, ...rejected];
  });

  if (entries.length === 0) return null;

  const sorted = [...entries].sort((a, b) => Number(b.applied) - Number(a.applied) || b.discount - a.discount);

  const copy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(code);
      window.setTimeout(() => setCopied(null), 1600);
    } catch {
      setCopied(null);
    }
  };

  return (
    <section aria-labelledby="coupons-heading" className="rounded-md border border-rule bg-paper-2">
      <div className="flex flex-wrap items-end justify-between gap-2 border-b border-dashed border-rule px-4 py-3">
        <div>
          <p className="mono-label">Coupons</p>
          <h2 id="coupons-heading" className="font-display text-lg font-semibold leading-tight">
            Every code we found, and why it did or didn't apply
          </h2>
        </div>
        <span className="tag">
          <Tag className="h-3 w-3" aria-hidden />
          {entries.length} offers
        </span>
      </div>

      <ul className="divide-y divide-dashed divide-rule">
        {sorted.map((entry) => {
          const platform = getPlatform(entry.platformId);
          return (
            <li key={`${entry.platformId}-${entry.code}`} className="flex items-start gap-3 px-4 py-2.5">
              <span
                aria-hidden
                className="mt-1 h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: platform.color }}
              />
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[12px] font-semibold tracking-[0.04em]">{entry.code}</span>
                  <span className="text-[11px] text-ink-mute">{platform.shortName}</span>
                  {entry.applied ? (
                    <span className="tag bg-lime/60 text-lime-ink">−{formatRupees(entry.discount)}</span>
                  ) : (
                    <span className="tag">not applied</span>
                  )}
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-ink-soft">
                  {entry.label}
                  {entry.reason ? <span className="text-ink-mute"> — {entry.reason}</span> : null}
                </p>
              </div>

              <button
                type="button"
                onClick={() => copy(entry.code)}
                aria-label={`Copy ${entry.code}`}
                className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center border border-rule text-ink-mute transition-colors hover:border-ink hover:text-ink"
              >
                {copied === entry.code ? <Check className="h-3.5 w-3.5 text-teal" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
              </button>
            </li>
          );
        })}
      </ul>

      <p className="flex items-start gap-1.5 border-t border-rule px-4 py-2 text-[10px] leading-relaxed text-ink-mute">
        <X className="mt-0.5 h-3 w-3 shrink-0" aria-hidden />
        Codes come from the simulated offer catalogue unless the price is live or checked.
      </p>
    </section>
  );
}
