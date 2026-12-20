import { describe, expect, it } from "vitest";
import { buildDemoOrder } from "@/mocks/demo-states";
import type { Order, OrderItem } from "../model/types";
import { getOrderTotals, isPriced } from "./totals";

const item = (over: Partial<OrderItem> = {}): OrderItem => ({
  id: 1,
  clientName: "x",
  supplierName: null,
  supplierSku: null,
  quantity: 2,
  unit: "шт",
  unitPriceKopecks: 1000,
  lineTotalKopecks: 2000,
  shippingEta: null,
  status: "matched",
  ...over,
});
const orderOf = (items: OrderItem[]) => ({ items }) as Order;

describe("isPriced", () => {
  it("true only for matched with both prices", () => {
    expect(isPriced(item())).toBe(true);
    expect(isPriced(item({ status: "pending" }))).toBe(false);
    expect(isPriced(item({ status: "clarification" }))).toBe(false);
    expect(isPriced(item({ unitPriceKopecks: null }))).toBe(false);
    expect(isPriced(item({ lineTotalKopecks: null }))).toBe(false);
  });
});

describe("getOrderTotals", () => {
  it("demo invoiced order: 131 786 ₽, 9 of 10 priced", () => {
    const t = getOrderTotals(buildDemoOrder("invoiced")!);
    expect(t.totalKopecks).toBe(13178600);
    expect(t.pricedCount).toBe(9);
    expect(t.totalCount).toBe(10);
    expect(t.unpricedCount).toBe(1);
    expect(t.isFinal).toBe(false);
  });

  it("excludes unpriced items and sums quantity * unit price", () => {
    const t = getOrderTotals(
      orderOf([
        item({ quantity: 3, unitPriceKopecks: 500 }),
        item({ id: 2, status: "pending", unitPriceKopecks: null, lineTotalKopecks: null }),
        item({ id: 3, lineTotalKopecks: null }),
        item({ id: 4, unitPriceKopecks: null }),
      ]),
    );
    expect(t).toEqual({ totalKopecks: 1500, pricedCount: 1, totalCount: 4, unpricedCount: 3, isFinal: false });
  });

  it("isFinal when every item is priced; empty order is final with 0", () => {
    expect(getOrderTotals(orderOf([item(), item({ id: 2 })])).isFinal).toBe(true);
    expect(getOrderTotals(orderOf([]))).toEqual({
      totalKopecks: 0,
      pricedCount: 0,
      totalCount: 0,
      unpricedCount: 0,
      isFinal: true,
    });
  });
});
