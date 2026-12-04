import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { useLocation } from "wouter";

/**
 * Re-mounts on every route change and plays a short fade-and-lift, so moving
 * between the search and a comparison feels like turning a page.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  return (
    <motion.div
      key={location}
      id="main"
      tabIndex={-1}
      className="outline-none"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
