import { getDish } from "@shared/catalogue/dishes";

export interface RouteMeta {
  title: string;
  description: string;
}

const BASE = "PlateIQ — Every rupee, accounted for";

const DESCRIPTIONS: Record<string, string> = {
  "/": "Compare the real landed cost of a dish across Zomato, Swiggy, EatSure, ONDC and brand-direct apps — fees, surge, GST and coupons included.",
  "/watchlist": "Dishes you're waiting for a better price on, with 14-day price lines and browser alerts when they hit your target.",
  "/savings": "Your monthly food-delivery receipt: what you spent, what you saved versus the priciest app, and how often you picked the cheapest option.",
  "/freshness": "How much of the PlateIQ ledger is simulated, live from ONDC or checked by diners — counted from what's stored on your device.",
  "/kitchen": "For restaurants: fee load per platform, where your dish sits on the neighbourhood price ladder, and the cut needed to be cheapest.",
};

/**
 * Titles and descriptions per route. Kept in one place so the SPA updates
 * document.title and the meta description on navigation, which is what link
 * previews and search engines actually read on a client-rendered site.
 */
export function routeMeta(pathname: string): RouteMeta {
  const clean = pathname.replace(/\/+$/, "") || "/";

  if (clean.startsWith("/compare/")) {
    const dish = getDish(clean.slice("/compare/".length));
    return {
      title: dish ? `${dish.name} price comparison — PlateIQ` : BASE,
      description: dish
        ? `${dish.name} compared across five delivery platforms, with packaging, delivery, surge, GST and the best coupon included. See the cheapest final bill.`
        : DESCRIPTIONS["/"],
    };
  }

  if (clean.startsWith("/restaurants/")) {
    const dish = getDish(clean.slice("/restaurants/".length));
    return {
      title: dish ? `${dish.name}, kitchen by kitchen — PlateIQ` : BASE,
      description: dish
        ? `Every kitchen delivering ${dish.name.toLowerCase()}, priced on each platform that lists it, with the cheapest option first.`
        : DESCRIPTIONS["/"],
    };
  }

  if (DESCRIPTIONS[clean]) {
    return {
      title: clean === "/" ? "PlateIQ — Compare food prices across delivery apps" : `${titleFor(clean)} — PlateIQ`,
      description: DESCRIPTIONS[clean],
    };
  }

  return {
    title: "Page not found — PlateIQ",
    description: "This bill never printed. Head back to the search and compare a dish.",
  };
}

function titleFor(path: string): string {
  switch (path) {
    case "/watchlist":
      return "Your price watchlist";
    case "/savings":
      return "Your monthly savings receipt";
    case "/freshness":
      return "How fresh is the ledger?";
    case "/kitchen":
      return "Kitchen pricing desk";
    default:
      return "PlateIQ";
  }
}
