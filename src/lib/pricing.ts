export const FREE_SHIPPING_THRESHOLD = 100;
export const FLAT_SHIPPING_FEE = 9.99;

export function calculateShippingFee(subtotal: number): number {
  if (subtotal <= 0) return 0;
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
}

export function calculateOrderTotals(
  items: { price: number; quantity: number }[]
): { subtotal: number; shippingFee: number; total: number } {
  const subtotal = Number(
    items.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)
  );
  const shippingFee = calculateShippingFee(subtotal);
  const total = Number((subtotal + shippingFee).toFixed(2));
  return { subtotal, shippingFee, total };
}

export function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`;
}
