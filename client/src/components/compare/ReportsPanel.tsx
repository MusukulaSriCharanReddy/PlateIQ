import { useEffect, useMemo, useState } from "react";
import { BadgeCheck, Check, Info, Trash2 } from "lucide-react";
import { summariseReports, isPlausible, type PriceReport } from "@shared/engine/reports";
import { getPlatform, PLATFORMS } from "@shared/catalogue/platforms";
import { formatRupees } from "@shared/lib/format";
import type { Comparison, PlatformId } from "@shared/domain";
import { addReport, ensureSamples, loadReports, removeReport } from "@/lib/reports";
import { PlatformMark } from "./PlatformMark";

const CONFIDENCE_STYLE = {
  high: "bg-teal text-paper-2",
  medium: "bg-saffron/25 text-ink",
  low: "bg-paper-3 text-ink-mute",
} as const;

export function ReportsPanel({ comparison }: { comparison: Comparison }) {
  const [reports, setReports] = useState<PriceReport[]>([]);
  const [platformId, setPlatformId] = useState<PlatformId>(comparison.winner.platformId);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    ensureSamples(comparison);
    setReports(loadReports(comparison.dish.id, comparison.city.id, comparison.area));
  }, [comparison]);

  const summaries = useMemo(() => summariseReports(reports), [reports]);
  const current = comparison.quotes.find((quote) => quote.platformId === platformId);

  const submit = () => {
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) {
      setError("Enter the amount you paid.");
      return;
    }
    if (current && !isPlausible(value, current.total)) {
      setError(
        `That's more than 40% away from our ₹${current.total} estimate — check it's the final payable amount.`,
      );
      return;
    }

    addReport({
      dishId: comparison.dish.id,
      cityId: comparison.city.id,
      area: comparison.area,
      platformId,
      total: Math.round(value),
      note: note.trim() || undefined,
    });
    setReports(loadReports(comparison.dish.id, comparison.city.id, comparison.area));
    setAmount("");
    setNote("");
    setError(null);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  };

  const remove = (id: string) => {
    removeReport(id);
    setReports(loadReports(comparison.dish.id, comparison.city.id, comparison.area));
  };

  return (
    <div className="paper-card p-4 sm:p-5">
      <p className="mono-label">Crowd prices</p>
      <h3 className="font-display text-xl font-bold tracking-[-0.02em]">
        What people actually paid
      </h3>
      <p className="mt-1 max-w-2xl text-[12px] leading-relaxed text-ink-soft">
        No public API exists for Zomato, Swiggy or EatSure. Real prices come from people checking
        their checkout and reporting it — each platform shows the median, the range, and how much
        to trust it.
      </p>

      <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {PLATFORMS.map((platform) => {
          const summary = summaries.find((entry) => entry.platformId === platform.id);
          const quote = comparison.quotes.find((entry) => entry.platformId === platform.id);
          if (!summary || !quote) return null;
          const delta = summary.median - quote.total;
          return (
            <div key={platform.id} className="border border-rule bg-paper-2 p-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em]">
                  <PlatformMark id={platform.id} size="sm" />
                  {platform.shortName}
                </span>
                <span className={`px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] ${CONFIDENCE_STYLE[summary.confidence]}`}>
                  {summary.confidence}
                </span>
              </div>
              <p className="mt-2 font-mono text-lg font-semibold tabular">{formatRupees(summary.median)}</p>
              <p className="font-mono text-[10px] text-ink-mute tabular">
                {summary.count} report{summary.count === 1 ? "" : "s"} · ₹{summary.low}–₹{summary.high}
              </p>
              <p className="mt-1 text-[10px] text-ink-soft">
                {Math.abs(delta) <= 2
                  ? "In line with our estimate"
                  : delta > 0
                    ? `₹${delta} above our estimate`
                    : `₹${Math.abs(delta)} below our estimate`}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-4 grid gap-3 border-t border-dashed border-rule pt-4 sm:grid-cols-[1fr_120px_auto]">
        <div>
          <label htmlFor="report-platform" className="mono-label">
            Where
          </label>
          <select
            id="report-platform"
            value={platformId}
            onChange={(event) => setPlatformId(event.target.value as PlatformId)}
            className="mt-1 h-9 w-full border border-rule bg-paper-2 px-2 font-mono text-[12px] outline-none focus:border-ink"
          >
            {PLATFORMS.map((platform) => (
              <option key={platform.id} value={platform.id}>
                {platform.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="report-amount" className="mono-label">
            Paid
          </label>
          <input
            id="report-amount"
            type="number"
            min={1}
            inputMode="numeric"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder={current ? `₹${current.total}` : "₹"}
            className="mt-1 h-9 w-full border border-rule bg-paper-2 px-2 font-mono text-[12px] tabular outline-none focus:border-ink"
          />
        </div>
        <div className="flex items-end">
          <button type="button" onClick={submit} className="btn btn-primary h-9 justify-center">
            {saved ? <Check className="h-3 w-3" aria-hidden /> : <BadgeCheck className="h-3 w-3" aria-hidden />}
            {saved ? "Saved" : "Report"}
          </button>
        </div>
        <div className="sm:col-span-3">
          <label htmlFor="report-note" className="mono-label">
            Note (optional)
          </label>
          <input
            id="report-note"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="e.g. 1 pm, applied SWIGGYIT, rain surcharge"
            className="mt-1 h-9 w-full border border-rule bg-paper-2 px-2 text-[12px] outline-none focus:border-ink"
          />
          {error && (
            <p className="mt-1.5 flex items-start gap-1.5 text-[11px] text-chili">
              <Info className="mt-0.5 h-3 w-3 shrink-0" aria-hidden />
              {error}
            </p>
          )}
        </div>
      </div>

      <div className="mt-4">
        <p className="mono-label">Latest reports</p>
        <ul className="mt-1.5 divide-y divide-dashed divide-rule">
          {[...reports]
            .sort((a, b) => b.at.localeCompare(a.at))
            .slice(0, 6)
            .map((report) => (
              <li key={report.id} className="flex items-center gap-2 py-2">
                <PlatformMark id={report.platformId} size="sm" />
                <span className="font-mono text-[11px] tabular">{formatRupees(report.total)}</span>
                <span className="truncate text-[11px] text-ink-soft">{report.note}</span>
                {report.sample && (
                  <span className="ml-auto shrink-0 bg-paper-3 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-ink-mute">
                    Sample
                  </span>
                )}
                <span className={`shrink-0 font-mono text-[10px] text-ink-mute ${report.sample ? "" : "ml-auto"}`}>
                  {new Date(report.at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                </span>
                <button
                  type="button"
                  aria-label={`Remove report from ${getPlatform(report.platformId).name}`}
                  onClick={() => remove(report.id)}
                  className="shrink-0 text-ink-mute transition-colors hover:text-chili"
                >
                  <Trash2 className="h-3 w-3" aria-hidden />
                </button>
              </li>
            ))}
        </ul>
        <p className="mono-label mt-2">
          Sample reports are illustrative until someone submits a real one.
        </p>
      </div>
    </div>
  );
}
