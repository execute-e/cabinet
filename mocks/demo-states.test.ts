import { describe, expect, it } from "vitest";
import { getOrderTotals } from "@/src/entities/order/lib/totals";
import {
  DEFAULT_DEMO_STATE,
  DEMO_STATE_OPTIONS,
  isDemoState,
  normalizeDemoState,
} from "@/src/shared/const/demo-states";
import { buildDemoOrder } from "./demo-states";

const TOTAL = 13178600;
const ids = DEMO_STATE_OPTIONS.map((o) => o.id);

describe("demo state helpers", () => {
  it("isDemoState / normalizeDemoState", () => {
    expect(isDemoState("shipped")).toBe(true);
    expect(isDemoState("nope")).toBe(false);
    expect(isDemoState(null)).toBe(false);
    expect(isDemoState(undefined)).toBe(false);
    expect(normalizeDemoState("partial")).toBe("partial");
    expect(normalizeDemoState("nope")).toBe(DEFAULT_DEMO_STATE);
    expect(normalizeDemoState(null)).toBe(DEFAULT_DEMO_STATE);
    expect(normalizeDemoState(undefined)).toBe(DEFAULT_DEMO_STATE);
    expect(isDemoState(DEFAULT_DEMO_STATE)).toBe(true);
  });
});

describe("buildDemoOrder", () => {
  it.each(ids)("builds %s", (id) => {
    const o = buildDemoOrder(id)!;
    expect(o).not.toBeNull();
    expect(o.processingStatus).toBe(o.history[o.history.length - 1].status);
  });

  it("unknown/null falls back to default", () => {
    const def = buildDemoOrder(DEFAULT_DEMO_STATE);
    expect(buildDemoOrder("bogus")).toEqual(def);
    expect(buildDemoOrder(null)).toEqual(def);
    expect(buildDemoOrder()).toEqual(def);
  });

  it.each(["received", "sourcing", "clarification", "cancelled"])("%s has no invoice, not_invoiced", (id) => {
    const o = buildDemoOrder(id)!;
    expect(o.invoice).toBeNull();
    expect(o.paymentStatus).toBe("not_invoiced");
  });

  it("cancelled has a reason", () => {
    const o = buildDemoOrder("cancelled")!;
    expect(o.processingStatus).toBe("cancelled");
    expect(o.cancelReason).toBeTruthy();
  });

  it.each([
    ["invoiced", "awaiting", 0, "invoiced"],
    ["overdue", "overdue", 0, "invoiced"],
    ["partial", "partial", TOTAL / 2, "invoiced"],
    ["assembling", "paid", TOTAL, "assembling"],
    ["shipped", "paid", TOTAL, "shipped"],
  ])("%s: payment %s, paid %i", (id, pay, paid, proc) => {
    const o = buildDemoOrder(id)!;
    expect(o.processingStatus).toBe(proc);
    expect(o.paymentStatus).toBe(pay);
    expect(o.invoice!.amountKopecks).toBe(TOTAL);
    expect(getOrderTotals(o).totalKopecks).toBe(TOTAL);
    expect(o.invoice!.paidKopecks).toBe(paid);
  });

  it("overdue invoice is due before the demo 'today' (20 Dec)", () => {
    const o = buildDemoOrder("overdue")!;
    expect(new Date(o.invoice!.dueAt).getTime()).toBeLessThan(new Date("2026-12-20T12:00:00+03:00").getTime());
  });
});
