import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "plateiq.install.dismissed";

export function InstallPrompt() {
  const [event, setEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [dismissed, setDismissed] = useState(() => {
    try {
      return localStorage.getItem(DISMISS_KEY) === "1";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const handler = (native: Event) => {
      native.preventDefault();
      setEvent(native as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  // Wait until the visitor has read something before asking for a spot on the
  // home screen; a banner over the first screen is the fastest way to a "no".
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 520);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!event || dismissed || !scrolled) return null;

  const close = () => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Ignore.
    }
  };

  return (
    <div
      data-print="hide"
      className="fixed bottom-20 left-4 right-4 z-40 mx-auto flex max-w-md items-center gap-3 border border-ink bg-ink px-4 py-3 text-paper shadow-xl sm:left-auto sm:right-6 lg:bottom-6"
    >
      <Download className="h-4 w-4 shrink-0 text-lime" aria-hidden />
      <p className="min-w-0 flex-1 text-[12px] leading-snug">
        Install PlateIQ for one-tap price checks — works offline too.
      </p>
      <button
        type="button"
        onClick={async () => {
          await event.prompt();
          await event.userChoice;
          close();
        }}
        className="shrink-0 border border-lime bg-lime px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-lime-ink"
      >
        Install
      </button>
      <button type="button" onClick={close} aria-label="Dismiss install prompt" className="shrink-0 text-paper/60 hover:text-paper">
        <X className="h-3.5 w-3.5" aria-hidden />
      </button>
    </div>
  );
}
