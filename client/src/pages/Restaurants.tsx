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

      <section className="relative overflow-hidden border-b border-rule bg-paper-2">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full opacity-30 blur-3xl"
          style={{ background: "radial-gradient(circle, #f2a71b, transparent 70%)" }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -left-20 bottom-0 h-64 w-64 rounded-full opacity-25 blur-3xl"
          style={{ background: "radial-gradient(circle, #2e3aa8, transparent 70%)" }}
        />
        <div className="container relative section-tight lg:py-12">
          <Reveal>
            <nav aria-label="Breadcrumb" className="mono-label mb-2 flex items-center gap-1.5">
              <Link href={`/compare/${dish.id}?city=${city.id}&area=${encodeURIComponent(area)}`} className="transition-colors hover:text-ink">
                {dish.name} ledger
              </Link>
              <span aria-hidden>/</span>
              <span className="text-ink">Kitchens</span>
            </nav>
            <h1 className="font-display text-3xl font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-[42px]">
              {dish.name}, kitchen by kitchen in {city.name}
            </h1>
            <p className="section-intro mt-2 max-w-xl">
              Every kitchen that could deliver this dish to {area}, what each platform charges for it,
              and where the cheapest version lives. A kitchen listed on one platform only is shown
              with a single price — that's the only place you can order it.
            </p>
          </Reveal>
        </div>
      </section>

      <main className="container py-8 lg:py-16">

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

        {filtered.length === 0 && (
          <div className="paper-card mt-4 flex flex-col items-start gap-3 p-6">
            <p className="micro">No match</p>
            <h2 className="font-display text-xl font-semibold">
              No kitchen in {area} matches “{query}”.
            </h2>
            <p className="section-intro max-w-md">
              Try a shorter search, or clear it to see all {entries.length} kitchens that deliver
              this dish.
            </p>
            <button type="button" onClick={() => setQuery("")} className="btn btn-outline">
              Clear search
            </button>
          </div>
        )}

        <ul className="mt-4 grid gap-2 lg:grid-cols-2">
          {filtered.map((entry, index) => (
            <Reveal key={entry.slug} delay={Math.min(index, 8) * 0.03}>
              <li className="paper-card hover-lift flex h-full flex-col p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-base font-semibold">
                      {entry.name}
                      {index === 0 && (
                        <span className="ml-2 rounded-[3px] bg-lime px-1.5 py-0.5 align-middle font-mono text-[9px] uppercase tracking-[0.1em] text-lime-ink">
                          Cheapest
                        </span>
                      )}
                    </h2>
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
          Kitchens come from the simulated catalogue and are cuisine-matched: a burger brand never
          sells a dosa. Where a kitchen lists the dish on several platforms it is priced side by
          side; a kitchen on one platform only shows a single price.
        </p>
      </main>

      <SiteFooter />
    </div>
  );
}
