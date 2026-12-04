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

const Compare = lazy(() => import("./pages/Compare"));
const Watchlist = lazy(() => import("./pages/Watchlist"));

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
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <MotionConfig reducedMotion="user">
          <TooltipProvider>
            <Toaster />
            <PageTransition>
              <Router />
            </PageTransition>
          </TooltipProvider>
        </MotionConfig>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
