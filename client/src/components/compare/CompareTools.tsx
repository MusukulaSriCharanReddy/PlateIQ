import { useRef, useState, type KeyboardEvent } from "react";
import { Clock, Layers, Users, MessagesSquare } from "lucide-react";
import type { City, Comparison, Dish } from "@shared/domain";
import { useI18n } from "@/lib/i18n";
import { TimingPanel } from "./TimingPanel";
import { DealStackPanel } from "./DealStackPanel";
import { SplitPanel } from "./SplitPanel";
import { ReportsPanel } from "./ReportsPanel";

interface CompareToolsProps {
  comparison: Comparison;
  dish: Dish;
  city: City;
  area: string;
  quantity: number;
  addOns: number;
  onApplyAddOn: (addOns: number) => void;
}

type TabId = "timing" | "stack" | "split" | "reports";

export function CompareTools({ comparison, dish, city, area, quantity, addOns, onApplyAddOn }: CompareToolsProps) {
  const { t } = useI18n();
  const [tab, setTab] = useState<TabId>("timing");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const tabs: { id: TabId; label: string; icon: typeof Clock }[] = [
    { id: "timing", label: t("compare.timing"), icon: Clock },
    { id: "stack", label: t("compare.dealStack"), icon: Layers },
    { id: "split", label: t("compare.split"), icon: Users },
    { id: "reports", label: t("compare.reports"), icon: MessagesSquare },
  ];

  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = tabs.length - 1;
    let next = index;
    if (event.key === "ArrowRight") next = index === last ? 0 : index + 1;
    else if (event.key === "ArrowLeft") next = index === 0 ? last : index - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    else return;
    event.preventDefault();
    setTab(tabs[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <section aria-label="Price tools">
      <div role="tablist" aria-label="Price tools" className="flex flex-wrap gap-1 border-b border-rule pb-0">
        {tabs.map((entry, index) => {
          const Icon = entry.icon;
          const selected = entry.id === tab;
          return (
            <button
              key={entry.id}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              role="tab"
              id={`tools-tab-${entry.id}`}
              aria-selected={selected}
              aria-controls={`tools-panel-${entry.id}`}
              tabIndex={selected ? 0 : -1}
              type="button"
              onClick={() => setTab(entry.id)}
              onKeyDown={(event) => onTabKey(event, index)}
              className={`-mb-px flex items-center gap-1.5 border border-b-0 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
                selected
                  ? "border-rule bg-paper-2 text-ink"
                  : "border-transparent text-ink-mute hover:text-ink"
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden />
              {entry.label}
            </button>
          );
        })}
      </div>

      <div id={`tools-panel-${tab}`} role="tabpanel" aria-labelledby={`tools-tab-${tab}`} className="pt-4">
        {tab === "timing" && (
          <TimingPanel dish={dish} city={city} area={area} quantity={quantity} addOns={addOns} />
        )}
        {tab === "stack" && (
          <DealStackPanel
            dish={dish}
            city={city}
            area={area}
            quantity={quantity}
            addOns={addOns}
            onApplyAddOn={onApplyAddOn}
          />
        )}
        {tab === "split" && <SplitPanel comparison={comparison} />}
        {tab === "reports" && <ReportsPanel comparison={comparison} />}
      </div>
    </section>
  );
}
