import { useMemo, useState } from "react";
import { ArrowRight, ChevronRight } from "lucide-react";
import { Link, useLocation } from "wouter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { DishSearch } from "@/components/site/DishSearch";
import { CityPicker } from "@/components/site/CityPicker";
import { SampleReceipt } from "@/components/site/SampleReceipt";
import { VegMark } from "@/components/ui/veg-mark";
import { compare } from "@shared/providers";
import { trendingDishes } from "@shared/catalogue/dishes";
import { PLATFORMS } from "@shared/catalogue/platforms";
import { CITIES } from "@shared/catalogue/cities";
import { formatRupees } from "@shared/lib/format";
import type { City, Dish } from "@shared/domain";
import { loadLocation, saveLocation } from "@/lib/prefs";

const STEPS = [
  {
    number: "01",
    title: "Name the dish",
    body: "Type what you actually want to eat and pick your neighbourhood. No login, no scrolling through menus.",
  },
  {
    number: "02",
    title: "We rebuild the bill",
    body: "Item price, packaging, delivery, rain surge, GST and the best coupon you're eligible for — line by line, on every platform.",
  },
  {
    number: "03",
    title: "You see the real winner",
    body: "Ranked by what you actually pay at checkout, not the number on the menu. The gap is printed for you.",
  },
];

export default function Home() {
  const [, navigate] = useLocation();
  const stored = useMemo(() => loadLocation(), []);
  const [city, setCity] = useState<City>(stored.city);
  const [area, setArea] = useState(stored.area);

  const trending = useMemo(() => trendingDishes(), []);

  const samples = useMemo(() => {
    return trending.map((dish) => ({
      dish,
      winner: compare({ dish, city, area, quantity: 1, addOns: 0 }).winner,
    }));
  }, [trending, city, area]);

  const heroSample = useMemo(
    () =>
      compare({
        dish: trending[0],
        city,
        area,
        quantity: 1,
        addOns: 0,
      }),
    [trending, city, area],
  );

  const handleLocation = (nextCity: City, nextArea: string) => {
    setCity(nextCity);
    setArea(nextArea);
    saveLocation(nextCity, nextArea);
  };

  const openDish = (dish: Dish) => {
    const params = new URLSearchParams({ city: city.id, area });
    navigate(`/compare/${dish.id}?${params.toString()}`);
  };

  return (
    <div className="min-h-screen">
      <SiteHeader city={city} area={area} onLocationChange={handleLocation} />

      {/* ---------------- Hero ---------------- */}
      <section className="relative overflow-hidden border-b border-rule">
        <div
          aria-hidden
          className="grid-paper pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black,transparent_78%)]"
        />
        <div className="container relative grid gap-10 py-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-14 lg:py-20">
          <div>
            <p className="inline-flex items-center gap-2 border border-ink/15 bg-paper-2 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-soft">
              <span className="h-1.5 w-1.5 rounded-full bg-lime-deep" aria-hidden />
              Price intelligence for Indian food delivery
            </p>

            <h1 className="mt-5 max-w-[16ch] font-display text-[clamp(2.5rem,6vw,4.4rem)] font-extrabold leading-[0.92] tracking-[-0.035em] text-balance">
              Every rupee,{" "}
              <span className="relative inline-block">
                <span className="relative z-10">accounted</span>
                <span
                  aria-hidden
                  className="absolute inset-x-0 bottom-1 z-0 h-[0.32em] bg-lime"
                />
              </span>{" "}
              for.
            </h1>

            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-ink-soft sm:text-base">
              The menu price is a rumour. PlateIQ rebuilds the <strong className="font-semibold text-ink">final bill</strong> —
              delivery, packaging, surge, GST and the best coupon — across Zomato, Swiggy, EatSure, ONDC
              and brand-direct apps, then prints the winner.
            </p>

            <div className="mt-7 flex flex-col gap-2 sm:flex-row">
              <DishSearch onSelect={openDish} className="sm:flex-1" />
              <CityPicker
                city={city}
                area={area}
                onChange={handleLocation}
                className="sm:h-14 sm:w-[13.5rem]"
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-mute">
                Popular
              </span>
              {trending.slice(0, 4).map((dish) => (
                <button
                  key={dish.id}
                  type="button"
                  onClick={() => openDish(dish)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-rule bg-paper-2 px-2.5 py-1 text-[12px] transition-colors hover:border-ink"
                >
                  <VegMark veg={dish.veg} className="h-2.5 w-2.5" />
                  {dish.name}
                </button>
              ))}
            </div>

            <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-3 border-t border-dashed border-rule pt-5">
              {[
                { value: `${PLATFORMS.length}`, label: "platforms per dish" },
                { value: String(CITIES.length), label: "cities live" },
                { value: "6", label: "fee lines normalised" },
              ].map((stat) => (
                <div key={stat.label}>
                  <dt className="font-mono text-xl font-semibold tabular">{stat.value}</dt>
                  <dd className="mono-label">{stat.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative">
            <div className="absolute -left-6 top-6 hidden font-mono text-[10px] uppercase tracking-[0.18em] text-ink-mute lg:block">
              <span className="block">Sample bill</span>
              <span className="block text-ink">→ {heroSample.winner.etaMinutes} min</span>
            </div>
            <SampleReceipt comparison={heroSample} />
            <p className="mt-4 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-ink-mute">
              Updates with your city
            </p>
          </div>
        </div>
      </section>

      {/* ---------------- Trending ---------------- */}
      <section className="container py-12 lg:py-16">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mono-label">Popular right now</p>
            <h2 className="mt-1.5 font-display text-2xl font-bold sm:text-3xl">
              The dishes people overpay for
            </h2>
          </div>
          <p className="max-w-sm text-[13px] leading-relaxed text-ink-mute">
            Delivered price from {city.name} / {area}, with every fee included.
          </p>
        </div>

        <ul className="mt-6 grid gap-px overflow-hidden rounded-[3px] border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-3">
          {samples.map(({ dish, winner }, index) => (
            <li key={dish.id} className="bg-paper-2">
              <Link
                href={`/compare/${dish.id}?city=${city.id}&area=${encodeURIComponent(area)}`}
                className="group flex h-full flex-col p-5 transition-colors hover:bg-lime/15"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] text-ink-mute tabular">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">
                    {dish.category}
                  </span>
                </div>

                <div className="mt-3 flex items-start gap-2">
                  <VegMark veg={dish.veg} className="mt-1" />
                  <h3 className="font-display text-lg font-semibold leading-tight">{dish.name}</h3>
                </div>

                <div className="mt-auto flex items-end justify-between pt-5">
                  <div>
                    <p className="mono-label">Delivered from</p>
                    <p className="font-mono text-xl font-semibold tabular">
                      {formatRupees(winner.total)}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-soft transition-transform group-hover:translate-x-0.5">
                    Compare
                    <ChevronRight className="h-3 w-3" aria-hidden />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------------- How it works ---------------- */}
      <section id="how" className="scroll-mt-20 border-y border-rule bg-paper-2">
        <div className="container py-12 lg:py-16">
          <p className="mono-label">How it works</p>
          <h2 className="mt-1.5 max-w-xl font-display text-2xl font-bold sm:text-3xl">
            Three steps between you and the honest price.
          </h2>

          <ol className="mt-8 grid gap-6 md:grid-cols-3">
            {STEPS.map((step) => (
              <li key={step.number} className="relative border-t-2 border-ink pt-4">
                <span className="font-mono text-[11px] tracking-[0.1em] text-ink-mute">
                  {step.number}
                </span>
                <h3 className="mt-2 font-display text-lg font-semibold">{step.title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-ink-soft">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------------- Fee anatomy ---------------- */}
      <section id="fees" className="container scroll-mt-20 py-12 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="mono-label">Fee anatomy</p>
            <h2 className="mt-1.5 max-w-md font-display text-2xl font-bold leading-tight sm:text-3xl">
              The {formatRupees(heroSample.dish.basePrice)} {heroSample.dish.name.toLowerCase()} that
              really costs ₹<span className="text-lime-deep">{heroSample.winner.total}</span>.
            </h2>
            <p className="mt-4 max-w-md text-[14px] leading-relaxed text-ink-soft">
              Every platform prices the same plate differently. Mark-ups on the menu, packaging per
              item, delivery that's free only above a threshold, rain surge, two GST rates and
              coupons that need a bigger cart than you have. PlateIQ puts all six lines side by side
              so the cheapest menu isn't mistaken for the cheapest order.
            </p>

            <ul className="mt-6 space-y-2.5">
              {[
                "Menu mark-ups up to 12% on aggregators",
                "Delivery free only above ₹249–₹399 — except EatSure",
                "Surge hits at peak hours and in rain",
                "Coupons quietly need a ₹149–₹599 cart",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-[13px] text-ink-soft">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-ink" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>

            <Link
              href={`/compare/${heroSample.dish.id}?city=${city.id}&area=${encodeURIComponent(area)}`}
              className="mt-7 inline-flex items-center gap-2 border border-ink bg-ink px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-paper transition-colors hover:bg-lime hover:text-lime-ink"
            >
              See the full comparison
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>

          <div className="paper-card rounded-[3px] p-5 sm:p-7">
            <div className="flex items-baseline justify-between">
              <h3 className="font-display text-lg font-semibold">{heroSample.winner.restaurant}</h3>
              <span className="mono-label">{heroSample.area}</span>
            </div>
            <p className="mt-0.5 text-[12px] text-ink-mute">
              {heroSample.dish.name} · cheapest platform's bill
            </p>

            <dl className="mt-4">
              {heroSample.winner.lineItems.map((item) => (
                <div key={item.label} className="flex items-baseline gap-2 py-1.5">
                  <dt className="text-[13px] text-ink-soft">{item.label}</dt>
                  <span className="dotted-leader" aria-hidden />
                  <dd className="font-mono text-[13px] tabular">
                    {item.amount < 0
                      ? `−${formatRupees(Math.abs(item.amount))}`
                      : formatRupees(item.amount)}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-2 flex items-baseline justify-between border-t-2 border-ink pt-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em]">You pay</span>
              <span className="font-mono text-2xl font-semibold tabular">
                {formatRupees(heroSample.winner.total)}
              </span>
            </div>

            <p className="mt-3 font-mono text-[10px] uppercase leading-relaxed tracking-[0.1em] text-ink-mute">
              {formatRupees(
                heroSample.winner.total +
                  heroSample.winner.discount -
                  heroSample.winner.itemPrice * heroSample.winner.quantity -
                  heroSample.winner.addOns,
              )}{" "}
              in fees
              {heroSample.winner.discount > 0
                ? ` · ${formatRupees(heroSample.winner.discount)} off with ${heroSample.winner.appliedOffer?.code}`
                : ""}
            </p>
          </div>
        </div>
      </section>

      {/* ---------------- Footer ---------------- */}
      <footer className="border-t border-rule bg-paper-2">
        <div className="container flex flex-col gap-4 py-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-display text-lg font-bold">plate<span className="bg-lime px-1 font-mono text-base">IQ</span></p>
            <p className="mt-1 max-w-md text-[12px] leading-relaxed text-ink-mute">
              A comparison layer for food delivery in India. This preview runs on a seeded,
              simulated catalogue — fees, surge and offers are generated, not scraped from live
              platforms.
            </p>
          </div>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-mute">
            Built for the bill, not the menu
          </p>
        </div>
      </footer>
    </div>
  );
}
