import { motion } from "framer-motion";
import { historyDelta, type HistoryPoint } from "@/lib/history";
import { cn } from "@/lib/utils";

/** A small line chart of the last two weeks of prices for one platform. */
export function PriceSparkline({
  points,
  className,
  height = 34,
  showDelta = true,
}: {
  points: HistoryPoint[];
  className?: string;
  height?: number;
  showDelta?: boolean;
}) {
  if (points.length < 2) return null;

  const width = 96;
  const values = points.map((point) => point.total);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(max - min, 1);

  const coordinates = points.map((point, index) => {
    const x = (index / (points.length - 1)) * width;
    const y = height - 3 - ((point.total - min) / span) * (height - 8);
    return { x, y };
  });

  const line = coordinates.map((point, index) => `${index === 0 ? "M" : "L"}${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(" ");
  const area = `${line} L${width},${height} L0,${height} Z`;
  const delta = historyDelta(points);
  const last = coordinates[coordinates.length - 1];

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`Price over ${points.length} days, ${delta === 0 ? "unchanged" : `${Math.abs(delta)}% ${delta > 0 ? "higher" : "lower"}`}`}
        className="overflow-visible"
      >
        <defs>
          <linearGradient id="spark-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-teal)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--color-teal)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={area} fill="url(#spark-fill)" />
        <motion.path
          d={line}
          fill="none"
          stroke="var(--color-teal)"
          strokeWidth={1.5}
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        />
        <circle cx={last.x} cy={last.y} r={2.2} fill="var(--color-teal)" />
      </svg>

      {showDelta && (
        <span
          className={cn(
            "font-mono text-[10px] tabular",
            delta > 0 ? "text-chili" : delta < 0 ? "text-teal" : "text-ink-mute",
          )}
        >
          {delta > 0 ? `+${delta}%` : delta < 0 ? `${delta}%` : "flat"}
        </span>
      )}
    </div>
  );
}
