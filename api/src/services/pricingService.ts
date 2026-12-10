export type PriceItem = { quantity: string; unitPriceCents: number };

export function calculateItems<T extends PriceItem>(items: T[], discountCents: number) {
  const pricedItems = items.map((item) => {
    const [whole, fraction = ""] = item.quantity.split(".");
    const hundredths = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
    const totalCents = Math.round((hundredths * item.unitPriceCents) / 100);
    return { ...item, totalCents };
  });

  const subtotalCents = pricedItems.reduce((sum, item) => sum + item.totalCents, 0);
  if (!Number.isSafeInteger(subtotalCents) || subtotalCents > 2_147_483_647) {
    throw new RangeError("Subtotal fora do limite permitido");
  }
  if (discountCents > subtotalCents) {
    throw new RangeError("Desconto não pode superar o subtotal");
  }
  return { pricedItems, subtotalCents, totalCents: subtotalCents - discountCents };
}
