import { useEffect, useState } from "react";
import { Check, Loader2, PlugZap, Trash2 } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { PLATFORMS } from "@shared/catalogue/platforms";
import { resolveComparison } from "@shared/sources";
import { formatRupees } from "@shared/lib/format";
import type { City, Dish, PlatformId } from "@shared/domain";
import {
  EMPTY_SETTINGS,
  loadLiveSettings,
  loadManualQuotes,
  saveLiveSettings,
  saveManualQuote,
  type LiveSettings,
} from "@/lib/live";
import { notifyLiveChanged } from "@/hooks/useComparison";
import { ReceiptScan } from "./ReceiptScan";

interface LiveSettingsSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dish: Dish;
  city: City;
  area: string;
}

type TestState = { state: "idle" | "testing" | "ok" | "fail"; message?: string };

export function LiveSettingsSheet({ open, onOpenChange, dish, city, area }: LiveSettingsSheetProps) {
  const [settings, setSettings] = useState<LiveSettings>(EMPTY_SETTINGS);
  const [manual, setManual] = useState<Record<string, string>>({});
  const [test, setTest] = useState<TestState>({ state: "idle" });

  useEffect(() => {
    if (!open) return;
    setSettings(loadLiveSettings());
    const stored = loadManualQuotes(dish.id, city.id, area);
    setManual(
      Object.fromEntries(
        Object.entries(stored).map(([platformId, entry]) => [platformId, entry ? String(entry.total) : ""]),
      ),
    );
    setTest({ state: "idle" });
  }, [open, dish.id, city.id, area]);

  const runTest = async () => {
    if (!settings.endpoint.trim()) {
      setTest({ state: "fail", message: "Add a gateway URL first." });
      return;
    }
    setTest({ state: "testing" });
    const result = await resolveComparison(
      { dish, city, area, quantity: 1, addOns: 0 },
      { ondc: { endpoint: settings.endpoint.trim(), bapId: settings.bapId, token: settings.token } },
    );
    const live = result.comparison.quotes.filter((quote) => quote.source === "live");
    if (live.length > 0) {
      setTest({
        state: "ok",
        message: `Connected — ${live.length} live quote(s), cheapest ${formatRupees(live[0].total)}.`,
      });
    } else {
      setTest({ state: "fail", message: result.notices[0] ?? "The gateway returned no quotes." });
    }
  };

  const save = () => {
    saveLiveSettings({
      ...settings,
      endpoint: settings.endpoint.trim(),
      bapId: settings.bapId.trim(),
      enabled: settings.enabled && Boolean(settings.endpoint.trim()),
    });

    for (const platform of PLATFORMS) {
      const raw = manual[platform.id];
      const value = Number(raw);
      if (raw && Number.isFinite(value) && value > 0) {
        saveManualQuote(dish.id, city.id, area, platform.id as PlatformId, { total: Math.round(value) });
      } else {
        saveManualQuote(dish.id, city.id, area, platform.id as PlatformId, null);
      }
    }

    notifyLiveChanged();
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto border-l border-ink bg-paper p-0 sm:max-w-md">
        <SheetHeader className="shrink-0 space-y-2 border-b border-dashed border-rule-strong bg-paper-2 p-5 pr-12 text-left">
          <p className="mono-label">Data connection</p>
          <SheetTitle className="font-display text-xl leading-tight">Make these prices real</SheetTitle>
          <SheetDescription className="text-[13px] leading-relaxed text-ink-soft">
            Zomato, Swiggy and EatSure don't offer public consumer APIs, so their live prices need
            either a partner agreement or a price you check yourself. ONDC is open — point it at a
            gateway and the ONDC column becomes live.
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6 p-5">
          <section>
            <div className="flex items-center justify-between">
              <h3 className="font-mono text-[11px] uppercase tracking-[0.14em]">ONDC network</h3>
              <button
                type="button"
                role="switch"
                aria-checked={settings.enabled}
                onClick={() => setSettings((value) => ({ ...value, enabled: !value.enabled }))}
                className={`relative h-5 w-9 rounded-full border transition-colors ${
                  settings.enabled ? "border-teal bg-teal" : "border-rule bg-paper-3"
                }`}
              >
                <span
                  aria-hidden
                  className={`absolute top-0.5 h-3.5 w-3.5 rounded-full bg-paper-2 shadow transition-all ${
                    settings.enabled ? "left-[18px]" : "left-0.5"
                  }`}
                />
              </button>
            </div>

            <p className="mt-1 text-[11px] leading-relaxed text-ink-mute">
              Sends a Beckn <code className="font-mono">search</code> for “{dish.name}” in {city.name} and
              reads the sellers' quotes back. Needs a BAP id and a CORS-enabled gateway (your own
              proxy is usually required in the browser).
            </p>

            <label className="mt-3 block">
              <span className="mono-label">Gateway / BPP search URL</span>
              <input
                type="url"
                value={settings.endpoint}
                onChange={(event) => setSettings((value) => ({ ...value, endpoint: event.target.value }))}
                placeholder="https://your-proxy.example.com/ondc/search"
                className="mt-1 h-9 w-full border border-rule bg-paper-2 px-2.5 font-mono text-[12px] outline-none focus:border-ink"
              />
            </label>

            <div className="mt-2 grid grid-cols-2 gap-2">
              <label className="block">
                <span className="mono-label">BAP id</span>
                <input
                  value={settings.bapId}
                  onChange={(event) => setSettings((value) => ({ ...value, bapId: event.target.value }))}
                  placeholder="plateiq.example.com"
                  className="mt-1 h-9 w-full border border-rule bg-paper-2 px-2.5 font-mono text-[12px] outline-none focus:border-ink"
                />
              </label>
              <label className="block">
                <span className="mono-label">Bearer token</span>
                <input
                  type="password"
                  value={settings.token}
                  onChange={(event) => setSettings((value) => ({ ...value, token: event.target.value }))}
                  placeholder="optional"
                  className="mt-1 h-9 w-full border border-rule bg-paper-2 px-2.5 font-mono text-[12px] outline-none focus:border-ink"
                />
              </label>
            </div>

            <div className="mt-2 flex items-center gap-2">
              <button type="button" onClick={runTest} className="btn btn-outline py-1.5" disabled={test.state === "testing"}>
                {test.state === "testing" ? (
                  <Loader2 className="h-3 w-3 animate-spin" aria-hidden />
                ) : (
                  <PlugZap className="h-3 w-3" aria-hidden />
                )}
                Test connection
              </button>
              {test.state === "ok" && (
                <span className="inline-flex items-center gap-1 text-[11px] text-teal">
                  <Check className="h-3 w-3" aria-hidden />
                  {test.message}
                </span>
              )}
              {test.state === "fail" && <span className="text-[11px] text-chili">{test.message}</span>}
            </div>
          </section>

          <section className="border-t border-dashed border-rule pt-5">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.14em]">Prices you checked</h3>
            <p className="mt-1 text-[11px] leading-relaxed text-ink-mute">
              Open the app, see the final payable amount at checkout, and type it here. A checked
              price always beats the simulated one and is labelled with when you entered it.
            </p>

            <div className="mt-3">
              <ReceiptScan dish={dish} city={city} area={area} />
            </div>

            <div className="mt-3 space-y-2">
              {PLATFORMS.map((platform) => (
                <div key={platform.id} className="flex items-center gap-2">
                  <span
                    aria-hidden
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: platform.color }}
                  />
                  <label htmlFor={`manual-${platform.id}`} className="w-20 shrink-0 text-[12px]">
                    {platform.shortName}
                  </label>
                  <div className="relative flex-1">
                    <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 font-mono text-[12px] text-ink-mute">
                      ₹
                    </span>
                    <input
                      id={`manual-${platform.id}`}
                      type="number"
                      min={0}
                      inputMode="numeric"
                      value={manual[platform.id] ?? ""}
                      onChange={(event) =>
                        setManual((value) => ({ ...value, [platform.id]: event.target.value }))
                      }
                      placeholder="simulated"
                      className="h-8 w-full border border-rule bg-paper-2 pl-6 pr-2 font-mono text-[12px] tabular outline-none focus:border-ink"
                    />
                  </div>
                  <button
                    type="button"
                    aria-label={`Clear ${platform.name} price`}
                    onClick={() => setManual((value) => ({ ...value, [platform.id]: "" }))}
                    className="flex h-8 w-8 items-center justify-center border border-rule text-ink-mute transition-colors hover:border-chili hover:text-chili"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden />
                  </button>
                </div>
              ))}
            </div>
          </section>

          <div className="flex gap-2 border-t border-dashed border-rule pt-4">
            <button type="button" onClick={save} className="btn btn-primary flex-1 justify-center">
              Save and refresh
            </button>
            <button type="button" onClick={() => onOpenChange(false)} className="btn btn-ghost">
              Cancel
            </button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
