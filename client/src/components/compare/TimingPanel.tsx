import { useMemo } from "react";
import { Clock, Sunrise } from "lucide-react";
import { hourlyCurve, bestWindow, worstWindow } from "@shared/engine/time";
import { getPlatform } from "@shared/catalogue/platforms";
import { formatRupees } from "@shared/lib/format";
import type { City, Dish } from "@shared/domain";
import { PlatformMark } from "./PlatformMark";

interface TimingPanelProps {
  dish: Dish;
  city: City;
  area: string;
  quantity: number;
  addOns: number;
}

const W = 720;
const H = 210;
const PAD = { top: 18, right: 16, bottom: 28, left: 52 };

export function TimingPanel({ dish, city, area, quantity, addOns }: TimingPanelProps) {
  const curve = useMemo(
    () => hourlyCurve({ dish, city, area, quantity, addOns }),
    [dish, city, area, quantity, addOns],
  );

  const best = bestWindow(curve);
  const worst = worstWindow(curve);
  const now = new Date().getHours();

  const totals = curve.map((point) => point.total);
  const min = Math.min(...totals);
  const max = Math.max(...totals);
  const span = Math.max(1, max - min);

  const x = (hour: number) => PAD.left + (hour / 23) * (W - PAD.left - PAD.right);
  const y = (total: number) => PAD.top + (1 - (total - min) / span) * (H - PAD.top - PAD.bottom);

  const line = curve.map((point) => `${x(point.hour)},${y(point.total)}`).join(" ");
  const areaPath = `M ${x(0)},${H - PAD.bottom} L ${line.replace(/ /g, " L ")} L ${x(23)},${H - PAD.bottom} Z`;

  return (
    <div className="paper-card p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="mono-label">Time of day</p>
          <h3 className="font-display text-xl font-bold tracking-[-0.02em]">
            The same dish, priced every hour
          </h3>
          <p className="mt-1 max-w-lg text-[12px] leading-relaxed text-ink-soft">
            Only surge moves with the clock — item prices, coupons and GST stay put. Lunch and
            dinner rush push each platform toward its own surge ceiling.
          </p>
        </div>

        <div className="rounded-[3px] border border-teal/40 bg-teal-soft px-3 py-2">
          <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-teal">
            <Sunrise className="h-3 w-3" aria-hidden />
            Cheapest window
          </p>
          <p className="mt-0.5 font-mono text-lg font-semibold tabular">
            {best.label} · {formatRupees(best.total)}
          </p>
          <p className="text-[11px] text-ink-soft">
            {best.saving > 0
              ? `Save ${formatRupees(best.saving)} vs ordering at ${curve[now]?.label ?? "now"}`
              : "You're in the cheapest window right now"}
          </p>
        </div>
      </div>

      <figure className="mt-4">
        <div className="scroll-x -mx-1 px-1 pb-1">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={`Cheapest bill by hour of day. Lowest ${formatRupees(min)} at ${best.label}, highest ${formatRupees(max)} at ${worst.label}.`}
          className="h-auto w-full min-w-[540px]"
        >
          <defs>
            <linearGradient id="timing-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ccf250" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#ccf250" stopOpacity="0.05" />
            </linearGradient>
          </defs>

          {/* peak bands */}
          {[
            [12, 14],
            [19, 22],
          ].map(([from, to]) => (
            <g key={from}>
              <rect
                x={x(from)}
                y={PAD.top}
                width={x(to) - x(from)}
                height={H - PAD.top - PAD.bottom}
                fill="#dd3b26"
                opacity="0.07"
              />
              <text
                x={x(from) + 4}
                y={PAD.top + 12}
                className="font-mono"
                fontSize="10"
                fill="#dd3b26"
              >
                PEAK
              </text>
            </g>
          ))}

          {/* gridlines */}
          {[min, (min + max) / 2, max].map((value, index) => (
            <g key={index}>
              <line
                x1={PAD.left}
                x2={W - PAD.right}
                y1={y(value)}
                y2={y(value)}
                stroke="#e0d9c8"
                strokeDasharray="2 4"
              />
              <text x={PAD.left - 8} y={y(value) + 3} textAnchor="end" fontSize="10" fill="#6d6453" className="font-mono">
                ₹{Math.round(value)}
              </text>
            </g>
          ))}

          <path d={areaPath} fill="url(#timing-fill)" />
          <polyline points={line} fill="none" stroke="#16130d" strokeWidth="2.5" strokeLinejoin="round" />

          {curve.map((point) => (
            <g key={point.hour}>
              <circle
                cx={x(point.hour)}
                cy={y(point.total)}
                r={point.hour === best.hour ? 5 : 2.6}
                fill={point.hour === best.hour ? "#0f8f7c" : "#16130d"}
              />
              {point.hour % 3 === 0 && (
                <text
                  x={x(point.hour)}
                  y={H - 8}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#6d6453"
                  className="font-mono"
                >
                  {point.label}
                </text>
              )}
            </g>
          ))}

          {/* now marker */}
          <line
            x1={x(now)}
            x2={x(now)}
            y1={PAD.top}
            y2={H - PAD.bottom}
            stroke="#2e3aa8"
            strokeDasharray="3 3"
            strokeWidth="1.5"
          />
          <text x={Math.min(x(now) + 4, W - 40)} y={H - PAD.bottom - 6} fontSize="10" fill="#2e3aa8" className="font-mono">
            NOW
          </text>
        </svg>
        </div>
        <figcaption className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="h-2 w-2 rounded-full bg-teal" />
            Cheapest hour
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="h-2 w-2 bg-chili/20" />
            Surge window
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="h-3 w-px border-l border-dashed border-indigo" />
            Now
          </span>
        </figcaption>
      </figure>

      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {[curve[12], curve[19], curve[now]].map((point, index) => (
          <div key={`${point.hour}-${index}`} className="flex items-center justify-between border border-rule bg-paper-2 px-3 py-2">
            <span className="flex items-center gap-1.5 font-mono text-[11px] text-ink-soft">
              <Clock className="h-3 w-3" aria-hidden />
              {index === 2 ? "Now" : point.label}
            </span>
            <span className="flex items-center gap-1.5 font-mono text-[12px] font-semibold tabular">
              <PlatformMark id={point.winnerPlatformId} size="sm" />
              {formatRupees(point.total)}
            </span>
          </div>
        ))}
      </div>

      <p className="mono-label mt-3 leading-relaxed">
        Cheapest platform at {best.label}: {getPlatform(best.winnerPlatformId).name} · surge model,
        not a forecast
      </p>
    </div>
  );
}
