import { PLATFORMS } from "@shared/catalogue/platforms";
import { Wordmark } from "./Wordmark";

/** Shared footer so every page closes with the same brand block. */
export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-rule bg-ink text-paper">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-20 top-0 h-64 w-64 rounded-full opacity-25 blur-3xl"
        style={{ background: "radial-gradient(circle, #ccf250, transparent 70%)" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 bottom-0 h-56 w-56 rounded-full opacity-20 blur-3xl"
        style={{ background: "radial-gradient(circle, #0f8f7c, transparent 70%)" }}
      />

      <div className="container relative py-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Wordmark asLink={false} size="lg" tone="light" />
            <p className="mt-3 max-w-md text-[12px] leading-relaxed text-paper/60">
              A comparison layer for food delivery in India. This preview runs on a seeded,
              simulated catalogue — fees, surge and offers are generated, not scraped from live
              platforms.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {PLATFORMS.map((platform) => (
              <span key={platform.id} className="inline-flex items-center gap-2">
                <span
                  aria-hidden
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: platform.color }}
                />
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-paper/60">
                  {platform.name}
                </span>
              </span>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-paper/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-paper/45">
            Built for the bill, not the menu
          </p>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-lime/70">
            Every rupee, accounted for
          </p>
        </div>
      </div>
    </footer>
  );
}
