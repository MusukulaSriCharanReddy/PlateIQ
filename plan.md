# PlateIQ — Implementation & Design Plan

## 1. Product

PlateIQ compares the **true landed cost** of one dish across Indian food-delivery platforms
(Zomato, Swiggy, EatSure, the ONDC network, and brand-direct apps) for a chosen city, and declares
a cheapest-wins verdict with the exact rupee gap. The comparison includes item price, packaging,
delivery, surge, taxes and the best applicable coupon — not just the menu price, which is where
most "cheaper app" claims fall apart.

Deliverable: a responsive, mobile-first web app. This build uses **simulated data** behind a
provider layer so real adapters can replace it later.

## 2. Stack & structure

React 19 + Vite + Tailwind 4 + wouter, from the `web-db-user` starter. **No server, no database**
(power-up not selected): everything runs client-side, so the published output is static.

```
shared/
  types.ts                 Domain types: Platform, City, Dish, Offer, Quote, Comparison
  catalogue/platforms.ts   The five platforms + brand colours
  catalogue/cities.ts      Cities and delivery areas
  catalogue/dishes.ts      Seeded dish catalogue (price band, veg flag, category)
  providers/types.ts       PlatformProvider contract
  providers/sim.ts         Deterministic pseudo-random helpers + shared fee maths
  providers/zomato.ts ...  One adapter per platform (swap-in point for real APIs)
  providers/index.ts       Aggregator: fan-out, normalise, sort
  engine/pricing.ts        Landed-cost maths (GST split, coupon eligibility, free-delivery)
  engine/scoring.ts        Value score (price 55 / ETA 20 / rating 15 / transparency 10)
  engine/offers.ts         Coupon catalogue + "best applicable" selection
client/src/
  pages/Home.tsx           Search landing: hero, city, trending dishes, how-it-works
  pages/Compare.tsx        Results: verdict, ledger table, filters, calculator, drilldown
  components/compare/*     VerdictCard, LedgerTable, PlatformCard, CostBar, DrilldownSheet,
                           FilterRail, SavingsCalculator, StickyBar
  components/site/*        Wordmark, SiteHeader, CityPicker, DishSearch
  hooks/useComparison.ts   Async provider fan-out with loading/error state
```

## 3. Behaviour

- **Search**: autocomplete over the dish catalogue (name + category + veg), keyboard navigable.
  City picker with 6 cities; area shown in results.
- **Fan-out**: 5 providers resolve with staggered simulated latency (250–900 ms); skeletons show
  per column. A failed provider shows a retry row rather than killing the page.
- **Pricing**: item×qty + packaging + delivery (waived above each platform's threshold) + surge +
  GST (5% on food + packaging, 18% on delivery) − best eligible discount. All rounded to the rupee.
- **Verdict**: cheapest platform, final payable, saving vs. the most expensive, and a per-item
  saving. Ties break on faster ETA.
- **Calculator**: quantity stepper (1–10) and cart value override; recomputes all quotes and the
  winner live, including which coupons become eligible.
- **Filters**: veg-only, max ETA, free-delivery only, coupon-required only; sort by cheapest,
  fastest or best value.
- **Drilldown**: per-platform sheet with restaurant, rating, ETA, distance, every offer and why it
  did or did not apply, plus the full line-item bill.
- **Empty state**: unknown dish → suggestions of nearby dishes and cities.
- **Sticky bar** (mobile): winner + delta, jumps to the verdict.

## 4. Design

Selected style: **Receipt Ledger** — the typographic language of thermal receipts and price tags,
turned into a product interface.

- **Design Movement**: Swiss editorial typography crossed with neo-brutalist receipt printing —
  ink on paper, ruled lines, stamps, tabular figures.
- **Core Principles**: (1) Every rupee is visible and attributable; (2) the cheapest answer is the
  loudest thing on screen; (3) type does the work, ornament does not; (4) nothing is decorative
  that could instead carry information.
- **Color Philosophy**: warm paper (#F6F3EC) and near-black ink (#14120E) as the ledger itself, so
  prices read like print. A single loud accent — **Ledger Lime #C9F24D** — marks savings and the
  winning column, because money saved should feel like a highlight, not a mood. Platform colours
  appear only as thin identity rules, never as large fills.
- **Layout Paradigm**: a two-column ledger spread — a narrow left rail (search, city, filters,
  verdict pinned) and a wide right-hand comparison ledger. Not a centered card grid; the table is
  the page. Mobile collapses to a stacked receipt.
- **Signature Elements**: perforated receipt edges (dashed rules with punched notches); dotted
  leader lines between label and amount; a rotated rubber-stamp verdict badge.
- **Interaction Philosophy**: comparisons should feel like tallying a bill — hover a row to trace
  its component in every column, toggle a filter and watch the winner re-stamp itself.
- **Animation**: 180–320 ms; rows slide up staggered 40 ms; amounts count up once; the verdict
  stamp presses in (scale 1.15 → 1, rotate −6° → −3°) with a short settle; underline draw on
  search focus. All motion honours `prefers-reduced-motion`.
- **Typography System**: Bricolage Grotesque (display, 600–800, tight tracking) / Inter (UI body)
  / IBM Plex Mono (every number, label and micro-copy; tabular figures). Prices are mono and
  large; labels are mono uppercase 10–11 px with 0.08em tracking.
- **Brand Essence**: The price ledger for hungry people — shows the real bill before you tap
  order. *Blunt, precise, quietly funny.*
- **Brand Voice**: short, declarative, numbers first. "Swiggy wins by ₹47 — and it's 6 minutes
  faster." / "That ₹100 coupon needs a ₹399 cart. You're ₹60 short."
- **Wordmark & Logo**: `plate` in heavy Bricolage lowercase, `IQ` set in a lime chip of IBM Plex
  Mono, sitting on a baseline rule like a receipt total.
- **Signature Brand Color**: Ledger Lime #C9F24D.

## 5. Design revision 2 — "printed ledger, in colour"

- **Typography System**: Fraunces (variable, SOFT 24 / WONK 1, 400–900) for display, Plus Jakarta
  Sans for UI copy, JetBrains Mono for every figure and micro-label. Fraunces gives the receipt a
  printed, editorial voice; the geometric sans keeps controls crisp next to it.
- **Colour Philosophy**: the paper and ink stay, but the palette gains a supporting cast —
  saffron (peak-hour money), teal (free delivery / network), indigo (delivery fee), chili (surge)
  and plum. Cost segments are colour-coded rather than grey, so a bill reads at a glance.
- **Motion**: a page-level fade-and-lift on every route change; staggered headline words; a
  drifting aurora behind the hero; a floating sample receipt; scroll-reveal for sections; spring
  hover on cards; bars that draw themselves; a scroll-progress hairline under the header; and a
  spring-in sticky bar on mobile. All of it collapses under `prefers-reduced-motion`.
- **Signature Elements (added)**: the marquee receipt strip, the gradient underline under
  "accounted", platform-coloured column heads in the ledger, and a dark footer that closes the
  page like the back of a bill.
