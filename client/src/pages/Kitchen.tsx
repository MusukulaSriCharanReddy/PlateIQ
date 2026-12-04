import { useMemo, useState } from "react";
import { ArrowDownRight, ChefHat, Info } from "lucide-react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Reveal } from "@/components/motion/Reveal";
import { PlatformMark } from "@/components/compare/PlatformMark";
import { compare } from "@shared/providers";
import { DISHES } from "@shared/catalogue/dishes";
import { CITIES, DEFAULT_CITY } from "@shared/catalogue/cities";
import { getPlatform } from "@shared/catalogue/platforms";
import { formatRupees } from "@shared/lib/format";
import { useI18n } from "@/lib/i18n";

export default function Kitchen() {
  const { t } = useI18n();
  const [dishId, setDishId] = useState("chicken-biryani");
  const [cityId, setCityId] = useState(DEFAULT_CITY.id);

  const city = CITIES.find((entry) => entry.id === cityId) ?? DEFAULT_CITY;
  const dish = DISHES.find((entry) => entry.id === dishId) ?? DISHES[0];

  const comparison = useMemo(
    () => compare({ dish, city, area: city.areas[0], quantity: 1, addOns: 0 }),
    [dish, city],
  );

  const cheapest = comparison.winner.total;
  const feeLoad = (total: number, item: number) => total - item;
  const avgFee =
    comparison.quotes.reduce((sum, quote) => sum + feeLoad(quote.total, quote.itemPrice), 0) /
    comparison.quotes.length;

  return (
    <div className="min-h-screen">
      <SiteHeader backHref="/" backLabel={t("common.newSearch")} />

      <section className="relative overflow-hidden border-b border-rule bg-paper-2">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full opacity-30 blur-3xl"
          style={{ background: "radial-gradient(circle, #0f8f7c, transparent 70%)" }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -left-16 bottom-0 h-56 w-56 rounded-full opacity-25 blur-3xl"
          style={{ background: "radial-gradient(circle, #ccf250, transparent 70%)" }}
        />
        <div className="container relative section-tight lg:py-12">
          <Reveal>
            <p className="mono-label flex items-center gap-2">
              <ChefHat className="h-3.5 w-3.5 text-teal" aria-hidden />
              For restaurants
            </p>
            <div className="mt-1 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="font-display text-3xl font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-[42px]">
                  {t("kitchen.title")}
                </h1>
                <p className="section-intro mt-2 max-w-2xl">
                  The same dish, seen from the kitchen's side: what each platform charges on top of
                  your menu price, where you land on the price ladder, and how much you would need
                  to cut to be the cheapest option in the neighbourhood.
                </p>
              </div>
              <div className="border border-ink bg-ink px-4 py-3 text-paper">
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-paper/50">Market spread</p>
                <p className="font-mono text-2xl font-semibold text-lime tabular">
                  {formatRupees(comparison.savings)}
                </p>
                <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-paper/50">
                  priciest − cheapest
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <main className="container py-8 lg:py-16">

        <div className="mt-5 flex flex-wrap gap-2">
          <label className="flex items-center gap-2">
            <span className="mono-label">Dish</span>
            <select
              value={dishId}
              onChange={(event) => setDishId(event.target.value)}
              className="select-field h-9 px-2 text-[12px]"
            >
              {DISHES.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {entry.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2">
            <span className="mono-label">City</span>
            <select
              value={cityId}
              onChange={(event) => setCityId(event.target.value)}
              className="select-field h-9 px-2 text-[12px]"
            >
              {CITIES.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {entry.name}
                </option>
              ))}
            </select>
          </label>
          <span className="tag self-center">{city.areas[0]}</span>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {[
            { label: "Cheapest bill in market", value: formatRupees(cheapest), note: getPlatform(comparison.winner.platformId).name },
            { label: "Average net fees", value: formatRupees(avgFee), note: "fees + GST − coupon; negative when coupons beat the fees" },
            { label: "Spread across apps", value: formatRupees(comparison.savings), note: "priciest minus cheapest, same dish" },
          ].map((card, index) => (
            <Reveal key={card.label} delay={index * 0.05}>
              <div className="paper-card p-4">
                <p className="mono-label">{card.label}</p>
                <p className="mt-1 font-mono text-2xl font-semibold tabular">{card.value}</p>
                <p className="text-[11px] text-ink-mute">{card.note}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <section className="scroll-x mt-7">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="border-b border-ink font-mono text-[9px] uppercase tracking-[0.14em] text-ink-mute">
                <th className="py-2 pr-3 font-medium">Platform</th>
                <th className="py-2 pr-3 font-medium">Menu price</th>
                <th className="py-2 pr-3 font-medium">Fees + GST</th>
                <th className="py-2 pr-3 font-medium">Coupon</th>
                <th className="py-2 pr-3 font-medium">Customer pays</th>
                <th className="py-2 font-medium">To be cheapest</th>
              </tr>
            </thead>
            <tbody>
              {comparison.quotes.map((quote) => {
                const gap = quote.total - cheapest;
                const cut = gap > 0 ? Math.ceil(gap / quote.quantity) : 0;
                return (
                  <tr key={quote.platformId} className={`border-b border-dashed border-rule ${gap === 0 ? "bg-lime/20" : ""}`}>
                    <td className="py-2.5 pr-3">
                      <span className="flex items-center gap-2 text-[13px]">
                        <PlatformMark id={quote.platformId} size="sm" />
                        {getPlatform(quote.platformId).shortName}
                      </span>
                      <span className="block truncate pl-6 font-mono text-[9px] text-ink-mute">{quote.restaurant}</span>
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-[12px] tabular">{formatRupees(quote.itemPrice)}</td>
                    <td className="py-2.5 pr-3 font-mono text-[12px] tabular text-ink-soft">
                      {formatRupees(feeLoad(quote.total, quote.itemPrice * quote.quantity))}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-[12px] tabular">
                      {quote.appliedOffer ? (
                        <span className="text-teal">−{formatRupees(quote.appliedOffer.discount)}</span>
                      ) : (
                        <span className="text-ink-mute">—</span>
                      )}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-[13px] font-semibold tabular">{formatRupees(quote.total)}</td>
                    <td className="py-2.5 font-mono text-[11px] tabular">
                      {gap === 0 ? (
                        <span className="inline-flex items-center gap-1 text-teal">
                          <ChefHat className="h-3 w-3" aria-hidden />
                          Already cheapest
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-ink-soft">
                          <ArrowDownRight className="h-3 w-3 text-chili" aria-hidden />
                          cut ₹{cut} → {formatRupees(quote.total - cut * quote.quantity)}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>

        <p className="mt-3 flex items-start gap-2 text-[11px] leading-relaxed text-ink-mute">
          <Info className="mt-0.5 h-3 w-3 shrink-0" aria-hidden />
          The “cut” figure is a straight-line estimate: it lowers the item price only and does not
          re-run coupon eligibility, so a cut that drops you below a coupon tier can cost more than
          it saves. Fee load includes packaging, delivery, surge, GST and the coupon, measured
          against the menu price of the dish alone.
        </p>
      </main>

      <SiteFooter />
    </div>
  );
}
