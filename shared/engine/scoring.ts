import type { Quote, ScoreParts } from "../domain";

export const SCORE_WEIGHTS: ScoreParts = {
  price: 0.55,
  speed: 0.2,
  quality: 0.15,
  transparency: 0.1,
};

const clamp = (value: number) => Math.max(0, Math.min(100, Math.round(value)));

function pricePart(total: number, cheapest: number, priciest: number): number {
  if (priciest === cheapest) return 100;
  return clamp(100 - ((total - cheapest) / (priciest - cheapest)) * 100);
}

function speedPart(etaMinutes: number): number {
  // 15 minutes scores 100, 70 minutes scores roughly 0.
  return clamp(100 - (etaMinutes - 15) * (100 / 55));
}

function qualityPart(rating: number): number {
  // 3.3 → 0, 4.8 → 100.
  return clamp(((rating - 3.3) / 1.5) * 100);
}

function transparencyPart(quote: Quote): number {
  let score = 70;
  if (quote.surge > 0) score -= 25;
  if (quote.packaging > 30) score -= 10;
  if (quote.deliveryWaived) score += 10;
  if (quote.appliedOffer) score += 15;
  return clamp(score);
}

export function applyScores(quotes: Quote[]): Quote[] {
  if (quotes.length === 0) return quotes;
  const totals = quotes.map((quote) => quote.total);
  const cheapest = Math.min(...totals);
  const priciest = Math.max(...totals);

  return quotes.map((quote) => {
    const parts: ScoreParts = {
      price: pricePart(quote.total, cheapest, priciest),
      speed: speedPart(quote.etaMinutes),
      quality: qualityPart(quote.rating),
      transparency: transparencyPart(quote),
    };
    const score = Math.round(
      parts.price * SCORE_WEIGHTS.price +
        parts.speed * SCORE_WEIGHTS.speed +
        parts.quality * SCORE_WEIGHTS.quality +
        parts.transparency * SCORE_WEIGHTS.transparency,
    );
    return { ...quote, score, scoreParts: parts };
  });
}

export function rankByCheapest(quotes: Quote[]): Quote[] {
  return [...quotes].sort(
    (a, b) => a.total - b.total || a.etaMinutes - b.etaMinutes,
  );
}
