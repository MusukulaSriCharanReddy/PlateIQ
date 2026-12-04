import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { findDishes } from "@shared/catalogue/dishes";
import { formatRupees } from "@shared/lib/format";
import type { Dish } from "@shared/domain";
import { VegMark } from "@/components/ui/veg-mark";
import { cn } from "@/lib/utils";

interface DishSearchProps {
  onSelect: (dish: Dish) => void;
  placeholder?: string;
  size?: "lg" | "sm";
  initialValue?: string;
  autoFocus?: boolean;
  className?: string;
}

export function DishSearch({
  onSelect,
  placeholder = "Search a dish — biryani, pizza, dosa…",
  size = "lg",
  initialValue = "",
  autoFocus,
  className,
}: DishSearchProps) {
  const [query, setQuery] = useState(initialValue);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();

  const suggestions = useMemo(() => findDishes(query), [query]);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  useEffect(() => setActive(0), [query]);

  const commit = (dish: Dish) => {
    setQuery(dish.name);
    setOpen(false);
    onSelect(dish);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActive((index) => Math.min(index + 1, Math.max(suggestions.length - 1, 0)));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const dish = suggestions[active] ?? suggestions[0];
      if (dish) commit(dish);
    } else if (event.key === "Escape") {
      setOpen(false);
      inputRef.current?.blur();
    }
  };

  const showPanel = open && suggestions.length > 0;

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      <div
        className={cn(
          "flex items-center gap-3 border bg-paper-2 transition-colors",
          showPanel ? "border-ink" : "border-rule hover:border-rule-strong",
          size === "lg" ? "h-14 px-4" : "h-10 px-3",
        )}
      >
        <Search
          className={cn("shrink-0 text-ink-mute", size === "lg" ? "h-5 w-5" : "h-4 w-4")}
          aria-hidden
        />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={showPanel}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showPanel ? `${listId}-${active}` : undefined}
          aria-label="Search for a dish"
          value={query}
          autoFocus={autoFocus}
          placeholder={placeholder}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          className={cn(
            "min-w-0 flex-1 bg-transparent outline-none placeholder:text-ink-mute",
            size === "lg" ? "text-base" : "text-sm",
          )}
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setOpen(false);
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="shrink-0 rounded-[2px] p-1 text-ink-mute transition-colors hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {showPanel && (
        <ul
          id={listId}
          role="listbox"
          className="absolute left-0 right-0 top-[calc(100%+4px)] z-40 max-h-[22rem] overflow-auto border border-ink bg-paper-2 shadow-[6px_6px_0_rgba(20,18,14,0.12)]"
        >
          {suggestions.map((dish, index) => (
            <li
              key={dish.id}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === active}
              tabIndex={-1}
              onMouseEnter={() => setActive(index)}
              onClick={() => commit(dish)}
              className={cn(
                "flex w-full items-center gap-3 px-4 py-3 text-left transition-colors",
                index === active ? "bg-lime/45" : "hover:bg-paper-3",
                index > 0 && "border-t border-dashed border-rule",
              )}
            >
              <VegMark veg={dish.veg} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{dish.name}</span>
                <span className="mono-label">
                  {dish.category} · {dish.code}
                </span>
              </span>
              <span className="font-mono text-xs text-ink-mute">
                ~{formatRupees(dish.basePrice)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
