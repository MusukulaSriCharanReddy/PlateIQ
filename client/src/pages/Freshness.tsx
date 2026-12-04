import { useEffect, useState } from "react";
import { ArrowRight, Database, Radio, ScanLine, Users } from "lucide-react";
import { Link } from "wouter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Reveal } from "@/components/motion/Reveal";
import { PlatformMark } from "@/components/compare/PlatformMark";
import { getPlatform } from "@shared/catalogue/platforms";
import { formatNumber } from "@shared/lib/format";
import { loadFreshness, type FreshnessReport } from "@/lib/freshness";
import { useI18n } from "@/lib/i18n";

export default function Freshness() {
  const { t } = useI18n();
  const [report, setReport] = useState<FreshnessReport | null>(null);

  useEffect(() => {
    setReport(loadFreshness());
  }, []);

  const checkedShare = report && report.sampleSize > 0 ? report.checkedPrices / (report.sampleSize * 5) : 0;

  return (
    <div className="min-h-screen">
      <SiteHeader backHref="/" backLabel={t("common.newSearch")} />

      <section className="relative overflow-hidden border-b border-rule bg-paper-2">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-30 blur-3xl"
          style={{ background: "radial-gradient(circle, #0f8f7c, transparent 70%)" }}
        />
        <div className="container relative section-tight lg:py-12">
          <Reveal>
            <p className="mono-label flex items-center gap-2">
              <Radio className="h-3.5 w-3.5 text-teal" aria-hidden />
              Data quality
            </p>
            <h1 className="mt-1 font-display text-3xl font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-[42px]">
              {t("freshness.title")}
            </h1>
            <p className="section-intro mt-2 max-w-2xl">
              PlateIQ labels every price with where it came from. This page counts what's on your
              device right now, so you can judge how much of the ledger is real before you trust it.
            </p>
          </Reveal>
        </div>
      </section>

      <main className="container py-8 lg:py-16">

        {report && (
          <>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {[
                {
                  icon: Database,
                  label: "Simulated quotes",
                  value: formatNumber(report.sampleSize * 5),
                  note: "17 dishes × 24 areas × 5 platforms",
                },
                {
                  icon: ScanLine,
                  label: "Prices you checked",
                  value: formatNumber(report.checkedPrices),
                  note: `${report.checkedLocations} dish/location pairs`,
                },
                {
                  icon: Users,
                  label: "Crowd reports",
                  value: formatNumber(report.reports),
                  note: "including seeded samples",
                },
                {
                  icon: Radio,
                  label: "ONDC live feed",
                  value: report.liveEnabled ? "On" : "Off",
                  note: report.liveEnabled ? "gateway configured" : "set a gateway in Compare → Data",
                },
              ].map((card, index) => {
                const Icon = card.icon;
                return (
                  <Reveal key={card.label} delay={index * 0.05}>
                    <div className="paper-card p-4">
                      <p className="flex items-center gap-1.5 mono-label">
                        <Icon className="h-3 w-3" aria-hidden />
                        {card.label}
                      </p>
                      <p className="mt-1 font-mono text-2xl font-semibold tabular">{card.value}</p>
                      <p className="text-[11px] text-ink-mute">{card.note}</p>
                    </div>
                  </Reveal>
                );
              })}
            </div>

            <section className="mt-8">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="mono-label">Per platform</p>
                  <h2 className="font-display text-xl font-bold tracking-[-0.02em]">
                    How much of each column is yours
                  </h2>
                </div>
                <p className="mono-label">
                  {formatNumber(report.snapshots)} snapshots across {report.series} series
                </p>
              </div>

              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[560px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-ink font-mono text-[9px] uppercase tracking-[0.14em] text-ink-mute">
                      <th className="py-2 pr-3 font-medium">Platform</th>
                      <th className="py-2 pr-3 font-medium">Live</th>
                      <th className="py-2 pr-3 font-medium">Checked by you</th>
                      <th className="py-2 font-medium">Coverage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.platforms.map((row) => (
                      <tr key={row.platformId} className="border-b border-dashed border-rule">
                        <td className="py-2.5 pr-3">
                          <span className="flex items-center gap-2 text-[13px]">
                            <PlatformMark id={row.platformId} size="sm" />
                            {getPlatform(row.platformId).name}
                          </span>
                        </td>
                        <td className="py-2.5 pr-3 font-mono text-[11px]">
                          {row.live ? (
                            <span className="text-teal">Beckn</span>
                          ) : (
                            <span className="text-ink-mute">—</span>
                          )}
                        </td>
                        <td className="py-2.5 pr-3 font-mono text-[11px] tabular">
                          {row.checked} / {formatNumber(row.sampleSize)}
                        </td>
                        <td className="py-2.5">
                          <span className="flex items-center gap-2">
                            <span className="h-1.5 w-32 overflow-hidden rounded-full bg-paper-3">
                              <span
                                className="block h-full bg-teal transition-all"
                                style={{ width: `${Math.min(100, row.share * 100)}%` }}
                              />
                            </span>
                            <span className="font-mono text-[10px] tabular text-ink-mute">
                              {(row.share * 100).toFixed(row.share > 0 ? 1 : 0)}%
                            </span>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="mt-8 grid gap-3 lg:grid-cols-[1fr_320px]">
              <div className="paper-card p-5">
                <h2 className="font-display text-lg font-semibold">Why it looks like this</h2>
                <p className="mt-2 text-[12px] leading-relaxed text-ink-soft">
                  Zomato, Swiggy and EatSure publish no consumer API. A partner or affiliate feed
                  would make a column live overnight — that's a one-file swap in the codebase — but
                  until then the honest options are the ONDC network (open, but needs a BAP and a
                  CORS-enabled gateway), prices you check yourself, or crowd reports.
                </p>
                <p className="mt-2 text-[12px] leading-relaxed text-ink-soft">
                  The simulator exists so the maths, the coupon engine and the comparison work end
                  to end. It never claims to be live: every quote carries its source, and the strip
                  above the ledger shows it.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link href="/" className="btn btn-primary">
                    Check a real price
                    <ArrowRight className="h-3 w-3" aria-hidden />
                  </Link>
                  <Link href="/watchlist" className="btn btn-outline">
                    Your watchlist
                  </Link>
                </div>
              </div>

              <div className="border border-dashed border-rule-strong p-5">
                <p className="mono-label">Your data</p>
                <p className="mt-1 font-mono text-3xl font-semibold tabular">
                  {(checkedShare * 100).toFixed(1)}%
                </p>
                <p className="text-[11px] leading-relaxed text-ink-mute">
                  of the whole catalogue is a price you personally checked. Everything is stored in
                  this browser's localStorage — no account, no server, no tracking.
                </p>
              </div>
            </section>
          </>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
