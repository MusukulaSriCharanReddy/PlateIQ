import { motion } from "framer-motion";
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
    { key: "food", label: "Food", value: food, color: "var(--color-cost-food)" },
    { key: "packaging", label: "Packaging", value: quote.packaging, color: "var(--color-cost-packaging)" },
    { key: "delivery", label: "Delivery", value: quote.delivery, color: "var(--color-cost-delivery)" },
    { key: "surge", label: "Surge", value: quote.surge, color: "var(--color-cost-surge)" },
    { key: "tax", label: "GST", value: quote.tax, color: "var(--color-cost-tax)" },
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
      className={cn("relative h-2 w-full overflow-hidden rounded-full bg-paper-3", className)}
      role="img"
      aria-label={`Food ${quote.itemPrice * quote.quantity + quote.addOns}, packaging ${quote.packaging}, delivery ${quote.delivery}, surcharge ${quote.surge}, GST ${quote.tax}, offer minus ${quote.discount}`}
    >
      <div className="flex h-full gap-px">
        {segments.map((segment, index) => (
          <motion.span
            key={segment.key}
            title={`${segment.label}: ₹${segment.value}`}
            initial={{ width: 0 }}
            animate={{ width: `${segment.value * scale}%` }}
            transition={{ duration: 0.7, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
            style={{ backgroundColor: segment.color }}
            className="block h-full"
          />
        ))}
      </div>
      {quote.discount > 0 && (
        <motion.span
          title={`Offer ${quote.appliedOffer?.code}: −₹${quote.discount}`}
          initial={{ width: 0 }}
          animate={{ width: `${quote.discount * scale}%` }}
          transition={{ duration: 0.7, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="absolute right-0 top-0 block h-full bg-gradient-to-r from-lime to-lime-deep"
        />
      )}
    </div>
  );
}

export function CostLegend() {
  const items = [
    { label: "Food", color: "var(--color-cost-food)" },
    { label: "Packaging", color: "var(--color-cost-packaging)" },
    { label: "Delivery", color: "var(--color-cost-delivery)" },
    { label: "Surge", color: "var(--color-cost-surge)" },
    { label: "GST", color: "var(--color-cost-tax)" },
    { label: "Offer", color: "var(--color-lime)" },
  ];
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-1.5">
          <span
            aria-hidden
            style={{ backgroundColor: item.color }}
            className="h-2 w-2 rounded-full border border-ink/10"
          />
          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">
            {item.label}
          </span>
        </li>
      ))}
    </ul>
  );
}
