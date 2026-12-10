import assert from "node:assert/strict";
import test from "node:test";
import { calculateItems } from "./pricingService.js";

test("calcula quantidades fracionárias e desconto em centavos", () => {
  const result = calculateItems([
    { quantity: "2.50", unitPriceCents: 1999 },
    { quantity: "1", unitPriceCents: 100 },
  ], 99);
  assert.equal(result.pricedItems[0]?.totalCents, 4998);
  assert.equal(result.subtotalCents, 5098);
  assert.equal(result.totalCents, 4999);
});

test("rejeita desconto maior que subtotal", () => {
  assert.throws(() => calculateItems([{ quantity: "1", unitPriceCents: 100 }], 101), RangeError);
});
