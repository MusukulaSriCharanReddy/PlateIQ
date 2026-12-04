import { useEffect } from "react";
import { useLocation } from "wouter";
import { routeMeta } from "@/lib/route-meta";

/**
 * Scrolls to the top on navigation and keeps the document title and meta
 * description in step with the route. Without this a client-rendered site keeps
 * the home page's title on every URL, which breaks link previews and search.
 */
export function RouteEffects() {
  const [location] = useLocation();

  useEffect(() => {
    const pathname = location.split("?")[0];
    const meta = routeMeta(pathname);
    document.title = meta.title;

    let tag = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!tag) {
      tag = document.createElement("meta");
      tag.name = "description";
      document.head.appendChild(tag);
    }
    tag.content = meta.description;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "instant" as ScrollBehavior });
  }, [location]);

  return null;
}
