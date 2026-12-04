import { cn } from "@/lib/utils";
import { Link } from "wouter";

export function Wordmark({
  className,
  size = "md",
  asLink = true,
}: {
  className?: string;
  size?: "md" | "lg";
  asLink?: boolean;
}) {
  const content = (
    <span className={cn("inline-flex items-baseline gap-0.5 leading-none", className)}>
      <span
        className={cn(
          "font-display font-extrabold tracking-[-0.045em] text-ink",
          size === "lg" ? "text-4xl" : "text-[26px]",
        )}
      >
        plate
      </span>
      <span
        className={cn(
          "rounded-[3px] bg-lime font-mono font-semibold leading-none text-lime-ink",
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
