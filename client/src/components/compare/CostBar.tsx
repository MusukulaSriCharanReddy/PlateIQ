import type { Quote } from "@shared/domain";
import { cn } from "@/lib/utils";

interface Segment {
  key: string;
  label: string;
  value: number;
  color: string;
}

export function segmentsFor(quote: Quote): Segment[] {
  const food = quote.itemPrice * quote.quantity + quote.addOns;
  return [
    { key: "food", label: "Food", value: food, color: "#14120E" },
    { key: "packaging", label: "Packaging", value: quote.packaging, color: "#7A7263" },
    { key: "delivery", label: "Delivery", value: quote.delivery, color: "#A89F8C" },
    { key: "surge", label: "Surge", value: quote.surge, color: "#C2542B" },
    { key: "tax", label: "GST", value: quote.tax, color: "#D8D2C4" },
  ].filter((segment) => segment.value > 0);
}

export function CostBar({
  quote,
  max,
  className,
}: {
  quote: Quote;
  /** Largest pre-discount bill in the comparison, so every bar shares one scale. */
  max: number;
  className?: string;
}) {
  const segments = segmentsFor(quote);
  const scale = max > 0 ? 100 / max : 0;

  return (
    <div
      className={cn("relative h-2 w-full overflow-hidden rounded-[1px] bg-paper-3", className)}
      role="img"
      aria-label={`Food ${quote.itemPrice * quote.quantity + quote.addOns}, packaging ${quote.packaging}, delivery ${quote.delivery}, surcharge ${quote.surge}, GST ${quote.tax}, offer minus ${quote.discount}`}
    >
      <div className="flex h-full gap-px">
        {segments.map((segment) => (
          <span
            key={segment.key}
            title={`${segment.label}: ₹${segment.value}`}
            style={{ width: `${segment.value * scale}%`, backgroundColor: segment.color }}
            className="block h-full"
          />
        ))}
      </div>
      {quote.discount > 0 && (
        <span
          title={`Offer ${quote.appliedOffer?.code}: −₹${quote.discount}`}
          style={{ width: `${quote.discount * scale}%` }}
          className="absolute right-0 top-0 block h-full bg-lime"
        />
      )}
    </div>
  );
}

export function CostLegend() {
  const items = [
    { label: "Food", color: "#14120E" },
    { label: "Packaging", color: "#7A7263" },
    { label: "Delivery", color: "#A89F8C" },
    { label: "Surge", color: "#C2542B" },
    { label: "GST", color: "#D8D2C4" },
    { label: "Offer", color: "#C9F24D" },
  ];
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-1.5">
          <span
            aria-hidden
            style={{ backgroundColor: item.color }}
            className="h-2 w-2 rounded-[1px] border border-ink/10"
          />
          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">
            {item.label}
          </span>
        </li>
      ))}
    </ul>
  );
}
