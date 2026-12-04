import { useRef, useState } from "react";
import { Camera, FileText, Loader2, ScanLine } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { PLATFORMS } from "@shared/catalogue/platforms";
import { formatRupees } from "@shared/lib/format";
import type { City, Dish, PlatformId } from "@shared/domain";
import { parseItemLine, parseReceipt, type ParsedReceipt } from "@/lib/receipt";
import { saveManualQuote } from "@/lib/live";
import { notifyLiveChanged } from "@/hooks/useComparison";

interface ReceiptScanProps {
  dish: Dish;
  city: City;
  area: string;
}

const SAMPLE = `Rebel Bowl
1 x Chicken Biryani  320.00
Packaging charges     15.00
Delivery fee          32.00
Rain surcharge        18.00
GST 5%                18.50
Coupon ZOM50         -100.00
Grand Total          303.50`;

export function ReceiptScan({ dish, city, area }: ReceiptScanProps) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [platformId, setPlatformId] = useState<PlatformId>("zomato");
  const [parsed, setParsed] = useState<ParsedReceipt | null>(null);
  const [item, setItem] = useState<{ name?: string; amount?: number }>({});
  const [ocr, setOcr] = useState<"idle" | "working" | "error">("idle");
  const fileRef = useRef<HTMLInputElement>(null);

  const read = (value: string) => {
    setText(value);
    setParsed(parseReceipt(value));
    setItem(parseItemLine(value));
  };

  const runOcr = async (file: File) => {
    setOcr("working");
    try {
      // Loaded on demand from a CDN so OCR never bloats the main bundle.
      const url = "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.esm.min.js";
      const module = (await import(/* @vite-ignore */ url)) as {
        createWorker: (lang: string) => Promise<{
          recognize: (image: File) => Promise<{ data: { text: string } }>;
          terminate: () => Promise<void>;
        }>;
      };
      const worker = await module.createWorker("eng");
      const result = await worker.recognize(file);
      await worker.terminate();
      read(result.data.text);
      setOcr("idle");
    } catch {
      setOcr("error");
    }
  };

  const save = () => {
    if (!parsed?.total || parsed.total <= 0) {
      toast.error("No payable amount found in that receipt.");
      return;
    }
    saveManualQuote(dish.id, city.id, area, platformId, {
      total: Math.round(parsed.total),
      restaurant: item.name?.slice(0, 60),
    });
    notifyLiveChanged();
    toast.success(`Saved ${formatRupees(parsed.total)} for ${PLATFORMS.find((p) => p.id === platformId)?.shortName}`);
    setOpen(false);
    setText("");
    setParsed(null);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" className="btn btn-ghost w-full justify-center py-1.5">
          <ScanLine className="h-3.5 w-3.5" aria-hidden />
          Scan a receipt
        </button>
      </DialogTrigger>

      <DialogContent className="max-h-[90vh] overflow-y-auto border-ink bg-paper sm:max-w-lg">
        <DialogHeader>
          <p className="mono-label">Receipt reader</p>
          <DialogTitle className="font-display text-xl leading-tight">
            Paste a receipt, skip the typing
          </DialogTitle>
          <DialogDescription className="text-[13px] leading-relaxed text-ink-soft">
            Upload a screenshot of the order confirmation (OCR runs in your browser) or paste the
            text. PlateIQ pulls out the line items and the final payable amount.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div>
            <label htmlFor="receipt-platform" className="mono-label">
              Platform
            </label>
            <select
              id="receipt-platform"
              value={platformId}
              onChange={(event) => setPlatformId(event.target.value as PlatformId)}
              className="mt-1 h-9 w-full border border-rule bg-paper-2 px-2 font-mono text-[12px] outline-none focus:border-ink"
            >
              {PLATFORMS.map((platform) => (
                <option key={platform.id} value={platform.id}>
                  {platform.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="btn btn-outline py-1.5"
              disabled={ocr === "working"}
            >
              {ocr === "working" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
              ) : (
                <Camera className="h-3.5 w-3.5" aria-hidden />
              )}
              {ocr === "working" ? "Reading…" : "Upload screenshot"}
            </button>
            <button type="button" onClick={() => read(SAMPLE)} className="btn btn-ghost py-1.5">
              <FileText className="h-3.5 w-3.5" aria-hidden />
              Try a sample
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void runOcr(file);
              }}
            />
          </div>

          {ocr === "error" && (
            <p className="text-[11px] text-chili">
              OCR needs an internet connection to load the reader. Paste the receipt text instead.
            </p>
          )}

          <div>
            <label htmlFor="receipt-text" className="mono-label">
              Receipt text
            </label>
            <textarea
              id="receipt-text"
              value={text}
              onChange={(event) => read(event.target.value)}
              rows={7}
              placeholder={SAMPLE}
              className="mt-1 w-full border border-rule bg-paper-2 p-2 font-mono text-[11px] leading-relaxed outline-none focus:border-ink"
            />
          </div>

          {parsed && (
            <div className="border border-rule bg-paper-2 p-3">
              <p className="mono-label">Understood</p>
              <dl className="mt-1 grid grid-cols-2 gap-x-4 gap-y-1 font-mono text-[11px] tabular">
                {[
                  ["Item", item.amount],
                  ["Packaging", parsed.packaging],
                  ["Delivery", parsed.delivery],
                  ["Surge", parsed.surge],
                  ["Tax", parsed.tax],
                  ["Discount", parsed.discount],
                ].map(([label, value]) => (
                  <div key={label as string} className="flex justify-between gap-2">
                    <dt className="text-ink-mute">{label as string}</dt>
                    <dd>{value === undefined ? "—" : formatRupees(value as number)}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-2 flex items-baseline justify-between border-t-2 border-ink pt-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em]">Payable</span>
                <span className="font-mono text-lg font-semibold tabular">
                  {parsed.total ? formatRupees(parsed.total) : "not found"}
                </span>
              </div>
              {parsed.unknown.length > 0 && (
                <p className="mt-1 text-[10px] text-ink-mute">
                  Ignored: {parsed.unknown.slice(0, 3).join(" · ")}
                </p>
              )}
            </div>
          )}

          <div className="flex gap-2 pt-1">
            <button type="button" onClick={save} className="btn btn-primary flex-1 justify-center" disabled={!parsed?.total}>
              Save checked price
            </button>
            <button type="button" onClick={() => setOpen(false)} className="btn btn-ghost">
              Cancel
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
