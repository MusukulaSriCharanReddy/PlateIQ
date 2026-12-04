import { Minus, Plus } from "lucide-react";
import { getPlatform } from "@shared/catalogue/platforms";
import { formatRupees } from "@shared/lib/format";
import type { Quote } from "@shared/domain";
import { cn } from "@/lib/utils";

interface SavingsCalculatorProps {
  quantity: number;
  onQuantityChange: (quantity: number) => void;
  addOns: number;
  onAddOnsChange: (addOns: number) => void;
  winner: Quote | undefined;
  priciest: Quote | undefined;
  basePrice: number;
}

const ADD_ON_STEPS = [0, 150, 300, 500];

export function SavingsCalculator({
  quantity,
  onQuantityChange,
  addOns,
  onAddOnsChange,
  winner,
  priciest,
  basePrice,
}: SavingsCalculatorProps) {
  const step = (delta: number) => onQuantityChange(Math.min(10, Math.max(1, quantity + delta)));
  // Menu price is platform-independent, so the cart does not jump when a
  // different platform wins.
  const cart = basePrice * quantity + addOns;
  const saving = winner && priciest ? priciest.total - winner.total : 0;

  return (
    <div className="paper-card rounded-[3px] p-4">
      <h2 className="mono-label">Savings calculator</h2>
      <p className="mt-1.5 text-[12px] leading-snug text-ink-mute">
        Fees and coupons move with the cart — see how the winner changes.
      </p>

      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="text-[13px]">Quantity</span>
        <div className="flex items-center border border-rule">
          <button
            type="button"
            onClick={() => step(-1)}
            disabled={quantity <= 1}
            aria-label="Decrease quantity"
            className="flex h-8 w-8 items-center justify-center text-ink-soft transition-colors hover:bg-paper-3 disabled:opacity-30"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <input
            type="number"
            min={1}
            max={10}
            value={quantity}
            aria-label="Quantity"
            onChange={(event) => {
              const value = Number(event.target.value);
              if (Number.isFinite(value)) onQuantityChange(Math.min(10, Math.max(1, Math.round(value))));
            }}
            className="h-8 w-10 border-x border-rule bg-transparent text-center font-mono text-sm tabular outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
          />
          <button
            type="button"
            onClick={() => step(1)}
            disabled={quantity >= 10}
            aria-label="Increase quantity"
            className="flex h-8 w-8 items-center justify-center text-ink-soft transition-colors hover:bg-paper-3 disabled:opacity-30"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-3">
        <label htmlFor="addons" className="flex items-baseline justify-between text-[13px]">
          Other items in cart
          <span className="font-mono text-[10px] text-ink-mute">₹</span>
        </label>
        <input
          id="addons"
          type="number"
          min={0}
          max={5000}
          step={50}
          value={addOns}
          onChange={(event) => {
            const value = Number(event.target.value);
            onAddOnsChange(Number.isFinite(value) ? Math.min(5000, Math.max(0, value)) : 0);
          }}
          className="mt-1.5 h-9 w-full border border-rule bg-paper-2 px-2.5 font-mono text-sm tabular outline-none transition-colors focus:border-ink"
        />
        <div className="mt-1.5 flex gap-1">
          {ADD_ON_STEPS.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => onAddOnsChange(value)}
              aria-pressed={addOns === value}
              className={cn(
                "flex-1 border py-1 font-mono text-[10px] transition-colors",
                addOns === value
                  ? "border-ink bg-ink text-paper"
                  : "border-rule text-ink-mute hover:border-ink hover:text-ink",
              )}
            >
              {value === 0 ? "None" : `+${value}`}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 border-t-2 border-ink pt-3">
        <p className="mono-label">Cart · {formatRupees(cart)}</p>
        {winner ? (
          <>
            <p className="mt-1 font-display text-[15px] font-semibold leading-tight">
              {getPlatform(winner.platformId).shortName} still wins at{" "}
              <span className="font-mono">{formatRupees(winner.total)}</span>
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-ink-soft">
              {saving > 0 ? `Saves ${formatRupees(saving)} vs the priciest app` : "All apps cost the same"}
            </p>
            {winner.appliedOffer && (
              <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-mute">
                {winner.appliedOffer.code} applied
              </p>
            )}
          </>
        ) : (
          <p className="mt-1 text-[13px] text-ink-mute">No platform matches the filters.</p>
        )}
      </div>
    </div>
  );
}
