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
}

export function orderLink(platformId: PlatformId, dishName: string, city: City): OrderLink {
  const query = encodeURIComponent(dishName);
  switch (platformId) {
    case "zomato":
      return {
        href: `https://www.zomato.com/${ZOMATO_CITY[city.id] ?? "bangalore"}/delivery/delivery-in-${ZOMATO_CITY[city.id] ?? "bangalore"}?q=${query}`,
        label: "Open in Zomato",
        available: true,
      };
    case "swiggy":
      return {
        href: `https://www.swiggy.com/search?query=${query}&city=${SWIGGY_CITY[city.id] ?? "bangalore"}`,
        label: "Open in Swiggy",
        available: true,
      };
    case "eatsure":
      return {
        href: `https://www.eatsure.com/search?q=${query}`,
        label: "Open in EatSure",
        available: true,
      };
    case "ondc":
      return {
        href: "https://ondc.org/buyer-apps/",
        label: "Find a buyer app on ONDC",
        available: true,
      };
    case "brand":
      return { href: "#", label: "Order from the restaurant", available: false };
    default:
      return { href: "#", label: "Order", available: false };
  }
}
