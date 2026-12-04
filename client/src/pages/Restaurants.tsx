import { useMemo, useState } from "react";
import { ArrowRight, Search, Star } from "lucide-react";
import { Link, useParams } from "wouter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Reveal } from "@/components/motion/Reveal";
import { PlatformMark } from "@/components/compare/PlatformMark";
import NotFound from "@/pages/NotFound";
import { restaurantDirectory } from "@shared/engine/restaurant";
import { getDish } from "@shared/catalogue/dishes";
import { DEFAULT_CITY, getCity } from "@shared/catalogue/cities";
import { getPlatform } from "@shared/catalogue/platforms";
import { formatRupees } from "@shared/lib/format";
import { loadLocation } from "@/lib/prefs";
import { useI18n } from "@/lib/i18n";

export default function Restaurants() {
  const { t } = useI18n();
  const params = useParams<{ dishId: string }>();
  const dish = getDish(params.dishId ?? "");
  const stored = useMemo(() => loadLocation(), []);
  const [query, setQuery] = useState("");

  if (!dish) return <NotFound />;

  const city = getCity(new URLSearchParams(window.location.search).get("city") ?? "") ?? stored.city ?? DEFAULT_CITY;
  const area = city.areas.includes(new URLSearchParams(window.location.search).get("area") ?? "")
    ? (new URLSearchParams(window.location.search).get("area") as string)
    : city.areas[0];

  const entries = restaurantDirectory({ dish, city, area, quantity: 1, addOns: 0 });
  const filtered = entries.filter((entry) => entry.name.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div className="min-h-screen">
      <SiteHeader backHref={`/compare/${dish.id}?city=${city.id}&area=${encodeURIComponent(area)}`} backLabel="Back to comparison" />

      <main className="container section">
        <Reveal>
          <p className="mono-label">Restaurant board</p>
          <h1 className="section-title max-w-2xl">
            {dish.name}, kitchen by kitchen in {city.name}
          </h1>
          <p className="section-intro mt-2 max-w-xl">
            Every kitchen that could deliver this dish to {area}, what each platform charges for it,
            and where the cheapest version lives. A kitchen listed on one platform only is shown
            with a single price — that's the only place you can order it.
          </p>
        </Reveal>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <label className="relative flex-1 sm:max-w-xs">
            <span className="sr-only">Filter restaurants</span>
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-mute" aria-hidden />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Filter kitchens…"
              className="h-9 w-full border border-rule bg-paper-2 pl-8 pr-2 text-[12px] outline-none focus:border-ink"
            />
          </label>
          <span className="mono-label">{filtered.length} kitchens · {formatRupees(entries[0]?.cheapest.total ?? 0)} cheapest</span>
        </div>

        <ul className="mt-4 grid gap-2 lg:grid-cols-2">
          {filtered.map((entry, index) => (
            <Reveal key={entry.slug} delay={Math.min(index, 8) * 0.03}>
              <li className="paper-card flex h-full flex-col p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-base font-semibold">{entry.name}</h2>
                    <p className="mono-label">
                      {entry.rows.length > 1 ? `${entry.rows.length} platforms` : "Single platform"}
                    </p>
                  </div>
                  <p className="shrink-0 text-right">
                    <span className="mono-label block">From</span>
                    <span className="font-mono text-lg font-semibold tabular">{formatRupees(entry.cheapest.total)}</span>
                  </p>
                </div>

                <ul className="mt-2 divide-y divide-dashed divide-rule">
                  {entry.rows
                    .slice()
                    .sort((a, b) => a.quote.total - b.quote.total)
                    .map((row) => (
                      <li key={row.platformId} className="flex items-center gap-2 py-1.5">
                        <PlatformMark id={row.platformId} size="sm" />
                        <span className="text-[11px] text-ink-soft">{getPlatform(row.platformId).shortName}</span>
                        <span className="inline-flex items-center gap-0.5 font-mono text-[10px] text-ink-mute">
                          <Star className="h-2.5 w-2.5" aria-hidden />
                          {row.quote.rating.toFixed(1)}
                        </span>
                        <span className="ml-auto font-mono text-[11px] tabular">{formatRupees(row.quote.total)}</span>
                      </li>
                    ))}
                </ul>

                <Link
                  href={`/compare/${dish.id}?city=${city.id}&area=${encodeURIComponent(area)}`}
                  className="mono-label mt-auto inline-flex items-center gap-1 pt-2 text-ink transition-opacity hover:opacity-60"
                >
                  Full comparison
                  <ArrowRight className="h-3 w-3" aria-hidden />
                </Link>
              </li>
            </Reveal>
          ))}
        </ul>

        <p className="mono-label mt-4 leading-relaxed">
          Kitchen names come from the simulated catalogue · prices include fees, GST and coupons.
          In this simulation each platform lists its own kitchens, so most cards show a single
          platform — a partner feed would merge them into one shared directory.
        </p>
      </main>

      <SiteFooter />
    </div>
  );
}
