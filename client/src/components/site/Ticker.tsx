import { PLATFORMS } from "@shared/catalogue/platforms";

const FACTS = [
  "Packaging is charged per item, not per order",
  "Free delivery usually starts at ₹249–₹399",
  "Rain surge can add 12–25% in minutes",
  "GST: 5% on food, 18% on delivery",
  "Coupons often need a ₹149–₹599 cart",
];

/**
 * A receipt-style strip that scrolls forever, like the terms line on a paper
 * bill. Content is duplicated once so the loop is seamless.
 */
export function Ticker() {
  const items = [...PLATFORMS.map((platform) => platform.name), ...FACTS];

  return (
    <div className="marquee relative overflow-hidden border-y border-ink bg-ink py-2.5 text-paper">
      <div className="marquee-track gap-8">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center gap-8 pr-8" aria-hidden={copy === 1}>
            {items.map((item, index) => (
              <span key={`${copy}-${index}`} className="flex items-center gap-8">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-paper/70">
                  {item}
                </span>
                <span className="h-1 w-1 rounded-full bg-lime" aria-hidden />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
