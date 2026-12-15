export type CalcItem = {
  quantity: number;
  unitPrice: number;
  discountPercent: number;
  taxPercent: number;
};

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export function calcTotals(items: CalcItem[]) {
  let subtotal = 0;
  let discountTotal = 0;
  let taxTotal = 0;

  for (const item of items) {
    const gross = r2(item.quantity * item.unitPrice);
    const discount = r2((gross * item.discountPercent) / 100);
    const tax = r2(((gross - discount) * item.taxPercent) / 100);
    subtotal += gross;
    discountTotal += discount;
    taxTotal += tax;
  }

  subtotal = r2(subtotal);
  discountTotal = r2(discountTotal);
  taxTotal = r2(taxTotal);
  return { subtotal, discountTotal, taxTotal, total: r2(subtotal - discountTotal + taxTotal) };
}