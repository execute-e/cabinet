import { describe, expect, it } from "vitest";
import { formatDate, formatDateTime, formatKopecks } from "./index";

const norm = (s: string) => s.replace(/[\u00a0\u202f]/g, " ");

describe("formatKopecks", () => {
  it("formats rubles", () => {
    expect(norm(formatKopecks(13178600))).toBe("131 786 ₽");
    expect(norm(formatKopecks(0))).toBe("0 ₽");
    expect(norm(formatKopecks(12345))).toBe("123,45 ₽");
  });
});

describe("date formatting (Europe/Moscow)", () => {
  it("formatDate", () => {
    expect(formatDate("2026-12-24T23:59:00+03:00")).toBe("24 декабря");
    expect(formatDate("2026-12-24T20:59:00Z")).toBe("24 декабря");
    // * 21:30Z is already the next day in Moscow
    expect(formatDate("2026-12-24T21:30:00Z")).toBe("25 декабря");
  });
  it("formatDateTime", () => {
    expect(norm(formatDateTime("2026-12-24T23:59:00+03:00"))).toContain("24 декабря");
    expect(formatDateTime("2026-12-24T23:59:00+03:00")).toContain("23:59");
  });
});
