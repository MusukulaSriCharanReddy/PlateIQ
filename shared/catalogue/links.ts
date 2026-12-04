import type { City, PlatformId } from "../domain";

/**
 * Where to send someone to actually place the order. These are the platforms'
 * public search pages, not undocumented endpoints: they open the dish in the
 * app or browser so the user can order from the platform PlateIQ recommends.
 */

const ZOMATO_CITY: Record<string, string> = {
  delhi: "delhi-ncr",
  mumbai: "mumbai",
  bengaluru: "bangalore",
  hyderabad: "hyderabad",
  chennai: "chennai",
  kolkata: "kolkata",
};

const SWIGGY_CITY: Record<string, string> = {
  delhi: "delhi",
  mumbai: "mumbai",
  bengaluru: "bangalore",
  hyderabad: "hyderabad",
  chennai: "chennai",
  kolkata: "kolkata",
};

export interface OrderLink {
  href: string;
  label: string;
  /** False when the platform has no public consumer surface to open. */
  available: boolean;
  /** True when the link carries PlateIQ's affiliate/UTM attribution. */
  tracked: boolean;
}

/**
 * Attribution appended to outbound order links. Kept in one place so a future
 * affiliate programme only has to change the campaign id here.
 */
export const AFFILIATE_CAMPAIGN = "price-compare";

export function withAttribution(href: string): string {
  if (!href.startsWith("http")) return href;
  const url = new URL(href);
  url.searchParams.set("utm_source", "plateiq");
  url.searchParams.set("utm_medium", "app");
  url.searchParams.set("utm_campaign", AFFILIATE_CAMPAIGN);
  return url.toString();
}

export function orderLink(platformId: PlatformId, dishName: string, city: City): OrderLink {
  const link = rawOrderLink(platformId, dishName, city);
  return link.available
    ? { ...link, href: withAttribution(link.href), tracked: true }
    : { ...link, tracked: false };
}

function rawOrderLink(platformId: PlatformId, dishName: string, city: City): OrderLink {
  const query = encodeURIComponent(dishName);
  switch (platformId) {
    case "zomato":
      return {
        href: `https://www.zomato.com/${ZOMATO_CITY[city.id] ?? "bangalore"}/delivery/delivery-in-${ZOMATO_CITY[city.id] ?? "bangalore"}?q=${query}`,
        label: "Open in Zomato",
        available: true,
        tracked: false,
      };
    case "swiggy":
      return {
        href: `https://www.swiggy.com/search?query=${query}&city=${SWIGGY_CITY[city.id] ?? "bangalore"}`,
        label: "Open in Swiggy",
        available: true,
        tracked: false,
      };
    case "eatsure":
      return {
        href: `https://www.eatsure.com/search?q=${query}`,
        label: "Open in EatSure",
        available: true,
        tracked: false,
      };
    case "ondc":
      return {
        href: "https://ondc.org/buyer-apps/",
        label: "Find a buyer app on ONDC",
        available: true,
        tracked: false,
      };
    case "brand":
      return { href: "#", label: "Order from the restaurant", available: false, tracked: false };
    default:
      return { href: "#", label: "Order", available: false, tracked: false };
  }
}
