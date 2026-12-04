import { useState } from "react";
import { ImageDown, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { Comparison } from "@shared/domain";
import { shareVerdict } from "@/lib/share-card";

export function ShareCardButton({ comparison }: { comparison: Comparison }) {
  const [busy, setBusy] = useState(false);

  return (
    <button
      type="button"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        try {
          const result = await shareVerdict(comparison, window.location.href);
          toast.success(result === "shared" ? "Card shared" : "Card saved as PNG");
        } catch {
          toast.error("Couldn't create the card on this browser.");
        } finally {
          setBusy(false);
        }
      }}
      className="btn btn-ghost py-1.5"
      title="Create a shareable verdict image for WhatsApp"
    >
      {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <ImageDown className="h-3.5 w-3.5" aria-hidden />}
      Verdict card
    </button>
  );
}
