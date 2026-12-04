import { useState } from "react";
import { Check, Download, Link2, MessageCircle } from "lucide-react";
import { getPlatform } from "@shared/catalogue/platforms";
import { formatRupees } from "@shared/lib/format";
import type { Comparison } from "@shared/domain";

function toCsv(comparison: Comparison): string {
  const rows = [
    ["platform", "restaurant", "item", "packaging", "delivery", "surge", "gst", "discount", "total", "eta_min", "rating"],
    ...comparison.quotes.map((quote) => [
      getPlatform(quote.platformId).name,
      quote.restaurant,
      quote.itemPrice * quote.quantity + quote.addOns,
      quote.packaging,
      quote.delivery,
      quote.surge,
      quote.tax,
      quote.discount,
      quote.total,
      quote.etaMinutes,
      quote.rating.toFixed(1),
    ]),
  ];
  return rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
}

export function ShareBar({ comparison }: { comparison: Comparison }) {
  const [copied, setCopied] = useState(false);

  const shareText = `${comparison.dish.name} in ${comparison.area}: cheapest is ${getPlatform(comparison.winner.platformId).shortName} at ${formatRupees(comparison.winner.total)} — ${formatRupees(comparison.savings)} less than ${getPlatform(comparison.priciest.platformId).shortName}.`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}${window.location.search}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const download = () => {
    const blob = new Blob([toCsv(comparison)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `plateiq-${comparison.dish.id}-${comparison.city.id}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <button type="button" onClick={copyLink} className="chip">
        {copied ? <Check className="h-3.5 w-3.5 text-teal" aria-hidden /> : <Link2 className="h-3.5 w-3.5" aria-hidden />}
        {copied ? "Link copied" : "Copy link"}
      </button>

      <a
        href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
        target="_blank"
        rel="noreferrer"
        className="chip"
      >
        <MessageCircle className="h-3.5 w-3.5" aria-hidden />
        WhatsApp
      </a>

      <button type="button" onClick={download} className="chip">
        <Download className="h-3.5 w-3.5" aria-hidden />
        CSV
      </button>
    </div>
  );
}
