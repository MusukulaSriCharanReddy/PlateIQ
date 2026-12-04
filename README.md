# PlateIQ

**Every rupee, accounted for.** PlateIQ compares the *real* cost of one dish across Indian food-delivery platforms — item price, packaging, delivery, rain/peak surge, GST and the best coupon you're eligible for — then prints the cheapest bill.

The menu price is a rumour. A ₹320 biryani can land at ₹250 on one app and ₹342 on another depending on surge, a delivery threshold you did or didn't cross, and whether a 60%-off coupon actually applies to your cart.

> **Data notice:** this build runs on a **seeded, simulated catalogue**. No live prices are scraped or fetched. Every platform is a swappable adapter (see [Going live](#going-live)).

## What it does

- **Dish + location search** — 17 dishes, 6 cities (Bengaluru, Hyderabad, Mumbai, Delhi NCR, Pune, Chennai) with neighbourhoods, autocomplete and keyboard navigation.
- **Five platforms, one ledger** — Zomato, Swiggy, EatSure, the ONDC network and brand-direct ordering, side by side.
- **Transparent bill** — item × qty, other cart items, packaging, delivery (waived above each platform's threshold), surge, GST (5% food / 18% delivery, charged after the discount) and the best eligible coupon.
- **Verdict** — cheapest platform, final payable amount, and the exact saving versus the most expensive option.
- **Drilldown** — restaurant, rating, ETA, distance, every offer with the reason it was or wasn't applied, and the full line-item bill.
- **Filters** — pure-veg kitchens, max ETA, free delivery only, offer applied only; sort by cheapest, fastest or best value.
- **Savings calculator** — change quantity or add other items and watch the winner flip as coupons unlock.
- **Mobile-first** — sticky comparison bar, ranked cards below 1280 px, receipt-style ledger above.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS 4 · wouter · Vitest. No server, no database — the published output is fully static.

## Getting started

```bash
pnpm install
pnpm dev:static     # http://localhost:3000
pnpm check          # typecheck
pnpm test           # 20 unit tests
pnpm build:static   # static build in dist/public
```

## Project structure

```
shared/
  domain.ts              Platform, Dish, Offer, Quote, Comparison types
  catalogue/             Seeded platforms, cities and dishes
  engine/pricing.ts      Landed-cost maths, coupon selection, GST split
  engine/scoring.ts      Value score (price 55 / ETA 20 / rating 15 / clarity 10)
  providers/             One adapter per platform + the aggregator
  lib/                   Deterministic RNG, INR formatting
client/src/
  pages/                 Home (search) and Compare (the ledger)
  components/compare/    Verdict, ledger table, cards, filters, calculator, drilldown
  components/site/       Wordmark, header, city picker, dish search, sample receipt
```

## Going live

Each platform is a single file in `shared/providers/`. Replace `fetchQuote` with a real client and the rest of the app — pricing, scoring, ranking, UI — stays unchanged.

```ts
export const zomatoProvider = createProvider("zomato", SPEC, [24, 45]);
// swap createProvider for an adapter that calls your real data source
```

Real coverage needs a legitimate source: partner/affiliate APIs, the ONDC (Beckn) network for seller-direct pricing, or restaurant-published menus. Scraping Zomato or Swiggy directly is not a viable route — both block it and require agreements.

## Design

Receipt Ledger: warm paper (#F6F3EC), near-black ink, and one loud accent — Ledger Lime (#C9F24D) — for savings and the winning column. Bricolage Grotesque for display, IBM Plex Mono for every number, perforated edges, dotted leaders and a rubber-stamp verdict.
