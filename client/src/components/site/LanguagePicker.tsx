import { Languages } from "lucide-react";
import { LANGS, useI18n, type Lang } from "@/lib/i18n";

interface LanguagePickerProps {
  /** "dark" renders on the ink footer. */
  tone?: "light" | "dark";
  className?: string;
}

export function LanguagePicker({ tone = "light", className = "" }: LanguagePickerProps) {
  const { lang, setLang } = useI18n();

  return (
    <label className={`inline-flex items-center gap-1.5 ${className}`}>
      <Languages className={`h-3.5 w-3.5 ${tone === "dark" ? "text-paper/50" : "text-ink-mute"}`} aria-hidden />
      <span className="sr-only">Language</span>
      <select
        value={lang}
        onChange={(event) => setLang(event.target.value as Lang)}
        className={`h-7 border bg-transparent px-1 font-mono text-[10px] uppercase tracking-[0.1em] outline-none ${
          tone === "dark"
            ? "border-paper/20 text-paper/80"
            : "border-rule text-ink-soft focus:border-ink"
        }`}
      >
        {LANGS.map((entry) => (
          <option key={entry.id} value={entry.id} className="text-ink">
            {entry.native}
          </option>
        ))}
      </select>
    </label>
  );
}
