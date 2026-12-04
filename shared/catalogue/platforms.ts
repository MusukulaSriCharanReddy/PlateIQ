import type { Platform, PlatformId } from "../domain";

export const PLATFORMS: Platform[] = [
  {
    id: "zomato",
    name: "Zomato",
    shortName: "Zomato",
    color: "#E23744",
    ink: "#FFFFFF",
    kind: "aggregator",
    mark: "ZO",
    blurb: "Deepest restaurant choice, heaviest fee stack",
  },
  {
    id: "swiggy",
    name: "Swiggy",
    shortName: "Swiggy",
    color: "#FC8019",
    ink: "#14120E",
    kind: "aggregator",
    mark: "SW",
    blurb: "Fastest average delivery, surge-prone",
  },
  {
    id: "eatsure",
    name: "EatSure",
    shortName: "EatSure",
    color: "#F5C518",
    ink: "#14120E",
    kind: "cloud-kitchen",
    mark: "ES",
    blurb: "Own kitchens, zero delivery fee, no surge",
  },
  {
    id: "ondc",
    name: "ONDC Network",
    shortName: "ONDC",
    color: "#1F5EFF",
    ink: "#FFFFFF",
    kind: "open-network",
    mark: "ON",
    blurb: "Seller-direct pricing over the open network",
  },
  {
    id: "brand",
    name: "Brand Direct",
    shortName: "Direct",
    color: "#14120E",
    ink: "#C9F24D",
    kind: "direct",
    mark: "BD",
    blurb: "The restaurant's own app, no aggregator cut",
  },
];

export const PLATFORM_MAP: Record<PlatformId, Platform> = PLATFORMS.reduce(
  (acc, platform) => {
    acc[platform.id] = platform;
    return acc;
  },
  {} as Record<PlatformId, Platform>,
);

export function getPlatform(id: PlatformId): Platform {
  return PLATFORM_MAP[id];
}
