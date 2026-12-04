import { Radio, TriangleAlert } from "lucide-react";
import { getPlatform } from "@shared/catalogue/platforms";
import type { SourceStatus } from "@shared/domain";
import { cn } from "@/lib/utils";

const COPY: Record<SourceStatus["mode"], { label: string; className: string }> = {
  live: { label: "Live", className: "bg-teal-soft text-teal" },
  manual: { label: "Checked", className: "bg-indigo-soft text-indigo" },
  simulated: { label: "Simulated", className: "bg-paper-3 text-ink-mute" },
};

export function SourceBadge({
  status,
  className,
}: {
  status: SourceStatus | undefined;
  className?: string;
}) {
  const mode = status?.mode ?? "simulated";
  const copy = COPY[mode];
  return (
    <span
      title={status?.note ?? "Generated from the seeded catalogue"}
      className={cn(
        "inline-flex items-center gap-1 rounded-[3px] px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em]",
        copy.className,
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "h-1 w-1 rounded-full",
          mode === "live" ? "bg-teal" : mode === "manual" ? "bg-indigo" : "bg-ink-mute",
        )}
      />
      {copy.label}
    </span>
  );
}

/** Explains, per platform, whether a price is live, hand-checked or simulated. */
export function SourceStrip({
  statuses,
  notices,
  onOpenSettings,
}: {
  statuses: SourceStatus[];
  notices: string[];
  onOpenSettings: () => void;
}) {
  const liveCount = statuses.filter((status) => status.mode !== "simulated").length;

  return (
    <div className="rounded-md border border-dashed border-rule bg-paper-2/70 p-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="micro inline-flex items-center gap-1.5 text-ink">
          <Radio className="h-3 w-3" aria-hidden />
          Data sources
        </span>

        <ul className="flex flex-wrap items-center gap-1.5">
          {statuses.map((status) => (
            <li key={status.platformId} className="inline-flex items-center gap-1.5 rounded-full border border-rule bg-paper-2 py-0.5 pl-1.5 pr-1">
              <span
                aria-hidden
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: getPlatform(status.platformId).color }}
              />
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-soft">
                {getPlatform(status.platformId).shortName}
              </span>
              <SourceBadge status={status} />
            </li>
          ))}
        </ul>

        <button type="button" onClick={onOpenSettings} className="btn btn-ghost ml-auto py-1.5">
          Connect live data
        </button>
      </div>

      <p className="mt-2 text-[11px] leading-relaxed text-ink-mute">
        {liveCount === 0
          ? "All prices are simulated from a seeded catalogue. Connect an ONDC gateway or enter prices you see in the apps to make them real."
          : `${liveCount} of ${statuses.length} prices come from a live network or your own check. The rest are simulated.`}
      </p>

      {notices.length > 0 && (
        <ul className="mt-2 space-y-1">
          {notices.map((notice) => (
            <li key={notice} className="flex items-start gap-1.5 text-[11px] text-chili">
              <TriangleAlert className="mt-0.5 h-3 w-3 shrink-0" aria-hidden />
              {notice}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
