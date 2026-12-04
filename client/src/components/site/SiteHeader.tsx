import { motion, useScroll, useSpring } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { Wordmark } from "./Wordmark";
import { CityPicker } from "./CityPicker";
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
            <a
              href="/#how"
              className="underline-sweep font-mono text-[11px] uppercase tracking-[0.12em] text-ink-soft transition-colors hover:text-ink"
            >
              How it works
            </a>
            <a
              href="/#fees"
              className="underline-sweep font-mono text-[11px] uppercase tracking-[0.12em] text-ink-soft transition-colors hover:text-ink"
            >
              Fee anatomy
            </a>
          </nav>

          {city && onLocationChange && (
            <CityPicker
              city={city}
              area={area ?? city.areas[0]}
              onChange={onLocationChange}
              compact
              className="max-w-[9.5rem]"
            />
          )}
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
