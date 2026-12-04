import { useEffect, useMemo, useState } from "react";
import { ArrowRight, FlaskConical, Flame, Trash2, TrendingUp } from "lucide-react";
import { Link } from "wouter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Reveal } from "@/components/motion/Reveal";
import { PlatformMark } from "@/components/compare/PlatformMark";
import { getDish } from "@shared/catalogue/dishes";
import { getCity } from "@shared/catalogue/cities";
import { getPlatform } from "@shared/catalogue/platforms";
import { formatRupees } from "@shared/lib/format";
import type { PlatformId } from "@shared/domain";
import {
  clearOrders,
  loadOrders,
  logSampleOrders,
  monthSummary,
  type OrderLog,
} from "@/lib/orders";
import { useI18n } from "@/lib/i18n";

export default function Savings() {
  const { t } = useI18n();
  const [orders, setOrders] = useState<OrderLog[]>([]);

  useEffect(() => {
    setOrders(loadOrders());
    const refresh = () => setOrders(loadOrders());
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);

  const summary = useMemo(() => monthSummary(orders), [orders]);

  const byPlatform = useMemo(() => {
    const now = new Date();
    const map = new Map<PlatformId, number>();
    orders
      .filter((order) => {
        const date = new Date(order.at);
        return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
      })
      .forEach((order) => map.set(order.platformId, (map.get(order.platformId) ?? 0) + order.paid));
    return [...map.entries()]
      .map(([platformId, spent]) => ({ platformId, spent }))
      .sort((a, b) => b.spent - a.spent);
  }, [orders]);

  const maxPlatformSpend = byPlatform[0]?.spent ?? 0;
  const hasSamples = orders.some((order) => order.sample);

  const addSampleMonth = () => {
    logSampleOrders();
    setOrders(loadOrders());
  };

  return (
    <div className="min-h-screen">
      <SiteHeader backHref="/" backLabel={t("common.newSearch")} />

      <main className="container py-8 lg:py-16">
        <Reveal>
          <p className="mono-label">Savings</p>
          <h1 className="section-title max-w-xl">{t("savings.title")}</h1>
          <p className="section-intro mt-2 max-w-lg">
            Every comparison has an “I ordered here” button. What you log becomes this receipt:
            what you spent, what you avoided, and how often you actually picked the cheapest app.
          </p>
        </Reveal>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Spent this month", value: formatRupees(summary.spent), note: `${summary.orders} orders` },
            { label: "Saved vs priciest", value: formatRupees(summary.savedVsPriciest), note: "the same carts elsewhere", accent: "text-teal" },
            { label: "Left on the table", value: formatRupees(summary.overpaid), note: "paid above the cheapest bill", accent: summary.overpaid > 0 ? "text-chili" : "" },
            { label: "Cheapest choices", value: `${summary.cheapestChoices}/${summary.orders}`, note: "orders that were the cheapest" },
          ].map((card, index) => (
            <Reveal key={card.label} delay={index * 0.05}>
              <div className="paper-card p-4">
                <p className="mono-label">{card.label}</p>
                <p className={`mt-1 font-mono text-2xl font-semibold tabular ${card.accent ?? ""}`}>{card.value}</p>
                <p className="text-[11px] text-ink-mute">{card.note}</p>
              </div>
            </Reveal>
          ))}
        </div>

        {summary.streak > 0 && (
          <p className="mt-3 inline-flex items-center gap-2 border border-saffron/40 bg-saffron-soft px-3 py-2 font-mono text-[11px] uppercase tracking-[0.1em]">
            <Flame className="h-3.5 w-3.5 text-clay" aria-hidden />
            {summary.streak} cheapest-choice order{summary.streak === 1 ? "" : "s"} in a row
          </p>
        )}

        {orders.length === 0 ? (
          <div className="mt-8 grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-stretch">
            <Reveal>
              <div className="paper-card wash-saffron relative h-full overflow-hidden p-6 sm:p-7">
                <div
                  aria-hidden
                  className="pointer-events-none absolute -right-10 -top-12 h-44 w-44 rounded-full opacity-40 blur-2xl"
                  style={{ background: "radial-gradient(circle, #f2a71b, transparent 70%)" }}
                />
                <p className="micro relative">Nothing logged yet</p>
                <h2 className="relative mt-2 font-display text-2xl font-bold tracking-[-0.02em]">
                  {t("savings.empty")}
                </h2>
                <p className="section-intro relative mt-2 max-w-md">
                  Open a comparison, check out on the app you chose, then tap “I ordered here” in
                  that platform's bill. PlateIQ remembers what the cheapest option was that day.
                </p>
                <div className="relative mt-5 flex flex-wrap gap-2">
                  <Link href="/" className="btn btn-primary">
                    Compare a dish
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </Link>
                  <button type="button" onClick={addSampleMonth} className="btn btn-outline">
                    <FlaskConical className="h-3.5 w-3.5" aria-hidden />
                    Try a sample month
                  </button>
                </div>
                <p className="relative mt-3 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">
                  Sample rows are built from the pricing engine and labelled
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <div className="paper-card h-full p-6 sm:p-7">
                <p className="micro">How the receipt fills up</p>
                <ol className="mt-4 space-y-4">
                  {[
                    { step: "01", title: "Compare", body: "Pick a dish and your area. The ledger prices every platform down to the last fee." },
                    { step: "02", title: "Order on the app you chose", body: "Tap the order link — PlateIQ hands off to Zomato, Swiggy, EatSure, ONDC or the brand's own app." },
                    { step: "03", title: "Log what you paid", body: "One tap in the bill sheet. The cheapest bill that day is frozen alongside it." },
                  ].map((entry) => (
                    <li key={entry.step} className="flex gap-3">
                      <span className="mt-0.5 font-mono text-[11px] tabular text-ink-mute">{entry.step}</span>
                      <span>
                        <span className="block font-display text-[15px] font-semibold leading-snug">{entry.title}</span>
                        <span className="mt-0.5 block text-[12px] leading-relaxed text-ink-soft">{entry.body}</span>
                      </span>
                    </li>
                  ))}
                </ol>
                <p className="mt-5 border-t border-dashed border-rule pt-3 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">
                  Stored on this device only
                </p>
              </div>
            </Reveal>
          </div>
        ) : (
          <div className="mt-8 grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
            <section>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="mono-label">Order log</p>
                  <h2 className="font-display text-xl font-bold tracking-[-0.02em]">{summary.label}</h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  {!hasSamples && (
                    <button type="button" onClick={addSampleMonth} className="btn btn-ghost py-1.5">
                      <FlaskConical className="h-3 w-3" aria-hidden />
                      Sample month
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      clearOrders();
                      setOrders([]);
                    }}
                    className="btn btn-ghost py-1.5"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden />
                    Clear history
                  </button>
                </div>
              </div>

              <ul className="mt-3 divide-y divide-dashed divide-rule border-y border-rule">
                {orders.slice(0, 40).map((order) => {
                  const dish = getDish(order.dishId);
                  const city = getCity(order.cityId);
                  const cheapest = order.paid <= order.cheapest + 1;
                  const over = order.paid - order.cheapest;
                  return (
                    <li key={order.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5">
                      <PlatformMark id={order.platformId} size="sm" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium">
                          {dish?.name ?? order.dishId}
                          {order.sample && <span className="tag ml-2 align-middle">sample</span>}
                          <span className="ml-2 font-mono text-[10px] text-ink-mute">
                            {city?.name} / {order.area}
                          </span>
                        </span>
                        <span className="block font-mono text-[10px] text-ink-mute">
                          {new Date(order.at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                          {" · "}
                          cheapest was {getPlatform(order.cheapestPlatformId).shortName} at {formatRupees(order.cheapest)}
                        </span>
                      </span>
                      <span className="font-mono text-[13px] font-semibold tabular">{formatRupees(order.paid)}</span>
                      <span
                        className={`w-28 text-right font-mono text-[10px] uppercase tracking-[0.08em] ${
                          cheapest ? "text-teal" : "text-chili"
                        }`}
                      >
                        {cheapest ? (
                          <span className="inline-flex items-center gap-1">
                            <TrendingUp className="h-3 w-3" aria-hidden />
                            Cheapest
                          </span>
                        ) : (
                          `+₹${over} over`
                        )}
                      </span>
                    </li>
                  );
                })}
              </ul>
              <p className="mono-label mt-3 leading-relaxed">
                Logged on this device · cleared when you clear browser data
              </p>
            </section>

            <aside className="paper-card p-4 lg:sticky lg:top-20">
              <p className="mono-label">Spend by platform</p>
              <p className="mt-1 font-display text-lg font-semibold leading-tight">{summary.label}</p>

              {byPlatform.length === 0 ? (
                <p className="mt-3 text-[12px] leading-relaxed text-ink-soft">
                  No orders this calendar month yet — older entries still count in the log.
                </p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {byPlatform.map((entry) => {
                    const platform = getPlatform(entry.platformId);
                    const share = maxPlatformSpend ? entry.spent / maxPlatformSpend : 0;
                    return (
                      <li key={entry.platformId}>
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1.5 text-[12px]">
                            <PlatformMark id={entry.platformId} size="sm" />
                            {platform.shortName}
                          </span>
                          <span className="font-mono text-[12px] font-semibold tabular">
                            {formatRupees(entry.spent)}
                          </span>
                        </div>
                        <div className="mt-1 h-1.5 w-full bg-paper-3">
                          <div
                            className="h-full"
                            style={{
                              width: `${Math.max(4, share * 100)}%`,
                              backgroundColor: platform.color,
                            }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}

              <div className="mt-5 border-t border-dashed border-rule pt-3">
                <p className="mono-label">Kept vs priciest</p>
                <p className="mt-1 font-mono text-xl font-semibold text-teal tabular">
                  {formatRupees(summary.savedVsPriciest)}
                </p>
                <p className="text-[11px] leading-relaxed text-ink-soft">
                  Across {summary.orders} order{summary.orders === 1 ? "" : "s"} this month, compared
                  with ordering the same carts on the most expensive app each time.
                </p>
              </div>
            </aside>
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
