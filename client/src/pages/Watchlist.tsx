import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, BellRing, Trash2 } from "lucide-react";
import { Link } from "wouter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Reveal } from "@/components/motion/Reveal";
import { PriceSparkline } from "@/components/compare/PriceSparkline";
import { PlatformMark } from "@/components/compare/PlatformMark";
import { compare } from "@shared/providers";
import { getDish } from "@shared/catalogue/dishes";
import { getCity } from "@shared/catalogue/cities";
import { getPlatform } from "@shared/catalogue/platforms";
import { formatRupees } from "@shared/lib/format";
import { priceHistory } from "@/lib/history";
import { loadWatches, removeWatch, type Watch } from "@/lib/watchlist";
import { alertPermission, evaluateWatches, notifyDueAlerts, requestAlertPermission, alertsSupported } from "@/lib/alerts";

interface Row {
  watch: Watch;
  name: string;
  cityName: string;
  total: number;
  platformId: ReturnType<typeof compare>["winner"]["platformId"];
  delta: number;
}

function buildRows(watches: Watch[]): Row[] {
  return watches.flatMap((watch) => {
    const dish = getDish(watch.dishId);
    const city = getCity(watch.cityId);
    if (!dish || !city) return [];
    const comparison = compare({ dish, city, area: watch.area, quantity: 1, addOns: 0 });
    return [
      {
        watch,
        name: dish.name,
        cityName: `${city.name} / ${watch.area}`,
        total: comparison.winner.total,
        platformId: comparison.winner.platformId,
        delta: comparison.winner.total - watch.target,
      },
    ];
  });
}

export default function Watchlist() {
  const [watches, setWatches] = useState<Watch[]>([]);
  const [permission, setPermission] = useState(() => alertPermission());
  const [hits, setHits] = useState(0);

  useEffect(() => {
    setWatches(loadWatches());
    const refresh = () => setWatches(loadWatches());
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);

  const rows = useMemo(() => buildRows(watches), [watches]);

  useEffect(() => {
    setHits(evaluateWatches().length);
    void notifyDueAlerts();
  }, [watches]);

  return (
    <div className="min-h-screen">
      <SiteHeader backHref="/" backLabel="New search" />

      <main className="container section">
        <Reveal>
          <p className="mono-label">Your watchlist</p>
          <h1 className="section-title max-w-xl">Dishes you're waiting for a better price on.</h1>
          <p className="section-intro mt-2 max-w-lg">
            Targets are compared against the current cheapest bill on every visit. Prices here are
            simulated unless you've connected live data for that dish.
          </p>
        </Reveal>

        {rows.length === 0 ? (
          <div className="paper-card mt-8 max-w-lg p-6">
            <p className="micro">Nothing watched yet</p>
            <h2 className="mt-2 font-display text-xl font-semibold">Pick a dish, set a price.</h2>
            <p className="section-intro mt-1.5">
              Open any comparison and tap <span className="font-mono text-[12px]">Watch price</span> to be
              told when it drops to what you'd happily pay.
            </p>
            <Link href="/" className="btn btn-primary mt-4">
              Find a dish
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
        ) : (
          <>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
              <p className="mono-label">
                {rows.length} watched · {hits} at or below target
              </p>
              {alertsSupported() && permission !== "granted" && (
                <button
                  type="button"
                  onClick={async () => {
                    const granted = await requestAlertPermission();
                    setPermission(alertPermission());
                    if (granted) await notifyDueAlerts();
                  }}
                  className="btn btn-outline py-1.5"
                >
                  <BellRing className="h-3 w-3" aria-hidden />
                  Enable price alerts
                </button>
              )}
              {permission === "granted" && (
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-teal">
                  <BellRing className="h-3 w-3" aria-hidden />
                  Alerts on — checked when you open PlateIQ
                </span>
              )}
            </div>

            <ul className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {rows.map((row, index) => {
                const history = priceHistory(
                  row.watch.dishId,
                  row.watch.cityId,
                  row.watch.area,
                  row.platformId,
                  row.total,
                );
                const hit = row.delta <= 0;

                return (
                  <motion.li
                    key={row.watch.id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.06, duration: 0.4 }}
                    className={`relative overflow-hidden rounded-md border bg-paper-2 p-4 ${
                      hit ? "border-teal shadow-[0_0_0_3px_rgba(15,143,124,0.12)]" : "border-rule"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="mono-label truncate">{row.cityName}</p>
                        <h2 className="mt-0.5 truncate font-display text-lg font-semibold">{row.name}</h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          removeWatch(row.watch.id);
                          setWatches(loadWatches());
                        }}
                        aria-label={`Stop watching ${row.name}`}
                        className="flex h-7 w-7 shrink-0 items-center justify-center border border-rule text-ink-mute transition-colors hover:border-chili hover:text-chili"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden />
                      </button>
                    </div>

                    <div className="mt-3 flex items-end justify-between gap-2">
                      <div>
                        <p className="mono-label">Now</p>
                        <p className="flex items-center gap-1.5 font-mono text-xl font-semibold tabular">
                          <PlatformMark id={row.platformId} size="sm" />
                          {formatRupees(row.total)}
                        </p>
                      </div>
                      <PriceSparkline points={history} />
                    </div>

                    <p className={`mt-2 inline-flex items-center gap-1.5 rounded-[3px] px-2 py-1 font-mono text-[10px] uppercase tracking-[0.1em] ${
                      hit ? "bg-teal-soft text-teal" : "bg-paper-3 text-ink-mute"
                    }`}>
                      <BellRing className="h-3 w-3" aria-hidden />
                      {hit
                        ? `At target — ${formatRupees(Math.abs(row.delta))} under`
                        : `${formatRupees(row.delta)} above your ${formatRupees(row.watch.target)} target`}
                    </p>

                    <Link
                      href={`/compare/${row.watch.dishId}?city=${row.watch.cityId}&area=${encodeURIComponent(row.watch.area)}`}
                      className="mono-label mt-3 inline-flex items-center gap-1 text-ink transition-opacity hover:opacity-60"
                    >
                      Open comparison
                      <ArrowRight className="h-3 w-3" aria-hidden />
                    </Link>
                  </motion.li>
                );
              })}
            </ul>

            <p className="mono-label mt-6">
              Cheapest platform shown · {getPlatform(rows[0].platformId).blurb}
            </p>
          </>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
