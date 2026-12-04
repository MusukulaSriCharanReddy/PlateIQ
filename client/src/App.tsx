import { lazy, Suspense } from "react";
import { MotionConfig } from "framer-motion";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { PageTransition } from "@/components/motion/PageTransition";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import { I18nProvider } from "./lib/i18n";
import { InstallPrompt } from "./components/site/InstallPrompt";
import { RouteEffects } from "./components/site/RouteEffects";

const Compare = lazy(() => import("./pages/Compare"));
const Watchlist = lazy(() => import("./pages/Watchlist"));
const Savings = lazy(() => import("./pages/Savings"));
const Freshness = lazy(() => import("./pages/Freshness"));
const Kitchen = lazy(() => import("./pages/Kitchen"));
const Restaurants = lazy(() => import("./pages/Restaurants"));

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/compare/:dishId"}>
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-mute">
                Loading the ledger…
              </p>
            </div>
          }
        >
          <Compare />
        </Suspense>
      </Route>
      <Route path={"/watchlist"}>
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-mute">
                Loading your watchlist…
              </p>
            </div>
          }
        >
          <Watchlist />
        </Suspense>
      </Route>
      <Route path="/savings">
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-mute">
                Opening your receipt…
              </p>
            </div>
          }
        >
          <Savings />
        </Suspense>
      </Route>
      <Route path="/freshness">
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-mute">
                Counting the data…
              </p>
            </div>
          }
        >
          <Freshness />
        </Suspense>
      </Route>
      <Route path="/kitchen">
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-mute">
                Pricing the desk…
              </p>
            </div>
          }
        >
          <Kitchen />
        </Suspense>
      </Route>
      <Route path="/restaurants/:dishId">
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-mute">
                Finding the kitchens…
              </p>
            </div>
          }
        >
          <Restaurants />
        </Suspense>
      </Route>
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <I18nProvider>
        <ThemeProvider defaultTheme="light">
        <MotionConfig reducedMotion="user">
          <TooltipProvider>
            <Toaster />
            <a href="#main" className="skip-link">
              Skip to content
            </a>
            <RouteEffects />
            <PageTransition>
              <Router />
              <InstallPrompt />
            </PageTransition>
          </TooltipProvider>
        </MotionConfig>
        </ThemeProvider>
      </I18nProvider>
    </ErrorBoundary>
  );
}

export default App;
