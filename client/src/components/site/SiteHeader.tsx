import { motion, useScroll, useSpring } from "framer-motion";
import { ArrowLeft, Bell } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "wouter";
import { Wordmark } from "./Wordmark";
import { CityPicker } from "./CityPicker";
import { loadWatches } from "@/lib/watchlist";
import { useI18n } from "@/lib/i18n";
import { LanguagePicker } from "./LanguagePicker";
import { MobileMenu } from "./MobileMenu";
import type { City } from "@shared/domain";

interface SiteHeaderProps {
  city?: City;
  area?: string;
  onLocationChange?: (city: City, area: string) => void;
  backHref?: string;
  backLabel?: string;
}

export function SiteHeader({
  city,
  area,
  onLocationChange,
  backHref,
  backLabel = "New search",
}: SiteHeaderProps) {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 24, restDelta: 0.001 });
  const [watched, setWatched] = useState(0);
  const { t } = useI18n();

  useEffect(() => {
    const refresh = () => setWatched(loadWatches().length);
    refresh();
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-rule bg-paper/85 backdrop-blur-md">
      <div className="container flex h-16 items-center gap-3">
        {backHref && (
          <Link
            href={backHref}
            aria-label={backLabel}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-rule text-ink-soft transition-colors hover:border-ink hover:text-ink sm:hidden"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
          </Link>
        )}

        <Wordmark />

        <p className="mono-label ml-3 hidden md:block">
          Every rupee, accounted for
        </p>

        <div className="ml-auto flex items-center gap-2">
          <nav aria-label="Main" className="hidden items-center gap-5 sm:flex">
            <Link
              href="/watchlist"
              className="underline-sweep inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-soft transition-colors hover:text-ink"
            >
              <Bell className="h-3.5 w-3.5" aria-hidden />
              {t("nav.watchlist")}
              {watched > 0 && (
                <span className="rounded-full bg-teal px-1.5 py-0.5 text-[9px] leading-none text-paper-2">
                  {watched}
                </span>
              )}
            </Link>
            <a
              href="/#how"
              className="underline-sweep font-mono text-[11px] uppercase tracking-[0.12em] text-ink-soft transition-colors hover:text-ink"
            >
              {t("nav.how")}
            </a>
            <a
              href="/#fees"
              className="underline-sweep font-mono text-[11px] uppercase tracking-[0.12em] text-ink-soft transition-colors hover:text-ink"
            >
              {t("nav.fees")}
            </a>
          </nav>

          <span className="hidden sm:block">
            <LanguagePicker />
          </span>

          <Link
            href="/watchlist"
            aria-label={`Watchlist${watched > 0 ? ` (${watched})` : ""}`}
            className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center border border-rule text-ink-soft transition-colors hover:border-ink hover:text-ink sm:hidden"
          >
            <Bell className="h-4 w-4" aria-hidden />
            {watched > 0 && (
              <span
                aria-hidden
                className="absolute -right-1 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-teal px-1 font-mono text-[9px] leading-none text-paper-2"
              >
                {watched}
              </span>
            )}
          </Link>

          {city && onLocationChange && (
            <CityPicker
              city={city}
              area={area ?? city.areas[0]}
              onChange={onLocationChange}
              compact
              className="max-w-[8rem] sm:max-w-[9.5rem]"
            />
          )}

          <MobileMenu watched={watched} />
        </div>
      </div>

      <motion.div
        aria-hidden
        style={{ scaleX: progress }}
        className="h-[2px] origin-left bg-gradient-to-r from-lime via-saffron to-chili"
      />
    </header>
  );
}
