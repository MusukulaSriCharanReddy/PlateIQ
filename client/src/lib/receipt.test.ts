import { describe, expect, it } from "vitest";
import { parseItemLine, parseReceipt } from "./receipt";

const RECEIPT = `Rebel Bowl
1 x Chicken Biryani  320.00
Packaging charges     15.00
Delivery fee          32.00
Rain surcharge        18.00
GST 5%                18.50
Coupon ZOM50        -100.00
Grand Total          303.50`;

describe("parseReceipt", () => {
  it("reads the fee lines and the payable total", () => {
    const parsed = parseReceipt(RECEIPT);
    expect(parsed.packaging).toBe(15);
    expect(parsed.delivery).toBe(32);
    expect(parsed.surge).toBe(18);
    expect(parsed.tax).toBe(18.5);
    expect(parsed.discount).toBe(-100);
    expect(parsed.total).toBe(303.5);
  });

  it("reconstructs a missing total from the parts", () => {
    const parsed = parseReceipt("Chicken Biryani 300\nPackaging 20\nDelivery 30\nGST 15");
    expect(parsed.total).toBe(365);
  });

  it("does not treat a GST line as the total", () => {
    const parsed = parseReceipt("GST 18.00");
    expect(parsed.tax).toBe(18);
    expect(parsed.total).toBeUndefined();
  });

  it("keeps unlabelled lines out of the numbers", () => {
    const parsed = parseReceipt("Something 42\nTotal 100");
    expect(parsed.unknown).toEqual(["Something 42"]);
    expect(parsed.total).toBe(100);
  });
});

describe("parseItemLine", () => {
  it("finds the dish line and its price", () => {
    const item = parseItemLine(RECEIPT);
    expect(item.amount).toBe(320);
    expect(item.name).toContain("Chicken Biryani");
  });
});
