import type { Order, OrderItem } from "../model/types";

export const isPriced = (
  item: OrderItem,
): item is OrderItem & { unitPriceKopecks: number; lineTotalKopecks: number } =>
  item.status === "matched" &&
  item.unitPriceKopecks !== null &&
  item.lineTotalKopecks !== null;

// * totals are always derived from the lines, never trusted from the payload
export function getOrderTotals(order: Order) {
  const priced = order.items.filter(isPriced);
  const totalKopecks = priced.reduce(
    (sum, item) => sum + item.quantity * item.unitPriceKopecks,
    0,
  );

  return {
    totalKopecks,
    pricedCount: priced.length,
    totalCount: order.items.length,
    unpricedCount: order.items.length - priced.length,
    isFinal: priced.length === order.items.length,
  };
}
