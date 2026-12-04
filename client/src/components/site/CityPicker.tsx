import { useState } from "react";
import { ChevronDown, MapPin } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CITIES } from "@shared/catalogue/cities";
import type { City } from "@shared/domain";
import { cn } from "@/lib/utils";

interface CityPickerProps {
  city: City;
  area: string;
  onChange: (city: City, area: string) => void;
  compact?: boolean;
  className?: string;
}

export function CityPicker({ city, area, onChange, compact, className }: CityPickerProps) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "group inline-flex min-w-0 items-center gap-2 border border-rule bg-paper-2 px-3 py-2 text-left transition-colors hover:border-ink",
            compact ? "h-9" : "h-11",
            className,
          )}
          aria-label={`Delivery location: ${city.name}, ${area}. Change location`}
        >
          <MapPin className="h-4 w-4 shrink-0 text-ink-mute" aria-hidden />
          <span className="min-w-0">
            <span className="block truncate font-mono text-[11px] uppercase tracking-[0.12em] text-ink">
              {city.name}
            </span>
            <span className="block truncate text-[11px] text-ink-mute">{area}</span>
          </span>
          <ChevronDown
            className="h-4 w-4 shrink-0 text-ink-mute transition-transform group-data-[state=open]:rotate-180"
            aria-hidden
          />
        </button>
      </PopoverTrigger>

      <PopoverContent align="end" className="w-[min(92vw,26rem)] border-rule bg-paper-2 p-0">
        <div className="border-b border-dashed border-rule px-4 py-3">
          <p className="mono-label">Deliver to</p>
        </div>

        <div className="grid grid-cols-2 gap-px bg-rule">
          {CITIES.map((item) => {
            const active = item.id === city.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChange(item, item.areas[0])}
                className={cn(
                  "flex flex-col items-start gap-0.5 bg-paper-2 px-4 py-3 text-left transition-colors hover:bg-paper-3",
                  active && "bg-lime/40 hover:bg-lime/50",
                )}
              >
                <span className="font-display text-sm font-semibold">{item.name}</span>
                <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">
                  {item.state}
                </span>
              </button>
            );
          })}
        </div>

        <div className="px-4 py-3">
          <p className="mono-label mb-2">Neighbourhood in {city.name}</p>
          <div className="flex flex-wrap gap-1.5">
            {city.areas.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  onChange(city, item);
                  setOpen(false);
                }}
                className={cn(
                  "border px-2.5 py-1 font-mono text-[11px] transition-colors",
                  item === area
                    ? "border-ink bg-ink text-paper"
                    : "border-rule hover:border-ink",
                )}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
