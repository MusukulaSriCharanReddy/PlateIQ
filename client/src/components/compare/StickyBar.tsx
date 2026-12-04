import { ArrowDown } from "lucide-react";
import { getPlatform } from "@shared/catalogue/platforms";
import { formatRupees } from "@shared/lib/format";
import type { Quote } from "@shared/domain";
import { PlatformMark } from "./PlatformMark";

export function StickyBar({ winner, saving }: { winner: Quote | undefined; saving: number }) {
  if (!winner) return null;
  const platform = getPlatform(winner.platformId);

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ink bg-ink px-4 py-2.5 text-paper lg:hidden">
      <div className="flex items-center gap-3">
        <PlatformMark id={winner.platformId} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-mono text-[10px] uppercase tracking-[0.12em] text-paper/55">
            Cheapest · {platform.shortName}
          </p>
          <p className="font-mono text-lg font-semibold leading-tight text-lime tabular">
            {formatRupees(winner.total)}
            {saving > 0 && (
              <span className="ml-2 font-sans text-[11px] font-normal text-paper/70">
                save {formatRupees(saving)}
              </span>
            )}
          </p>
        </div>
        <a
          href="#verdict"
          className="inline-flex items-center gap-1 border border-paper/30 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors hover:bg-paper hover:text-ink"
        >
          Verdict
          <ArrowDown className="h-3 w-3" aria-hidden />
        </a>
      </div>
    </div>
  );
}
