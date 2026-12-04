import { useState } from "react";
import { Check, ReceiptText } from "lucide-react";
import { toast } from "sonner";
import { logOrder } from "@/lib/orders";
import type { Comparison, PlatformId } from "@shared/domain";

export function OrderLogButton({ comparison, platformId }: { comparison: Comparison; platformId: PlatformId }) {
  const [logged, setLogged] = useState(false);

  return (
    <button
      type="button"
      onClick={() => {
        logOrder(comparison, platformId);
        setLogged(true);
        toast.success("Logged to your monthly receipt", {
          description: "See savings, overpay and your cheapest-choice streak in Savings.",
          action: { label: "Open", onClick: () => (window.location.href = "/savings") },
        });
      }}
      className="btn btn-ghost w-full justify-center py-1.5"
    >
      {logged ? <Check className="h-3.5 w-3.5" aria-hidden /> : <ReceiptText className="h-3.5 w-3.5" aria-hidden />}
      {logged ? "Logged" : "I ordered here"}
    </button>
  );
}
