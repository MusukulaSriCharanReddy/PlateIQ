# PlateIQ — TODO

## 1. Domain model & provider layer
- [x] Shared types for Platform, City, Dish, Offer, Quote, Comparison (`shared/domain.ts`).
- [x] Seeded catalogue: 5 platforms (Zomato, Swiggy, EatSure, ONDC network, brand-direct), 6 cities
      with 4 areas each, 17 dishes across 8 categories with veg flag, SKU code and price band.
- [x] One provider adapter per platform implementing a common `PlatformProvider` contract, each
      producing a Quote with restaurant, rating, pure-veg flag, ETA, distance and its own fee
      structure and offers (`shared/providers/*.ts`, built through `createProvider`).
- [x] Aggregator fans out to all providers, normalises and sorts; `compareQuotes` tolerates
      individual failures and reports them (`shared/providers/index.ts`).

## 2. Pricing & scoring engine
- [x] Landed cost = item×qty + other items + packaging + delivery + surge + taxes − best eligible
      discount, rounded to the rupee; delivery waived above the platform threshold; GST split 5%
      on food/packaging and 18% on delivery (`shared/engine/pricing.ts`, covered by tests).
- [x] Coupon selection picks the best applicable offer by rupee discount and explains ineligible
      offers ("Needs a ₹499 cart — you're ₹180 short", "Delivery is already free").
- [x] Value score 0–100 weighting price 55 / ETA 20 / rating 15 / offer transparency 10; ranking
      cheapest-first with ties broken on ETA (`shared/engine/scoring.ts`).

## 3. Search & discovery
- [x] Dish search with autocomplete (name, category, multi-word match), arrow/enter/escape
      keyboard handling, active-row highlight and clear button (`DishSearch.tsx`).
- [x] City picker across 6 cities with neighbourhood chips; choice persists in localStorage.
- [x] Trending dishes row with live "delivered from" prices, and a how-it-works strip.

## 4. Comparison experience
- [x] Verdict card: winner, final payable (count-up), saving vs. the priciest app, per-item context,
      ETA/rating/offer chips and a rotated stamp.
- [x] Ledger table (≥1280 px): platforms as columns, cost components as rows with dotted leaders,
      highlighted winning column and a stacked cost bar per platform.
- [x] Platform cards below 1280 px, ranked, winner highlighted and stamped; sticky bottom bar with
      winner + delta on mobile.
- [x] Drilldown sheet per platform: restaurant, rating, ETA, distance, every offer with applied /
      rejected reasons, full line-item bill and score breakdown.
- [x] Filters: pure-veg kitchens, max ETA (any/30/40/50), free delivery only, offer applied only;
      sort cheapest/fastest/best value; active count and reset.
- [x] Savings calculator: quantity 1–10 and cart add-ons (0/150/300/500/typed) recompute every
      quote, the winner and the savings live.
- [x] Empty state when filters remove every platform: reset action, nearby dishes and other cities.

## 5. Polish & delivery
- [x] Receipt-ledger design system in `index.css` (paper/ink/lime tokens, perforated edges, notches,
      stamps, dotted leaders, mono numerals), Bricolage/Inter/IBM Plex Mono, 360 px → 1440 px.
- [x] Reduced-motion support, visible focus rings, semantic headings, labelled controls,
      `aria-pressed`/`aria-checked` on filters.
- [x] `public/manus-routes.json`, per-page titles, favicon, OG metadata, project `logoUrl`.
- [x] Typecheck clean (`pnpm check`), 20 unit tests green, dev server declared and serving,
      static build verified.
- [x] Checkpoint pushed to `origin/main` (20a7599).
- [x] Spacing/typography/colour pass: shared `.section`/`.section-tight` rhythm, `.section-title`,
      `.lede`, `.section-intro`, `.micro`, `.mono-label`, `.btn*`, `.chip`, `.tag` utilities and
      cost/veg colour tokens; every page (Home, Compare, 404) uses them, 404 restyled to the
      receipt system, shared `SiteFooter`, 3 px card radius and one uppercase tracking scale.
- [x] Visual upgrade pass: Fraunces + Plus Jakarta Sans + JetBrains Mono type system, expanded
      palette (saffron/teal/indigo/chili/plum), colour-coded cost bars, drifting aurora hero,
      marquee receipt strip, staggered scroll reveals, spring card hover, animated bars and
      count-ups, scroll-progress header line, page transitions and a dark footer — all
      reduced-motion aware; typecheck clean, 20 tests green, static build verified.
- [x] Live data layer: Beckn/ONDC search builder + on_search normaliser, gateway settings sheet
      with connection test, manual "checked price" capture per platform, source merge
      (checked > live > simulated) and a data-sources strip labelling every quote.
- [x] Features: price watchlist page with targets and 14-day sparklines, coupon explorer across
      platforms, share/WhatsApp/CSV export, deep links that open the dish in each app.
- [x] 7 new tests for the ONDC adapter and source merging (27 total), typecheck clean, build verified.
- [x] Timing curve, deal-stack cart ladder, split bill with first-order coupon swaps.
- [x] Crowd price reports with confidence scoring; receipt parser + in-browser OCR.
- [x] Order log with monthly receipt, savings vs priciest, overpay and streaks.
- [x] Browser price alerts (once per watch per day), PWA manifest + offline shell + install prompt.
- [x] Shareable 1080×1350 verdict cards, restaurant board, kitchen pricing desk, data freshness page.
- [x] Four-language UI (English/Hindi/Telugu/Tamil), UTM attribution, labelled sponsored slot.
- [x] 50 tests passing (engine + receipt parser), typecheck clean, production build verified.
- [x] Polish pass: mobile nav sheet + watchlist shortcut, per-route titles/descriptions, scroll
      restore, skip link, print stylesheet, focus-visible rings, arrow-key tabs, responsive timing
      chart with legend, savings right rail + labelled sample month, hero bands on the new pages,
      `.select-field` selects, edge-faded table scrollers, vendor chunk splitting.
- [x] Typecheck clean, 50 tests green, static build without chunk warnings.
