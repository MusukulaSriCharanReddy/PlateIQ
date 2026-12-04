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
- **Timing curve** — the same cart priced at every hour of the day, with lunch/dinner surge bands and the cheapest window to order.
- **Deal-stack explorer** — a ladder of "add ₹10 more" carts per platform, the best cart overall, and the next coupon tier with its real net cost.
- **Split bill** — 2–6 people, per-head totals per platform, and a first-order coupon modelled as a *replacement* for the current offer, not a stack.
- **Crowd prices** — report what you actually paid; medians, ranges and confidence per platform, with seeded samples clearly labelled.
- **Receipt scanner** — paste a receipt or upload a screenshot (OCR in the browser) and PlateIQ extracts the line items and payable total.
- **Monthly receipt** — log "I ordered here" and see spend, savings vs the priciest app, money left on the table and a cheapest-choice streak.
- **Browser price alerts** — the watchlist fires a notification (once per watch per day) when a dish hits your target.
- **Data freshness page** — how much of the ledger is simulated, live or checked, per platform, from what's stored on your device.
- **Kitchen desk** — for restaurants: fee load per platform, the price ladder and the cut needed to be cheapest.
- **Restaurant board** — every kitchen that delivers a dish, cuisine-matched and shared across platforms, with its platform rows and cheapest price.
- **Verdict card** — a 1080×1350 PNG for WhatsApp, via the Web Share API or download.
- **Installable PWA** — manifest, offline shell cache and an install prompt.
- **Four languages** — English, हिन्दी, తెలుగు and தமிழ் for navigation and the main comparison labels.
- **Attribution** — outbound order links carry UTM/affiliate parameters; a clearly labelled sponsored slot never changes the ranking.
- **Mobile-first** — sticky comparison bar, ranked cards below 1280 px, receipt-style ledger above.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS 4 · wouter · framer-motion · Vitest. No server, no database — the published output is fully static; settings, watchlist and price history live in `localStorage`.

## Getting started

```bash
pnpm install
pnpm dev:static     # http://localhost:3000
pnpm check          # typecheck
pnpm test           # 50 unit tests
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
  engine/time.ts         Hourly surge model and the price curve
  engine/cart.ts         Coupon thresholds, cart ladder, next unlock
  engine/split.ts        Per-head totals and first-order coupon swaps
  engine/reports.ts      Crowd reports: median, confidence, plausibility
  engine/restaurant.ts   Restaurant directory across platforms
  lib/                   Deterministic RNG, INR formatting
client/src/
  pages/                 Home, Compare, Watchlist, Savings, Freshness, Kitchen, Restaurants
  components/compare/    Verdict, ledger, cards, filters, calculator, drilldown,
                         source strip, live settings, coupons, sparkline, watch
  components/site/       Wordmark, header, city picker, dish search, sample receipt
  lib/                   Live settings, manual prices, snapshots, watchlist,
                         reports, orders, alerts, receipt parser, share card,
                         freshness, i18n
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

## Privacy and storage

There is no account and no server. Settings, checked prices, watchlist, order log, crowd reports and price snapshots live in this browser's `localStorage`; the ONDC gateway is called directly from the browser only when you enable it. Clearing site data clears all of it.

## Design

Receipt Ledger: warm paper (#F7F3EA), near-black ink, and a loud accent — Ledger Lime (#CCF250) — for savings and the winning column, with saffron, teal, indigo and chili carrying the fee lines. Fraunces for display, Plus Jakarta Sans for UI copy, JetBrains Mono for every number; perforated edges, dotted leaders, a rubber-stamp verdict, drifting colour fields and motion that respects `prefers-reduced-motion`.

### Polish pass

- **Mobile navigation:** a full-height sheet behind the header menu — every route with a one-line
  hint, the watchlist count, language picker and the how-it-works links — plus a badge-carrying
  watchlist shortcut in the header. No route is desktop-only any more.
- **Route hygiene:** per-route `document.title` and meta description (`lib/route-meta.ts`),
  scroll-to-top on navigation, a skip-to-content link, visible focus rings and print styles that
  strip the header, footer, sticky bar and tool tabs so a comparison prints as a clean receipt.
- **Charts and tables:** the hourly timing curve scrolls horizontally below `sm` with a 540 px
  minimum width, larger axis labels and a legend; the kitchen table uses the same edge-faded
  scroller. Tabs take arrow-key/Home/End focus.
- **Empty states that teach:** the savings page pairs its empty state with a three-step "how the
  receipt fills up" card, a "Try a sample month" button (rows are engine-built and labelled
  `sample`) and a spend-by-platform rail once orders exist.
- **Consistent page furniture:** Savings, Freshness, Kitchen and Restaurants got receipt-style hero
  bands with colour fields instead of plain gradients, and native selects now use the `.select-field`
  chevron styling.
- **Build:** vendor code split into `react`/`motion`/`ui` chunks, so no chunk trips the 500 kB warning.
