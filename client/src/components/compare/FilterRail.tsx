import { Check } from "lucide-react";
import type { Filters, SortKey } from "@shared/domain";
import { countActiveFilters, DEFAULT_FILTERS } from "@/lib/compare";
import { cn } from "@/lib/utils";

interface FilterRailProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
  resultCount: number;
  totalCount: number;
  showVegFilter?: boolean;
}

const SORTS: Array<{ key: SortKey; label: string }> = [
  { key: "cheapest", label: "Cheapest" },
  { key: "fastest", label: "Fastest" },
  { key: "value", label: "Best value" },
];

const ETA_OPTIONS: Array<{ value: number | null; label: string }> = [
  { value: null, label: "Any" },
  { value: 30, label: "≤30" },
  { value: 40, label: "≤40" },
  { value: 50, label: "≤50" },
];

function Toggle({
  checked,
  label,
  hint,
  onChange,
}: {
  checked: boolean;
  label: string;
  hint?: string;
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-start gap-2.5 py-2 text-left"
    >
      <span
        className={cn(
          "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center border transition-colors",
          checked ? "border-ink bg-ink text-lime" : "border-rule-strong bg-paper-2",
        )}
      >
        {checked && <Check className="h-3 w-3" aria-hidden />}
      </span>
      <span className="min-w-0">
        <span className="block text-[13px] leading-tight">{label}</span>
        {hint && <span className="block text-[11px] leading-tight text-ink-mute">{hint}</span>}
      </span>
    </button>
  );
}

export function FilterRail({
  filters,
  onChange,
  resultCount,
  totalCount,
  showVegFilter = true,
}: FilterRailProps) {
  const active = countActiveFilters(filters);

  return (
    <div className="paper-card p-4">
      <div className="flex items-baseline justify-between">
        <h2 className="mono-label">Refine</h2>
        <span className="font-mono text-[10px] text-ink-mute">
          {resultCount}/{totalCount}
        </span>
      </div>

      <div className="mt-3">
        <p className="mono-label mb-1.5">Sort by</p>
        <div className="grid grid-cols-3 border border-rule">
          {SORTS.map((sort, index) => (
            <button
              key={sort.key}
              type="button"
              onClick={() => onChange({ ...filters, sort: sort.key })}
              aria-pressed={filters.sort === sort.key}
              className={cn(
                "px-1 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors",
                index > 0 && "border-l border-rule",
                filters.sort === sort.key
                  ? "bg-ink text-paper"
                  : "text-ink-soft hover:bg-paper-3",
              )}
            >
              {sort.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4">
        <p className="mono-label mb-1.5">Max delivery time</p>
        <div className="flex gap-1.5">
          {ETA_OPTIONS.map((option) => (
            <button
              key={option.label}
              type="button"
              onClick={() => onChange({ ...filters, maxEta: option.value })}
              aria-pressed={filters.maxEta === option.value}
              className={cn(
                "flex-1 border py-1 font-mono text-[11px] tracking-[0.06em] transition-colors",
                filters.maxEta === option.value
                  ? "border-ink bg-ink text-paper"
                  : "border-rule text-ink-soft hover:border-ink",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 border-t border-dashed border-rule pt-2">
        {showVegFilter && (
          <Toggle
            checked={filters.vegOnly}
            label="Pure-veg kitchens only"
            onChange={(value) => onChange({ ...filters, vegOnly: value })}
          />
        )}
        <Toggle
          checked={filters.freeDeliveryOnly}
          label="Free delivery only"
          onChange={(value) => onChange({ ...filters, freeDeliveryOnly: value })}
        />
        <Toggle
          checked={filters.couponOnly}
          label="Offer applied only"
          onChange={(value) => onChange({ ...filters, couponOnly: value })}
        />
      </div>

      {active > 0 && (
        <button
          type="button"
          onClick={() => onChange({ ...DEFAULT_FILTERS })}
          className="mt-2 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute underline underline-offset-4 transition-colors hover:text-ink"
        >
          Reset {active} filter{active === 1 ? "" : "s"}
        </button>
      )}
    </div>
  );
}
