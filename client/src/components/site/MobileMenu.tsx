import { useState } from "react";
import { ArrowUpRight, Bell, Menu } from "lucide-react";
import { Link } from "wouter";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { LanguagePicker } from "./LanguagePicker";
import { useI18n } from "@/lib/i18n";

interface MobileMenuProps {
  watched: number;
}

const LINKS = [
  { href: "/", label: "Search dishes", hint: "Compare anything on the menu" },
  { href: "/watchlist", label: "Watchlist", hint: "Alerts when a price drops" },
  { href: "/savings", label: "Savings receipt", hint: "What you kept versus the priciest app" },
  { href: "/freshness", label: "Data freshness", hint: "Simulated, live or diner-checked" },
  { href: "/kitchen", label: "Kitchen desk", hint: "For restaurants: fees and the price ladder" },
  { href: "/compare/chicken-biryani", label: "Restaurant board", hint: "One dish, every kitchen" },
];

/**
 * Everything the desktop nav hides below `sm`, in one sheet: routes, language
 * and the honesty note. Links close the sheet before navigating.
 */
export function MobileMenu({ watched }: MobileMenuProps) {
  const [open, setOpen] = useState(false);
  const { t } = useI18n();

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open menu"
        aria-haspopup="dialog"
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-rule text-ink transition-colors hover:border-ink sm:hidden"
      >
        <Menu className="h-4 w-4" aria-hidden />
      </button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="right"
          className="w-[86%] gap-0 border-l-2 border-ink bg-paper-2 p-0 sm:max-w-sm"
        >
          <SheetHeader className="shrink-0 border-b border-rule px-5 pb-4 pr-12 pt-5 text-left">
            <p className="mono-label">PlateIQ · index</p>
            <SheetTitle className="font-display text-2xl font-extrabold tracking-[-0.02em]">
              Where do you want to go?
            </SheetTitle>
            <SheetDescription className="text-[12px] leading-relaxed text-ink-soft">
              Five platforms, one landed bill. Prices are simulated by default and labelled when
              they're live or checked.
            </SheetDescription>
          </SheetHeader>

          <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-2 pb-6 pt-2">
            <ul>
              {LINKS.map((link, index) => (
                <li key={link.href} className="border-b border-dashed border-rule last:border-0">
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="group flex items-start gap-3 px-3 py-3 transition-colors hover:bg-paper-3/60"
                  >
                    <span className="mt-0.5 font-mono text-[10px] tabular text-ink-mute">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2 font-display text-lg font-semibold leading-tight">
                        {link.label}
                        {link.href === "/watchlist" && watched > 0 && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-teal px-1.5 py-0.5 font-mono text-[9px] leading-none text-paper-2">
                            <Bell className="h-2.5 w-2.5" aria-hidden />
                            {watched}
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 block text-[11px] leading-snug text-ink-mute">
                        {link.hint}
                      </span>
                    </span>
                    <ArrowUpRight
                      className="mt-1 h-4 w-4 shrink-0 text-ink-mute transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
                      aria-hidden
                    />
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-3 border-t border-dashed border-rule px-3 pt-3">
              <a
                href="/#how"
                onClick={() => setOpen(false)}
                className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-mute underline-sweep hover:text-ink"
              >
                {t("nav.how")}
              </a>
              <span aria-hidden className="mx-2 text-ink-mute">·</span>
              <a
                href="/#fees"
                onClick={() => setOpen(false)}
                className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-mute underline-sweep hover:text-ink"
              >
                {t("nav.fees")}
              </a>
            </div>
          </nav>

          <div className="shrink-0 border-t border-rule bg-paper px-5 py-4">
            <p className="mono-label mb-2">Language</p>
            <LanguagePicker className="w-full justify-between [&_select]:h-9 [&_select]:flex-1" />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
