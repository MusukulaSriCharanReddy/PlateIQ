/**
 * Reads a delivery receipt — pasted text or OCR output — into the handful of
 * numbers PlateIQ needs. Real receipts are messy, so every field is optional
 * and the caller shows what was understood before saving anything.
 */

export interface ParsedReceipt {
  item?: number;
  packaging?: number;
  delivery?: number;
  surge?: number;
  tax?: number;
  discount?: number;
  total?: number;
  /** Lines that looked like numbers but matched no known label. */
  unknown: string[];
}

type Field = Exclude<keyof ParsedReceipt, "unknown">;

/**
 * Amounts sit at the end of a receipt line, so the *last* number is the value —
 * "GST 5% 18.50" is ₹18.50, not 5, and "1 x Biryani 320" is ₹320, not 1.
 * Percentages are ignored entirely.
 */
const NUMBER = /(?:₹|rs\.?|inr)?\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)(\s*%)?/gi;

function amountsIn(line: string): number[] {
  return [...line.matchAll(NUMBER)]
    .filter((match) => !match[2])
    .map((match) => Number(match[1].replace(/,/g, "")))
    .filter((value) => Number.isFinite(value));
}

function amountIn(line: string): number | undefined {
  const values = amountsIn(line);
  return values.length ? values[values.length - 1] : undefined;
}

/** Order matters: specific labels are tested before the generic total. */
const RULES: { field: Field; pattern: RegExp }[] = [
  { field: "packaging", pattern: /pack(?:aging|ing|aging charges?)/i },
  { field: "delivery", pattern: /(delivery|shipping|rider|delivery partner)/i },
  { field: "surge", pattern: /(surge|rain|peak|busy|priority)/i },
  { field: "tax", pattern: /(gst|tax|vat|service charge)/i },
  { field: "discount", pattern: /(discount|coupon|offer|promo|savings?)/i },
  { field: "total", pattern: /(grand total|to pay|total payable|total|paid)/i },
];

export function parseReceipt(text: string): ParsedReceipt {
  const numbers: Partial<Record<Field, number>> = {};
  const unknown: string[] = [];

  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  for (const line of lines) {
    const value = amountIn(line);
    if (value === undefined) continue;

    const rule = RULES.find(
      (entry) =>
        entry.pattern.test(line) &&
        !(entry.field === "total" && /sub\s*total|gst|tax/i.test(line)),
    );

    if (!rule) {
      // A line with a name and a price but no fee label is the dish itself,
      // provided it looks like a name (two or more words) and we have no item.
      const words = line.replace(NUMBER, " ").trim().split(/\s+/).filter(Boolean);
      if (numbers.item === undefined && words.length >= 2) {
        numbers.item = value;
      } else {
        unknown.push(line);
      }
      continue;
    }

    const signed = rule.field === "discount" ? -Math.abs(value) : value;
    numbers[rule.field] = (numbers[rule.field] ?? 0) + signed;
  }

  // Receipts often omit the total; reconstruct it when the parts are present.
  if (numbers.total === undefined && numbers.item !== undefined) {
    numbers.total = Math.round(
      (numbers.item ?? 0) +
        (numbers.packaging ?? 0) +
        (numbers.delivery ?? 0) +
        (numbers.surge ?? 0) +
        (numbers.tax ?? 0) +
        (numbers.discount ?? 0),
    );
  }

  return { ...numbers, unknown };
}

/**
 * Pulls the dish line ("1 x Chicken Biryani 320" or "Chicken Biryani 320.00")
 * into the item field, ignoring fee lines.
 */
export function parseItemLine(text: string): { name?: string; amount?: number } {
  const line = text
    .split(/\r?\n/)
    .map((entry) => entry.trim())
    .find(
      (entry) =>
        entry.length > 2 &&
        amountIn(entry) !== undefined &&
        !/pack|delivery|surge|gst|tax|discount|coupon|total|paid/i.test(entry),
    );
  if (!line) return {};
  const amount = amountIn(line);
  const name = line
    .replace(/(?:₹|rs\.?|inr)?\s*[0-9][0-9,]*(?:\.[0-9]{1,2})?\s*$/i, "")
    .replace(/^[\s\d]*[x×]\s*/i, "")
    .replace(/^[\s*:-]+|[\s:-]+$/g, "")
    .trim();
  return { name: name || undefined, amount };
}
