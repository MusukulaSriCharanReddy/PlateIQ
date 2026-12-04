import { useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronLeft, RotateCcw } from "lucide-react";
import { Link, useLocation, useParams } from "wouter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { DishSearch } from "@/components/site/DishSearch";
import { Reveal } from "@/components/motion/Reveal";
import { VegMark } from "@/components/ui/veg-mark";
import { VerdictCard } from "@/components/compare/VerdictCard";
import { SourceStrip } from "@/components/compare/SourceStrip";
import { LiveSettingsSheet } from "@/components/compare/LiveSettingsSheet";
import { WatchButton } from "@/components/compare/WatchButton";
import { ShareBar } from "@/components/compare/ShareBar";
import { CouponExplorer } from "@/components/compare/CouponExplorer";
import { CompareTools } from "@/components/compare/CompareTools";
import { ShareCardButton } from "@/components/compare/ShareCardButton";
import { SponsoredSlot } from "@/components/compare/SponsoredSlot";
import { LedgerTable } from "@/components/compare/LedgerTable";
import { PlatformCard } from "@/components/compare/PlatformCard";
import { DrilldownSheet } from "@/components/compare/DrilldownSheet";
import { FilterRail } from "@/components/compare/FilterRail";
import { SavingsCalculator } from "@/components/compare/SavingsCalculator";
import { StickyBar } from "@/components/compare/StickyBar";
import { CostLegend } from "@/components/compare/CostBar";
import NotFound from "@/pages/NotFound";
import { useComparison } from "@/hooks/useComparison";
import { applyFilters, cheapestOf, countActiveFilters, DEFAULT_FILTERS } from "@/lib/compare";
import { loadLocation, saveLocation } from "@/lib/prefs";
import { useI18n } from "@/lib/i18n";
import { priceHistory } from "@/lib/history";
import { getDish, DISHES } from "@shared/catalogue/dishes";
import { CITIES, getCity } from "@shared/catalogue/cities";
import { PLATFORMS } from "@shared/catalogue/platforms";
import type { City, Dish, Filters, Quote } from "@shared/domain";

function initialQuery(): URLSearchParams {
  if (typeof window === "undefined") return new URLSearchParams();
  return new URLSearchParams(window.location.search);
}

export default function Compare() {
  const params = useParams<{ dishId: string }>();
  const [, navigate] = useLocation();
  const { t } = useI18n();

  const dish = getDish(params.dishId ?? "");
  const stored = useMemo(() => loadLocation(), []);
  const [query] = useState(initialQuery);

  const initialCity = getCity(query.get("city") ?? "") ?? stored.city;
  const [city, setCity] = useState<City>(initialCity);
  const [area, setArea] = useState(
    initialCity.areas.includes(query.get("area") ?? "") ? (query.get("area") as string) : initialCity.areas[0],
  );

  const [quantity, setQuantity] = useState(() => {
    const value = Number(query.get("qty"));
    return Number.isFinite(value) && value >= 1 && value <= 10 ? Math.round(value) : 1;
  });
  const [addOns, setAddOns] = useState(() => {
    const value = Number(query.get("add"));
    return Number.isFinite(value) && value > 0 ? Math.min(5000, Math.round(value)) : 0;
  });
  const [filters, setFilters] = useState<Filters>({ ...DEFAULT_FILTERS });
  const [selected, setSelected] = useState<Quote | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Keep the location in the URL so comparisons are shareable.
  useEffect(() => {
    if (!dish) return;
    const next = new URLSearchParams({
      city: city.id,
      area,
      qty: String(quantity),
      add: String(addOns),
    });
    window.history.replaceState(null, "", `/compare/${dish.id}?${next.toString()}`);
  }, [dish, city, area, quantity, addOns]);

  useEffect(() => {
    if (dish) document.title = `${dish.name} price comparison — PlateIQ`;
    return () => {
      document.title = "PlateIQ — Every rupee, accounted for";
    };
  }, [dish]);

  const { comparison, loading, error, statuses, notices } = useComparison({
    dish: dish ?? null,
    city,
    area,
    quantity,
    addOns,
  });

  const visibleQuotes = useMemo(
    () => (comparison ? applyFilters(comparison.quotes, filters) : []),
    [comparison, filters],
  );

  const winner = cheapestOf(visibleQuotes);
  const priciest = visibleQuotes.length
    ? [...visibleQuotes].sort((a, b) => b.total - a.total)[0]
    : undefined;
  const maxBar = visibleQuotes.length
    ? Math.max(...visibleQuotes.map((quote) => quote.subtotal))
    : 0;
  const priceRank = useMemo(() => {
    const ranks = new Map<string, number>();
    [...visibleQuotes]
      .sort((a, b) => a.total - b.total)
      .forEach((quote, index) => ranks.set(quote.platformId, index + 1));
    return ranks;
  }, [visibleQuotes]);
  const activeFilters = countActiveFilters(filters);

  if (!dish) return <NotFound />;

  const handleLocation = (nextCity: City, nextArea: string) => {
    setCity(nextCity);
    setArea(nextArea);
    saveLocation(nextCity, nextArea);
  };

  const openDish = (next: Dish) => {
    const nextParams = new URLSearchParams({ city: city.id, area, qty: String(quantity) });
    navigate(`/compare/${next.id}?${nextParams.toString()}`);
    setFilters({ ...DEFAULT_FILTERS });
    setAddOns(0);
    setSelected(null);
    setSheetOpen(false);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  };

  const openBill = (quote: Quote) => {
    setSelected(quote);
    setSheetOpen(true);
  };

  const alternatives = DISHES.filter(
    (item) => item.id !== dish.id && item.category === dish.category,
  ).slice(0, 3);
  const fallbackAlternatives = alternatives.length
    ? alternatives
    : DISHES.filter((item) => item.id !== dish.id).slice(0, 3);

  return (
    <div className="min-h-screen pb-20 lg:pb-0">
      <SiteHeader
        city={city}
        area={area}
        onLocationChange={handleLocation}
        backHref="/"
        backLabel="New search"
      />

      {/* Dish header */}
      <section className="border-b border-rule bg-paper-2">
        <div className="container section-tight">
          <nav aria-label="Breadcrumb" className="mono-label mb-3 flex items-center gap-1.5">
            <Link href="/" className="inline-flex items-center gap-1 transition-colors hover:text-ink">
              <ChevronLeft className="h-3 w-3" aria-hidden />
              Search
            </Link>
            <span aria-hidden>/</span>
            <span>{city.name}</span>
            <span aria-hidden>/</span>
            <span className="text-ink">{area}</span>
          </nav>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <VegMark veg={dish.veg} />
                <span className="mono-label">{dish.category} · {dish.code}</span>
              </div>
              <h1 className="mt-1.5 font-display text-3xl font-extrabold leading-tight tracking-[-0.03em] sm:text-4xl">
                {dish.name}
              </h1>
              <p className="section-intro mt-1">
                {quantity} {quantity === 1 ? "portion" : "portions"} ·{" "}
                {PLATFORMS.length} platforms · fees, surge, GST and coupons included
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <WatchButton
                  dish={dish}
                  city={city}
                  area={area}
                  current={comparison?.winner.total ?? dish.basePrice}
                />
                {comparison && <ShareBar comparison={comparison} />}
                {comparison && <ShareCardButton comparison={comparison} />}
                <Link
                  href={`/restaurants/${dish.id}?city=${city.id}&area=${encodeURIComponent(area)}`}
                  className="btn btn-ghost py-1.5"
                >
                  Restaurant board
                </Link>
              </div>
            </div>

            <DishSearch
              key={dish.id}
              size="sm"
              initialValue=""
              placeholder="Compare another dish…"
              onSelect={openDish}
              className="w-full sm:w-72"
            />
          </div>
        </div>
      </section>

      <div className="container section-tight">
        {comparison && (
          <div className="mb-4">
            <SourceStrip statuses={statuses} notices={notices} onOpenSettings={() => setSettingsOpen(true)} />
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[272px_minmax(0,1fr)] lg:items-start">
          {/* ---------- Rail ---------- */}
          <aside
            aria-busy={loading}
            className={`space-y-4 transition-opacity lg:sticky lg:top-20 ${loading ? "opacity-50" : ""}`}
          >
            <details className="group lg:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between border border-rule bg-paper-2 px-4 py-3">
                <span className="font-mono text-[11px] uppercase tracking-[0.12em]">
                  Filters &amp; sort
                  {activeFilters > 0 && (
                    <span className="ml-2 bg-ink px-1.5 py-0.5 text-[10px] text-lime">{activeFilters}</span>
                  )}
                </span>
                <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" aria-hidden />
              </summary>
              <div className="mt-3">
                <FilterRail
                  filters={filters}
                  onChange={setFilters}
                  resultCount={visibleQuotes.length}
                  totalCount={comparison?.quotes.length ?? PLATFORMS.length}
                  showVegFilter={dish.veg}
                />
              </div>
            </details>

            <div className="hidden lg:block">
              <FilterRail
                filters={filters}
                onChange={setFilters}
                resultCount={visibleQuotes.length}
                totalCount={comparison?.quotes.length ?? PLATFORMS.length}
                showVegFilter={dish.veg}
              />
            </div>

            <SavingsCalculator
              quantity={quantity}
              onQuantityChange={setQuantity}
              addOns={addOns}
              onAddOnsChange={setAddOns}
              winner={winner}
              priciest={priciest}
              basePrice={dish.basePrice}
            />

            <div className="rounded-[3px] border border-dashed border-rule p-3">
              <p className="mono-label">How the total is built</p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-ink-soft">
                item × qty + other items + packaging + delivery + surge + GST (5% food, 18%
                delivery) − best eligible offer. Rounded to the rupee.
              </p>
            </div>
          </aside>

          {/* ---------- Main ---------- */}
          <main className="space-y-6">
            {loading && (
              <div
                role="status"
                className="relative flex h-[290px] items-center justify-center overflow-hidden rounded-md text-paper"
                style={{
                  background: "linear-gradient(135deg, #16130d 0%, #17210f 46%, #0f1a2e 100%)",
                }}
              >
                <div
                  aria-hidden
                  className="animate-pulse absolute -left-20 -top-24 h-64 w-64 rounded-full opacity-30 blur-3xl"
                  style={{ background: "radial-gradient(circle, #ccf250, transparent 70%)" }}
                />
                <span className="micro relative flex items-center gap-2 text-paper/60">
                  <span className="h-1.5 w-1.5 animate-ping rounded-full bg-lime" aria-hidden />
                  Rebuilding the bill…
                </span>
              </div>
            )}

            {!loading && error && (
              <div className="paper-card p-6">
                <h2 className="font-display text-xl font-semibold">We couldn't build this comparison</h2>
                <p className="section-intro mt-1">{error}</p>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="btn btn-outline mt-3"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden />
                  Try again
                </button>
              </div>
            )}

            {!loading && winner && priciest && comparison && (
              <>
                <Reveal y={12}>
                  <VerdictCard
                    winner={winner}
                    priciest={priciest}
                    quantity={quantity}
                    comparedCount={visibleQuotes.length}
                    totalCount={comparison.quotes.length}
                    onViewBill={() => openBill(winner)}
                  />
                </Reveal>

                <section aria-labelledby="ledger-heading">
                  <Reveal>
                    <div className="flex flex-wrap items-end justify-between gap-3">
                      <div>
                        <p className="mono-label">{t("compare.lineByLine")}</p>
                        <h2 id="ledger-heading" className="font-display text-2xl font-bold tracking-[-0.02em] sm:text-[28px]">
                          {t("compare.theLedger")}
                        </h2>
                        <p className="mt-0.5 text-[12px] text-ink-mute">
                          {t("compare.ledgerHint")}
                        </p>
                      </div>
                      <CostLegend />
                    </div>
                  </Reveal>

                  <div className="mt-4">
                    <LedgerTable
                      quotes={visibleQuotes}
                      winnerId={winner.platformId}
                      maxBar={maxBar}
                      onSelect={openBill}
                    />
                    <div className="grid gap-3 sm:grid-cols-2 xl:hidden">
                      {visibleQuotes.map((quote, index) => (
                        <div
                          key={quote.platformId}
                          className="animate-rise"
                          style={{ animationDelay: `${index * 40}ms` }}
                        >
                          <PlatformCard
                            quote={quote}
                            rank={priceRank.get(quote.platformId) ?? index + 1}
                            isWinner={quote.platformId === winner.platformId}
                            maxBar={maxBar}
                            history={priceHistory(dish.id, city.id, area, quote.platformId, quote.total)}
                            onSelect={() => openBill(quote)}
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <p className="mono-label mt-4 leading-relaxed">
                    {t("compare.simulatedQuotes")} · sorted by {filters.sort} · generated{" "}
                    {new Date(comparison.generatedAt).toLocaleTimeString("en-IN", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </section>

                <CouponExplorer quotes={visibleQuotes} />

                <CompareTools
                  comparison={comparison}
                  dish={dish}
                  city={city}
                  area={area}
                  quantity={quantity}
                  addOns={addOns}
                  onApplyAddOn={setAddOns}
                />

                <SponsoredSlot comparison={comparison} />
              </>
            )}

            {!loading && comparison && visibleQuotes.length === 0 && (
              <div className="paper-card p-6 sm:p-8">
                <p className="mono-label">No match</p>
                <h2 className="section-title">Nothing survives those filters.</h2>
                <p className="section-intro mt-2 max-w-md">
                  All {comparison.quotes.length} platforms were filtered out — usually the ETA cap
                  or the free-delivery requirement is doing it. Loosen one, or try a nearby dish.
                </p>

                <button
                  type="button"
                  onClick={() => setFilters({ ...DEFAULT_FILTERS })}
                  className="btn btn-primary mt-4"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden />
                  Reset filters
                </button>

                <div className="mt-6 border-t border-dashed border-rule pt-4">
                  <p className="mono-label mb-2">Nearby dishes</p>
                  <div className="flex flex-wrap gap-1.5">
                    {fallbackAlternatives.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => openDish(item)}
                        className="chip"
                      >
                        <VegMark veg={item.veg} className="h-2.5 w-2.5" />
                        {item.name}
                      </button>
                    ))}
                  </div>
                  <p className="mono-label mb-2 mt-6">Other cities</p>
                  <div className="flex flex-wrap gap-1.5">
                    {CITIES.filter((item) => item.id !== city.id)
                      .slice(0, 4)
                      .map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleLocation(item, item.areas[0])}
                          className="chip chip-mono"
                        >
                          {item.name}
                        </button>
                      ))}
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      <DrilldownSheet
        quote={selected}
        dish={dish}
        city={city}
        comparison={comparison}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
      />
      <LiveSettingsSheet
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        dish={dish}
        city={city}
        area={area}
      />
      <StickyBar
        winner={loading ? undefined : winner}
        saving={priciest && winner ? priciest.total - winner.total : 0}
      />
      <SiteFooter />
    </div>
  );
}
