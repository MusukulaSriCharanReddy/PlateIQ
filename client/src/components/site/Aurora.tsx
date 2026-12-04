import { cn } from "@/lib/utils";

/**
 * Soft, slowly drifting colour fields behind a section. Purely decorative:
 * hidden from assistive tech and disabled under reduced-motion by the global
 * stylesheet.
 */
export function Aurora({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      <div
        className="animate-drift absolute -left-24 -top-32 h-[26rem] w-[26rem] rounded-full opacity-60 blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(204,242,80,0.75), transparent 70%)" }}
      />
      <div
        className="animate-drift absolute -right-20 top-4 h-[22rem] w-[22rem] rounded-full opacity-50 blur-3xl"
        style={{
          background: "radial-gradient(circle, rgba(242,167,27,0.6), transparent 70%)",
          animationDelay: "-7s",
        }}
      />
      <div
        className="animate-drift absolute bottom-[-14rem] left-1/3 h-[24rem] w-[24rem] rounded-full opacity-40 blur-3xl"
        style={{
          background: "radial-gradient(circle, rgba(15,143,124,0.55), transparent 70%)",
          animationDelay: "-14s",
        }}
      />
    </div>
  );
}
