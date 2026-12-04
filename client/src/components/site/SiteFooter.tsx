import { PLATFORMS } from "@shared/catalogue/platforms";
import { Link } from "wouter";
import { Wordmark } from "./Wordmark";
import { LanguagePicker } from "./LanguagePicker";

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
              A comparison layer for food delivery in India. Prices are simulated by default,
              live from ONDC when you connect a gateway, or checked by you and other diners —
              every quote says which. Nothing is scraped from closed apps.
            </p>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-3 sm:flex sm:flex-wrap sm:gap-y-2">
            {[
              { href: "/watchlist", label: "Watchlist" },
              { href: "/savings", label: "Savings" },
              { href: "/freshness", label: "Data freshness" },
              { href: "/kitchen", label: "Kitchen desk" },
              { href: "/compare/chicken-biryani", label: "Restaurant board" },
              { href: "/compare/podi-idli", label: "Compare a dish" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="underline-sweep inline-flex min-h-6 items-center font-mono text-[10px] uppercase tracking-[0.14em] text-paper/70 transition-colors hover:text-paper"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 sm:flex sm:flex-wrap sm:gap-y-2">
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
          <div className="flex items-center gap-4">
            <LanguagePicker tone="dark" />
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-lime/70">
              Every rupee, accounted for
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
