import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Flame, Trash2, TrendingUp } from "lucide-react";
import { Link } from "wouter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Reveal } from "@/components/motion/Reveal";
import { PlatformMark } from "@/components/compare/PlatformMark";
import { getDish } from "@shared/catalogue/dishes";
import { getCity } from "@shared/catalogue/cities";
import { getPlatform } from "@shared/catalogue/platforms";
import { formatRupees } from "@shared/lib/format";
import { clearOrders, loadOrders, monthSummary, type OrderLog } from "@/lib/orders";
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

  return (
    <div className="min-h-screen">
      <SiteHeader backHref="/" backLabel={t("common.newSearch")} />

      <main className="container section">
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
          <div className="paper-card mt-8 max-w-lg p-6">
            <p className="micro">Nothing logged yet</p>
            <h2 className="mt-2 font-display text-xl font-semibold">{t("savings.empty")}</h2>
            <p className="section-intro mt-1.5">
              Open a comparison, check out on the app you chose, then tap “I ordered here” in that
              platform's bill. PlateIQ remembers what the cheapest option was that day.
            </p>
            <Link href="/" className="btn btn-primary mt-4">
              Compare a dish
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
        ) : (
          <section className="mt-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="mono-label">Order log</p>
                <h2 className="font-display text-xl font-bold tracking-[-0.02em]">{summary.label}</h2>
              </div>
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
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
