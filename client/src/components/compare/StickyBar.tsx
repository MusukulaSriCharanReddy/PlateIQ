import { motion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { getPlatform } from "@shared/catalogue/platforms";
import { formatRupees } from "@shared/lib/format";
import type { Quote } from "@shared/domain";
import { PlatformMark } from "./PlatformMark";

export function StickyBar({ winner, saving }: { winner: Quote | undefined; saving: number }) {
  if (!winner) return null;
  const platform = getPlatform(winner.platformId);

  return (
    <motion.div
      initial={{ y: 80 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 220, damping: 26, delay: 0.2 }}
      data-print="hide"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-lime/30 bg-ink/95 px-4 py-2.5 text-paper backdrop-blur lg:hidden"
    >
      <div className="flex items-center gap-3">
        <PlatformMark id={winner.platformId} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="micro truncate text-paper/55">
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
          className="btn border-paper/30 px-2.5 py-1.5 hover:bg-lime hover:text-lime-ink"
        >
          Verdict
          <ArrowDown className="h-3 w-3" aria-hidden />
        </a>
      </div>
    </motion.div>
  );
}
