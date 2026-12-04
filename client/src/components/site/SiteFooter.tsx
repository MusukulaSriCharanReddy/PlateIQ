import { Wordmark } from "./Wordmark";

/** Shared footer so every page closes with the same brand block. */
export function SiteFooter() {
  return (
    <footer className="border-t border-rule bg-paper-2">
      <div className="container flex flex-col gap-4 py-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Wordmark asLink={false} />
          <p className="mt-2 max-w-md text-[12px] leading-relaxed text-ink-mute">
            A comparison layer for food delivery in India. This preview runs on a seeded,
            simulated catalogue — fees, surge and offers are generated, not scraped from live
            platforms.
          </p>
        </div>
        <p className="mono-label">Built for the bill, not the menu</p>
      </div>
    </footer>
  );
}
