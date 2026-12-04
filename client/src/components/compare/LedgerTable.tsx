import { ArrowUpRight, Clock, Star } from "lucide-react";
import { getPlatform } from "@shared/catalogue/platforms";
import { formatRupees } from "@shared/lib/format";
import type { Quote } from "@shared/domain";
import { cn } from "@/lib/utils";
import { CostBar } from "./CostBar";
import { PlatformMark } from "./PlatformMark";

interface LedgerTableProps {
  quotes: Quote[];
  winnerId: string | null;
  maxBar: number;
  onSelect: (quote: Quote) => void;
  loading?: boolean;
}

interface Row {
  key: string;
  label: string;
  hint?: string;
  value: (quote: Quote) => number;
  freeWhenZero?: boolean;
  strong?: boolean;
}

const ROWS: Row[] = [
  { key: "food", label: "Item", hint: "menu price × qty", value: (q) => q.itemPrice * q.quantity },
  { key: "addons", label: "Other items", value: (q) => q.addOns },
  { key: "packaging", label: "Packaging", value: (q) => q.packaging },
  { key: "delivery", label: "Delivery", value: (q) => q.delivery, freeWhenZero: true },
  { key: "surge", label: "Surge", hint: "rain / peak", value: (q) => q.surge },
  { key: "tax", label: "GST", hint: "5% food · 18% delivery", value: (q) => q.tax },
  { key: "discount", label: "Offer", value: (q) => -q.discount, freeWhenZero: true },
];

function Amount({ value, muted }: { value: number; muted?: boolean }) {
  if (value === 0) {
    return <span className="font-mono text-sm text-ink-mute">—</span>;
  }
  const negative = value < 0;
  return (
    <span
      className={cn(
        "font-mono text-sm tabular",
        negative ? "text-ink" : muted ? "text-ink-soft" : "text-ink",
      )}
    >
      {negative ? `−${formatRupees(Math.abs(value))}` : formatRupees(value)}
    </span>
  );
}

export function LedgerTable({ quotes, winnerId, maxBar, onSelect, loading }: LedgerTableProps) {
  if (loading) {
    return (
      <div className="hidden overflow-hidden rounded-[3px] border border-rule bg-paper-2 xl:block">
        <div className="grid grid-cols-6 gap-px bg-rule">
          <div className="bg-paper-2 p-4" />
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="space-y-2 bg-paper-2 p-4">
              <div className="h-8 w-8 animate-pulse rounded-[3px] bg-paper-3" />
              <div className="h-3 w-20 animate-pulse bg-paper-3" />
              <div className="h-3 w-14 animate-pulse bg-paper-3" />
            </div>
          ))}
        </div>
        {Array.from({ length: 6 }).map((_, row) => (
          <div key={row} className="grid grid-cols-6 border-t border-dashed border-rule">
            <div className="p-4" />
            {Array.from({ length: 5 }).map((__, column) => (
              <div key={column} className="p-4">
                <div className="ml-auto h-3 w-12 animate-pulse bg-paper-3" />
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  }

  if (quotes.length === 0) return null;

  return (
    <div className="hidden overflow-hidden rounded-[3px] border border-rule bg-paper-2 xl:block">
      <table className="w-full table-fixed border-collapse">
        <caption className="sr-only">
          Landed cost of the dish across every delivery platform
        </caption>
        <colgroup>
          <col style={{ width: "150px" }} />
          {quotes.map((quote) => (
            <col key={quote.platformId} />
          ))}
        </colgroup>

        <thead>
          <tr>
            <th scope="col" className="border-b border-rule p-3 text-left align-bottom">
              <span className="mono-label">Line item</span>
            </th>
            {quotes.map((quote) => {
              const platform = getPlatform(quote.platformId);
              const isWinner = quote.platformId === winnerId;
              return (
                <th
                  key={quote.platformId}
                  scope="col"
                  style={{ borderTopColor: platform.color }}
                  className={cn(
                    "border-b border-l border-t-[3px] border-rule p-3 text-left align-bottom",
                    isWinner && "bg-gradient-to-b from-lime/25 to-transparent",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => onSelect(quote)}
                    className="group flex w-full flex-col items-start gap-2 text-left"
                    aria-label={`Open the full bill for ${platform.name}`}
                  >
                    <span className="flex w-full items-center justify-between">
                      <PlatformMark id={quote.platformId} />
                      {isWinner && (
                        <span className="tag bg-ink text-lime">
                          Lowest
                        </span>
                      )}
                    </span>
                    <span className="font-display text-base font-semibold leading-tight">
                      {platform.shortName}
                    </span>
                    <span className="line-clamp-1 w-full text-[11px] leading-tight text-ink-mute">
                      {quote.restaurant}
                    </span>
                    <span className="flex items-center gap-2.5 font-mono text-[10px] text-ink-mute">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" aria-hidden />
                        {quote.etaMinutes}m
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3 w-3" aria-hidden />
                        {quote.rating.toFixed(1)}
                      </span>
                    </span>
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>

        <tbody>
          {ROWS.filter((row) => row.key !== "addons" || quotes.some((q) => q.addOns > 0)).map(
            (row) => (
              <tr key={row.key} className="group">
                <th scope="row" className="border-b border-dashed border-rule px-3 py-2.5 text-left font-normal">
                  <span className="block text-[13px] text-ink-soft">{row.label}</span>
                  {row.hint && <span className="mono-label">{row.hint}</span>}
                </th>
                {quotes.map((quote) => {
                  const value = row.value(quote);
                  const isWinner = quote.platformId === winnerId;
                  return (
                    <td
                      key={quote.platformId}
                      className={cn(
                        "border-b border-l border-dashed border-rule px-3 py-2.5 text-right transition-colors group-hover:bg-paper-3/50",
                        isWinner && "bg-lime/10",
                      )}
                    >
                      {value === 0 && row.freeWhenZero ? (
                        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-veg">
                          {row.key === "delivery" ? "Free" : "None"}
                        </span>
                      ) : (
                        <Amount value={value} />
                      )}
                    </td>
                  );
                })}
              </tr>
            ),
          )}

          <tr>
            <th scope="row" className="border-t-2 border-ink px-3 py-4 text-left">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em]">Total</span>
            </th>
            {quotes.map((quote) => {
              const isWinner = quote.platformId === winnerId;
              return (
                <td
                  key={quote.platformId}
                  className={cn(
                    "border-l border-t-2 border-ink px-3 py-4 text-right",
                    isWinner ? "bg-lime/20" : "bg-paper-2",
                  )}
                >
                  <span className="font-mono text-lg font-semibold tabular 2xl:text-xl">
                    {formatRupees(quote.total)}
                  </span>
                  <CostBar quote={quote} max={maxBar} className="mt-2" />
                </td>
              );
            })}
          </tr>

          <tr>
            <th scope="row" className="border-t border-rule px-3 py-3 text-left">
              <span className="mono-label">Value score</span>
            </th>
            {quotes.map((quote) => (
              <td
                key={quote.platformId}
                className={cn(
                  "border-l border-t border-rule px-3 py-3",
                  quote.platformId === winnerId && "bg-lime/10",
                )}
              >
                <div className="flex items-center justify-end gap-2">
                  <span className="h-1 w-14 overflow-hidden rounded-full bg-paper-3">
                    <span
                      className="block h-full bg-ink"
                      style={{ width: `${quote.score}%` }}
                    />
                  </span>
                  <span className="w-6 text-right font-mono text-xs tabular">{quote.score}</span>
                </div>
              </td>
            ))}
          </tr>
        </tbody>
      </table>

      <div
        className="grid border-t border-rule"
        style={{ gridTemplateColumns: `150px repeat(${quotes.length}, minmax(0, 1fr))` }}
      >
        <div className="p-3" />
        {quotes.map((quote) => (
          <div key={quote.platformId} className="border-l border-rule p-3">
            <button
              type="button"
              onClick={() => onSelect(quote)}
              className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-soft transition-colors hover:text-ink"
            >
              Full bill
              <ArrowUpRight className="h-3 w-3" aria-hidden />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
