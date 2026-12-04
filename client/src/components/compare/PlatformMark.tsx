import { getPlatform } from "@shared/catalogue/platforms";
import type { PlatformId } from "@shared/domain";
import { cn } from "@/lib/utils";

export function PlatformMark({
  id,
  size = "md",
  className,
}: {
  id: PlatformId;
  size?: "sm" | "md";
  className?: string;
}) {
  const platform = getPlatform(id);
  return (
    <span
      aria-hidden
      style={{ backgroundColor: platform.color, color: platform.ink }}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-[3px] font-mono font-semibold leading-none",
        size === "sm" ? "h-6 w-6 text-[10px]" : "h-8 w-8 text-[11px]",
        className,
      )}
    >
      {platform.mark}
    </span>
  );
}
