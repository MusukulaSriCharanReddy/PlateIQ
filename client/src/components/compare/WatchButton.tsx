import { useEffect, useState } from "react";
import { Bell, BellRing } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { formatRupees } from "@shared/lib/format";
import type { City, Dish } from "@shared/domain";
import { addWatch, findWatch, removeWatch } from "@/lib/watchlist";

/** Lets the user pin a dish and set the price they would happily pay. */
export function WatchButton({ dish, city, area, current }: { dish: Dish; city: City; area: string; current: number }) {
  const [open, setOpen] = useState(false);
  const [target, setTarget] = useState(String(Math.max(1, current - 20)));
  const [watching, setWatching] = useState(false);

  useEffect(() => {
    const existing = findWatch(dish.id, city.id, area);
    setWatching(Boolean(existing));
    if (existing) setTarget(String(existing.target));
  }, [dish.id, city.id, area, open]);

  const save = () => {
    const value = Number(target);
    if (!Number.isFinite(value) || value <= 0) return;
    addWatch({ dishId: dish.id, cityId: city.id, area, target: Math.round(value) });
    setWatching(true);
    setOpen(false);
  };

  const stop = () => {
    const existing = findWatch(dish.id, city.id, area);
    if (existing) removeWatch(existing.id);
    setWatching(false);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={`chip ${watching ? "border-teal bg-teal-soft text-teal" : ""}`}
          aria-label={watching ? "Manage price alert" : "Watch this price"}
        >
          {watching ? <BellRing className="h-3.5 w-3.5" aria-hidden /> : <Bell className="h-3.5 w-3.5" aria-hidden />}
          {watching ? "Watching" : "Watch price"}
        </button>
      </PopoverTrigger>

      <PopoverContent align="start" className="w-[17rem] border-rule bg-paper-2 p-4">
        <p className="mono-label">Price alert</p>
        <p className="mt-1 text-[12px] leading-snug text-ink-soft">
          Get a reminder when {dish.name} in {area} drops to your target. Currently{" "}
          <span className="font-mono">{formatRupees(current)}</span>.
        </p>

        <label className="mt-3 block">
          <span className="mono-label">Alert me at or below</span>
          <div className="relative mt-1">
            <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 font-mono text-[12px] text-ink-mute">₹</span>
            <input
              type="number"
              min={1}
              value={target}
              onChange={(event) => setTarget(event.target.value)}
              className="h-9 w-full border border-rule bg-paper-2 pl-6 pr-2 font-mono text-[13px] tabular outline-none focus:border-ink"
            />
          </div>
        </label>

        <div className="mt-3 flex gap-2">
          <button type="button" onClick={save} className="btn btn-primary flex-1 justify-center py-1.5">
            Save alert
          </button>
          {watching && (
            <button type="button" onClick={stop} className="btn btn-ghost py-1.5">
              Remove
            </button>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
