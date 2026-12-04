import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { motion } from "framer-motion";
import { useEffect } from "react";
import { useLocation } from "wouter";
import { Aurora } from "@/components/site/Aurora";
import { Wordmark } from "@/components/site/Wordmark";

// Hosting answers this path with HTTP 404 while still serving the app.
const NOT_FOUND_PATH = "/404";

// Render for unknown routes and for items the server confirmed missing (e.g. `/page/:id`).
// The redirect is irreversible: never render while loading, on other errors, or before auth resolves.
export default function NotFound() {
  const [, setLocation] = useLocation();

  useEffect(() => {
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex";
    document.head.appendChild(robots);

    // Full-page navigation: a client-side route change sends no request, so no 404 status.
    if (window.location.pathname.replace(/\/$/, "") !== NOT_FOUND_PATH) {
      window.location.replace(NOT_FOUND_PATH);
    }

    return () => robots.remove();
  }, []);

  const handleGoHome = () => {
    setLocation("/");
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden">
      <Aurora />
      <div
        aria-hidden
        className="grid-paper pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black,transparent_78%)]"
      />

      <header className="relative border-b border-rule bg-paper-2">
        <div className="container flex h-16 items-center">
          <Wordmark />
          <p className="ml-3 hidden mono-label md:block">Every rupee, accounted for</p>
        </div>
      </header>

      <main className="container section relative flex flex-1 items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 18, rotate: -0.6 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="paper-card perforated relative w-full max-w-[440px] px-6 py-10 text-center shadow-[0_18px_40px_-24px_rgba(22,19,13,0.45)] sm:px-10"
        >
          <span className="notch -left-1.5 top-1/2 -translate-y-1/2" aria-hidden />
          <span className="notch -right-1.5 top-1/2 -translate-y-1/2" aria-hidden />

          <p className="micro">PlateIQ · error slip</p>

          <p className="mt-4 font-mono text-5xl font-semibold leading-none tracking-[-0.04em] text-gradient-warm tabular">
            404
          </p>

          <h1 className="mt-4 font-display text-2xl font-bold leading-tight">
            This bill never printed.
          </h1>

          <p className="section-intro mx-auto mt-2 max-w-sm">
            The page you asked for isn't on the menu. It may have been moved, renamed, or the
            link was mistyped.
          </p>

          <div className="my-6 border-t border-dashed border-rule-strong" />

          <div className="flex flex-col justify-center gap-2 sm:flex-row">
            <button type="button" onClick={handleGoHome} className="btn btn-primary justify-center">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
              Back to the search
            </button>
            <a href="/#how" className="btn btn-ghost justify-center">
              How it works
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </a>
          </div>

          <p className="mono-label mt-8 leading-relaxed">
            Simulated preview · nothing was charged
          </p>
        </motion.div>
      </main>
    </div>
  );
}
