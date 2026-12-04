/**
 * Domain types shared by the catalogue, the provider adapters, the pricing
 * engine and the UI.
 */

export type PlatformId = "zomato" | "swiggy" | "eatsure" | "ondc" | "brand";

export type PlatformKind = "aggregator" | "cloud-kitchen" | "open-network" | "direct";

export interface Platform {
  id: PlatformId;
  name: string;
  shortName: string;
  /** Identity colour, used only as a thin rule or mark, never as a large fill. */
  color: string;
  /** Readable ink colour on top of `color`. */
  ink: string;
  kind: PlatformKind;
  /** Two-to-three character mark used in the ledger header. */
  mark: string;
  blurb: string;
}

export interface City {
  id: string;
  name: string;
  state: string;
  areas: string[];
}

export type DishCategory =
  | "Biryani"
  | "Pizza"
  | "Burgers"
  | "South Indian"
  | "North Indian"
  | "Chinese"
  | "Street Food"
  | "Rolls";

export interface Dish {
  id: string;
  name: string;
  category: DishCategory;
  veg: boolean;
  /** Typical menu price in the market, before platform mark-ups. */
  basePrice: number;
  /** Receipt-style SKU shown next to the name. */
  code: string;
  popularity: number;
}

export type OfferKind = "percent" | "flat" | "free-delivery";

export interface Offer {
  code: string;
  label: string;
  kind: OfferKind;
  /** Percentage (0–100) for `percent`, rupees for `flat`. */
  value: number;
  /** Rupee cap for `percent` offers. */
  maxDiscount?: number;
  minOrder: number;
  requiresCoupon: boolean;
}

export interface RejectedOffer {
  code: string;
  label: string;
  reason: string;
}

export interface AppliedOffer {
  code: string;
  label: string;
  discount: number;
  requiresCoupon: boolean;
  kind: OfferKind;
}

export interface LineItem {
  label: string;
  amount: number;
  note?: string;
  /** Negative amounts are discounts. */
  muted?: boolean;
}

export interface ScoreParts {
  price: number;
  speed: number;
  quality: number;
  transparency: number;
}

export interface Quote {
  platformId: PlatformId;
  restaurant: string;
  area: string;
  rating: number;
  ratingCount: number;
  /** Pure-vegetarian kitchen (no meat handled on site). */
  pureVeg: boolean;
  etaMinutes: number;
  distanceKm: number;

  itemPrice: number;
  quantity: number;
  addOns: number;
  packaging: number;
  delivery: number;
  deliveryWaived: boolean;
  freeDeliveryThreshold: number;
  surge: number;
  surgeReason?: string;
  tax: number;
  discount: number;

  /** Everything before the discount is subtracted. */
  subtotal: number;
  total: number;

  appliedOffer?: AppliedOffer;
  rejectedOffers: RejectedOffer[];
  lineItems: LineItem[];

  score: number;
  scoreParts: ScoreParts;

  /** Where this price came from: our simulation, a live network, or the user. */
  source?: QuoteSource;
  /** Human-readable provenance, e.g. the ONDC seller id. */
  sourceNote?: string;
}

export type QuoteSource = "simulated" | "live" | "manual";

export interface SourceStatus {
  platformId: PlatformId;
  mode: QuoteSource;
  note?: string;
}

export interface Comparison {
  dish: Dish;
  city: City;
  area: string;
  quotes: Quote[];
  winner: Quote;
  priciest: Quote;
  /** Rupees saved by ordering from the winner instead of the priciest platform. */
  savings: number;
  /** Rupees per item saved (savings divided by quantity). */
  savingsPerItem: number;
  generatedAt: string;
}

export interface QuoteInput {
  dish: Dish;
  city: City;
  area: string;
  quantity: number;
  /** Extra items added to the cart, in rupees, applied equally on every platform. */
  addOns: number;
  /**
   * Hour of the day (0–23). When set, surge follows the time-of-day model
   * instead of the random roll, which is what powers the hourly price curve.
   */
  hour?: number;
}

export interface PlatformProvider {
  id: PlatformId;
  fetchQuote(input: QuoteInput): Promise<Quote>;
}

export type SortKey = "cheapest" | "fastest" | "value";

export interface Filters {
  vegOnly: boolean;
  maxEta: number | null;
  freeDeliveryOnly: boolean;
  couponOnly: boolean;
  sort: SortKey;
}
