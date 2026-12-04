import { cn } from "@/lib/utils";
import { Link } from "wouter";

export function Wordmark({
  className,
  size = "md",
  asLink = true,
  tone = "dark",
}: {
  className?: string;
  size?: "md" | "lg";
  asLink?: boolean;
  /** "light" renders the wordmark for dark backgrounds. */
  tone?: "dark" | "light";
}) {
  const content = (
    <span className={cn("inline-flex items-baseline gap-0.5 leading-none", className)}>
      <span
        className={cn(
          "font-display font-semibold tracking-[-0.035em]",
          tone === "light" ? "text-paper" : "text-ink",
          size === "lg" ? "text-4xl" : "text-[26px]",
        )}
      >
        plate
      </span>
      <span
        className={cn(
          "rounded-[4px] bg-gradient-to-br from-lime to-lime-deep font-mono font-semibold leading-none text-lime-ink shadow-[0_6px_14px_-8px_rgba(166,215,44,0.9)]",
          size === "lg" ? "px-1.5 py-1 text-2xl" : "px-1 py-0.5 text-[18px]",
        )}
      >
        IQ
      </span>
    </span>
  );

  if (!asLink) return content;

  return (
    <Link href="/" aria-label="PlateIQ home" className="inline-flex">
      {content}
    </Link>
  );
}
