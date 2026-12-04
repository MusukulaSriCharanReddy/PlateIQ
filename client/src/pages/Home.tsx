import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, ChevronRight } from "lucide-react";
import { Link, useLocation } from "wouter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { DishSearch } from "@/components/site/DishSearch";
import { CityPicker } from "@/components/site/CityPicker";
import { SampleReceipt } from "@/components/site/SampleReceipt";
import { Aurora } from "@/components/site/Aurora";
import { Ticker } from "@/components/site/Ticker";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Reveal";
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
    accent: "border-saffron",
    ink: "text-saffron",
  },
  {
    number: "02",
    title: "We rebuild the bill",
    body: "Item price, packaging, delivery, rain surge, GST and the best coupon you're eligible for — line by line, on every platform.",
    accent: "border-teal",
    ink: "text-teal",
  },
  {
    number: "03",
    title: "You see the real winner",
    body: "Ranked by what you actually pay at checkout, not the number on the menu. The gap is printed for you.",
    accent: "border-lime-deep",
    ink: "text-lime-deep",
  },
];

const CARD_ACCENTS = ["bg-lime", "bg-saffron", "bg-teal", "bg-indigo", "bg-chili", "bg-plum"];

const headlineVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.075, delayChildren: 0.05 } },
};

const wordVariants = {
  hidden: { opacity: 0, y: 26, rotate: 1.5 },
  show: { opacity: 1, y: 0, rotate: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] as const } },
};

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
        <Aurora />
        <div
          aria-hidden
          className="grid-paper pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_center,black,transparent_78%)]"
        />
        <div className="container relative grid gap-10 py-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-14 lg:py-20">
          <div>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="micro inline-flex items-center gap-2 rounded-full border border-ink/15 bg-paper-2/80 px-3 py-1.5 text-ink-soft shadow-[0_8px_20px_-16px_rgba(22,19,13,0.9)] backdrop-blur"
            >
              <span className="relative flex h-1.5 w-1.5" aria-hidden>
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-teal" />
              </span>
              Price intelligence for Indian food delivery
            </motion.p>

            <motion.h1
              variants={headlineVariants}
              initial="hidden"
              animate="show"
              className="mt-5 max-w-[16ch] font-display text-[clamp(2.6rem,6vw,4.6rem)] font-semibold leading-[0.94] tracking-[-0.03em] text-balance"
            >
              <motion.span variants={wordVariants} className="inline-block">
                Every
              </motion.span>{" "}
              <motion.span variants={wordVariants} className="inline-block">
                rupee,
              </motion.span>{" "}
              <motion.span variants={wordVariants} className="relative inline-block italic">
                <span className="relative z-10">accounted</span>
                <motion.span
                  aria-hidden
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: 0.65, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-x-0 bottom-1 z-0 h-[0.3em] origin-left rounded-[2px] bg-gradient-to-r from-lime via-lime-deep to-saffron"
                />
              </motion.span>{" "}
              <motion.span variants={wordVariants} className="inline-block">
                for.
              </motion.span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.55 }}
              className="lede mt-5 max-w-xl"
            >
              The menu price is a rumour. PlateIQ rebuilds the <strong className="font-semibold text-ink">final bill</strong> —
              delivery, packaging, surge, GST and the best coupon — across Zomato, Swiggy, EatSure, ONDC
              and brand-direct apps, then prints the winner.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.55 }}
              className="mt-7 flex flex-col gap-2 sm:flex-row"
            >
              <DishSearch onSelect={openDish} className="sm:flex-1" />
              <CityPicker
                city={city}
                area={area}
                onChange={handleLocation}
                className="sm:h-14 sm:w-[13.5rem]"
              />
            </motion.div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="mono-label">Popular</span>
              {trending.slice(0, 4).map((dish) => (
                <button
                  key={dish.id}
                  type="button"
                  onClick={() => openDish(dish)}
                  className="chip"
                >
                  <VegMark veg={dish.veg} className="h-2.5 w-2.5" />
                  {dish.name}
                </button>
              ))}
            </div>

            <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-3 border-t border-dashed border-rule pt-5">
              {[
                { value: `${PLATFORMS.length}`, label: "platforms per dish", ink: "text-teal" },
                { value: String(CITIES.length), label: "cities live", ink: "text-saffron" },
                { value: "6", label: "fee lines normalised", ink: "text-chili" },
              ].map((stat) => (
                <div key={stat.label}>
                  <dt className={`font-mono text-xl font-semibold tabular ${stat.ink}`}>{stat.value}</dt>
                  <dd className="mono-label">{stat.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative">
            <div className="micro absolute -left-6 top-6 hidden lg:block">
              <span className="block">Sample bill</span>
              <span className="block text-ink">→ {heroSample.winner.etaMinutes} min</span>
            </div>
            <motion.div
              animate={{ y: [0, -9, 0], rotate: [0, 0.35, 0] }}
              transition={{ duration: 7.5, repeat: Infinity, ease: "easeInOut" }}
            >
              <SampleReceipt comparison={heroSample} />
            </motion.div>
            <p className="mono-label mt-4 text-center">
              Updates with your city
            </p>
          </div>
        </div>
      </section>

      <Ticker />

      {/* ---------------- Trending ---------------- */}
      <section className="container section">
        <Reveal className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mono-label">Popular right now</p>
            <h2 className="section-title">
              The dishes people overpay for
            </h2>
          </div>
          <p className="section-intro max-w-sm text-ink-mute">
            Delivered price from {city.name} / {area}, with every fee included.
          </p>
        </Reveal>

        <Stagger className="mt-6 grid gap-px overflow-hidden rounded-md border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-3">
          {samples.map(({ dish, winner }, index) => (
            <StaggerItem key={dish.id} className="bg-paper-2">
              <Link
                href={`/compare/${dish.id}?city=${city.id}&area=${encodeURIComponent(area)}`}
                className="group relative flex h-full flex-col p-5 transition-colors hover:bg-paper-2"
              >
                <span
                  aria-hidden
                  className={`absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100 ${CARD_ACCENTS[index % CARD_ACCENTS.length]}`}
                />

                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] text-ink-mute tabular">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="mono-label">{dish.category}</span>
                </div>

                <div className="mt-3 flex items-start gap-2">
                  <VegMark veg={dish.veg} className="mt-1" />
                  <h3 className="font-display text-xl font-semibold leading-tight">{dish.name}</h3>
                </div>

                <div className="mt-auto flex items-end justify-between pt-5">
                  <div>
                    <p className="mono-label">Delivered from</p>
                    <p className="font-mono text-xl font-semibold tabular">
                      {formatRupees(winner.total)}
                    </p>
                  </div>
                  <span className="mono-label inline-flex items-center gap-1 text-ink-soft transition-all duration-200 group-hover:gap-2 group-hover:text-ink">
                    Compare
                    <ChevronRight className="h-3 w-3" aria-hidden />
                  </span>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>

      </section>

      {/* ---------------- Features ---------------- */}
      <section className="container section">
        <Reveal>
          <p className="mono-label">Beyond a price check</p>
          <h2 className="section-title max-w-xl">
            Real data when you have it, real follow-through when you don't.
          </h2>
        </Reveal>

        <Stagger className="mt-6 grid gap-3 md:grid-cols-3">
          {[
            {
              title: "Live where it's open",
              body: "Point PlateIQ at an ONDC gateway and that column becomes a real Beckn search. For the closed apps, type the checkout amount you see and it wins over the simulation.",
              href: `/compare/${heroSample.dish.id}?city=${city.id}&area=${encodeURIComponent(area)}`,
              cta: "Connect data",
              accent: "text-teal",
            },
            {
              title: "A watchlist that remembers",
              body: "Set the price you'd happily pay. PlateIQ keeps a 14-day line per platform and tells you the moment the cheapest bill crosses your number.",
              href: "/watchlist",
              cta: "Open watchlist",
              accent: "text-indigo",
            },
            {
              title: "Every coupon, explained",
              body: "All the codes across all five platforms, which one was applied, and exactly how much more you'd need to add to unlock the rest.",
              href: `/compare/${heroSample.dish.id}?city=${city.id}&area=${encodeURIComponent(area)}`,
              cta: "See coupons",
              accent: "text-saffron",
            },
          ].map((feature) => (
            <StaggerItem key={feature.title}>
              <Link
                href={feature.href}
                className="hover-lift group flex h-full flex-col rounded-md border border-rule bg-paper-2 p-5"
              >
                <h3 className="font-display text-xl font-semibold leading-tight">{feature.title}</h3>
                <p className="section-intro mt-2 flex-1">{feature.body}</p>
                <span className={`mono-label mt-4 inline-flex items-center gap-1 ${feature.accent}`}>
                  {feature.cta}
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </span>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>

        <div className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { href: "/savings", title: "Monthly receipt", body: "What you spent, saved and left on the table.", accent: "border-l-teal" },
            { href: "/freshness", title: "Data freshness", body: "How much of the ledger is live, checked or simulated.", accent: "border-l-indigo" },
            { href: "/kitchen", title: "Kitchen desk", body: "For restaurants: fee load and where you sit on the ladder.", accent: "border-l-saffron" },
            { href: `/restaurants/${heroSample.dish.id}?city=${city.id}&area=${encodeURIComponent(area)}`, title: "Restaurant board", body: "Every kitchen that delivers the dish, compared.", accent: "border-l-chili" },
          ].map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className={`hover-lift border border-rule border-l-[3px] bg-paper-2 p-3.5 ${tool.accent}`}
            >
              <p className="font-display text-base font-semibold">{tool.title}</p>
              <p className="mt-0.5 text-[11px] leading-snug text-ink-mute">{tool.body}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------------- How it works ---------------- */}
      <section id="how" className="scroll-mt-20 border-y border-rule bg-paper-2/70">
        <div className="container section">
          <Reveal>
            <p className="mono-label">How it works</p>
            <h2 className="section-title max-w-xl">
              Three steps between you and the honest price.
            </h2>
          </Reveal>

          <Stagger className="mt-8 grid gap-6 md:grid-cols-3">
            {STEPS.map((step) => (
              <StaggerItem key={step.number}>
                <div className={`relative border-t-2 pt-4 ${step.accent}`}>
                  <span className={`font-mono text-[11px] tracking-[0.12em] ${step.ink}`}>
                    {step.number}
                  </span>
                  <h3 className="mt-2 font-display text-xl font-semibold">{step.title}</h3>
                  <p className="section-intro mt-1.5">{step.body}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* ---------------- Fee anatomy ---------------- */}
      <section id="fees" className="container section scroll-mt-20">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <Reveal>
            <p className="mono-label">Fee anatomy</p>
            <h2 className="section-title max-w-md">
              The {formatRupees(heroSample.dish.basePrice)} {heroSample.dish.name.toLowerCase()} that
              really costs <span className="whitespace-nowrap text-gradient-warm">₹{heroSample.winner.total}</span>.
            </h2>
            <p className="section-intro mt-4 max-w-md">
              Every platform prices the same plate differently. Mark-ups on the menu, packaging per
              item, delivery that's free only above a threshold, rain surge, two GST rates and
              coupons that need a bigger cart than you have. PlateIQ puts all six lines side by side
              so the cheapest menu isn't mistaken for the cheapest order.
            </p>

            <ul className="mt-6 space-y-2.5">
              {[
                { text: "Menu mark-ups up to 12% on aggregators", dot: "bg-saffron" },
                { text: "Delivery free only above ₹249–₹399 — except EatSure", dot: "bg-teal" },
                { text: "Surge hits at peak hours and in rain", dot: "bg-chili" },
                { text: "Coupons quietly need a ₹149–₹599 cart", dot: "bg-indigo" },
              ].map((item) => (
                <li key={item.text} className="section-intro flex items-start gap-2.5">
                  <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${item.dot}`} aria-hidden />
                  {item.text}
                </li>
              ))}
            </ul>

            <Link
              href={`/compare/${heroSample.dish.id}?city=${city.id}&area=${encodeURIComponent(area)}`}
              className="btn btn-primary mt-7"
            >
              See the full comparison
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </Reveal>

          <Reveal delay={0.1} className="paper-card p-5 sm:p-7">
            <div className="flex items-baseline justify-between">
              <h3 className="font-display text-xl font-semibold">{heroSample.winner.restaurant}</h3>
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
              <span className="mono-label text-ink">You pay</span>
              <span className="font-mono text-2xl font-semibold tabular">
                {formatRupees(heroSample.winner.total)}
              </span>
            </div>

            <p className="mono-label mt-3 leading-relaxed">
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
          </Reveal>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
