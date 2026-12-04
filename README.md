# PlateIQ

**Every rupee, accounted for.** PlateIQ compares the *real* cost of one dish across Indian food-delivery platforms — item price, packaging, delivery, rain/peak surge, GST and the best coupon you're eligible for — then prints the cheapest bill.

The menu price is a rumour. A ₹320 biryani can land at ₹250 on one app and ₹342 on another depending on surge, a delivery threshold you did or didn't cross, and whether a 60%-off coupon actually applies to your cart.

> **Data notice:** by default this build runs on a **seeded, simulated catalogue**. It can also show real prices: an ONDC/Beckn gateway for the open network, and prices you check yourself in the closed apps. Every price is labelled **Live**, **Checked** or **Simulated**, so you always know what you are looking at (see [Live data](#live-data)).

## What it does

- **Dish + location search** — 17 dishes, 6 cities (Bengaluru, Hyderabad, Mumbai, Delhi NCR, Pune, Chennai) with neighbourhoods, autocomplete and keyboard navigation.
- **Five platforms, one ledger** — Zomato, Swiggy, EatSure, the ONDC network and brand-direct ordering, side by side.
- **Transparent bill** — item × qty, other cart items, packaging, delivery (waived above each platform's threshold), surge, GST (5% food / 18% delivery, charged after the discount) and the best eligible coupon.
- **Verdict** — cheapest platform, final payable amount, and the exact saving versus the most expensive option.
- **Drilldown** — restaurant, rating, ETA, distance, every offer with the reason it was or wasn't applied, the full line-item bill and a 14-day price line.
- **Filters** — pure-veg kitchens, max ETA, free delivery only, offer applied only; sort by cheapest, fastest or best value.
- **Savings calculator** — change quantity or add other items and watch the winner flip as coupons unlock.
- **Live data layer** — a real Beckn `search` builder and `on_search` normaliser for ONDC, plus a settings sheet where you point it at a gateway (BAP id and optional bearer token) and test the connection.
- **Checked prices** — type the checkout amount you see in Zomato, Swiggy, EatSure or a restaurant's app; it overrides the simulation for that dish and location, with a timestamp.
- **Price watchlist** — pin a dish, set the price you would happily pay, and see the current price against your target with a sparkline.
- **Coupon explorer** — every code across every platform, whether it applied, what it saved, and how much more you would need to add to unlock it.
- **Share and export** — copy the link, send it on WhatsApp, or download the ledger as CSV.
- **Open in app** — from any bill, jump straight to that dish on Zomato, Swiggy, EatSure or a buyer app on ONDC.
- **Mobile-first** — sticky comparison bar, ranked cards below 1280 px, receipt-style ledger above.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS 4 · wouter · framer-motion · Vitest. No server, no database — the published output is fully static; settings, watchlist and price history live in `localStorage`.

## Getting started

```bash
pnpm install
pnpm dev:static     # http://localhost:3000
pnpm check          # typecheck
pnpm test           # 27 unit tests
pnpm build:static   # static build in dist/public
```

## Project structure

```
shared/
  domain.ts              Platform, Dish, Offer, Quote, Comparison types
  catalogue/             Seeded platforms, cities, dishes and app deep links
  engine/pricing.ts      Landed-cost maths, coupon selection, GST split
  engine/scoring.ts      Value score (price 55 / ETA 20 / rating 15 / clarity 10)
  providers/             One adapter per platform + the aggregator
  sources/               ONDC/Beckn adapter, external quote factory, source merging
  lib/                   Deterministic RNG, INR formatting
client/src/
  pages/                 Home (search), Compare (the ledger), Watchlist
  components/compare/    Verdict, ledger, cards, filters, calculator, drilldown,
                         source strip, live settings, coupons, sparkline, watch
  components/site/       Wordmark, header, city picker, dish search, sample receipt
  lib/                   Live settings, manual prices, snapshots, watchlist
```

## Live data

Three sources feed the ledger, merged in order of trust: **checked** prices you entered, then **live** prices from the ONDC network, then the **simulation**. Anything without better data keeps its simulated quote, labelled as such in the data-sources strip above the ledger.

**ONDC.** `shared/sources/ondc.ts` builds a genuine Beckn `search` (`domain: ONDC:RET10`, `core_version 1.2.0`, the city's telecom circle, an item descriptor and a delivery fulfilment) and normalises `on_search` payloads — `bpp/providers`, item price, `quote.breakup` lines and `@ondc/org/TAT` — back into ledger quotes. You need a registered BAP id and a gateway or BPP search URL; browsers also need that endpoint to send CORS headers, which normally means your own proxy.

```ts
import { buildOndcSearch, normaliseOndcResponse } from "@shared/sources/ondc";

const request = buildOndcSearch({
  dish, city, area,
  bapId: "bap.example.com",
  bapUri: "https://bap.example.com",
});
```

**Closed apps.** Zomato, Swiggy and EatSure publish no consumer API. Live prices from them need a merchant or partner agreement (or an affiliate feed); `shared/providers/*.ts` is the swap-in point — replace `fetchQuote` and pricing, scoring, ranking and the UI stay unchanged. Until then the honest route is the one built into the app: check the checkout total yourself and enter it. Scraping those apps is not a viable route — they block it and require agreements.

## Design

Receipt Ledger: warm paper (#F7F3EA), near-black ink, and a loud accent — Ledger Lime (#CCF250) — for savings and the winning column, with saffron, teal, indigo and chili carrying the fee lines. Fraunces for display, Plus Jakarta Sans for UI copy, JetBrains Mono for every number; perforated edges, dotted leaders, a rubber-stamp verdict, drifting colour fields and motion that respects `prefers-reduced-motion`.
