import { describe, expect, it } from "vitest";
import { ANSWER_MAX_LENGTH, ANSWER_MIN_LENGTH, validateAnswer } from "./clarification-answer";

describe("validateAnswer", () => {
  it("limits", () => {
    expect(ANSWER_MIN_LENGTH).toBe(2);
    expect(ANSWER_MAX_LENGTH).toBe(1000);
  });

  it.each([
    "Подойдёт серый, длина 2 метра",
    "https://supplier.example.com/catalog/troynik-dn160-110-87",
    "Подойдёт такой: https://supplier.example.com/catalog/troynik-dn160-110-87",
    "ТРОЙНИК-DN160/110-87-ПП-СЕРЫЙ-2000ММ-ГОСТ-32414-2013",
    "www.example.com/item",
    "да",
  ])("accepts %s", (v) => expect(validateAnswer(v)).toBeNull());

  it.each([
    ["empty", ""],
    ["spaces", "   "],
    ["too short", "a"],
    ["too long", "а".repeat(1001).replace(/(.{9})/g, "$1 ")],
    ["no letters/digits", "!!! ???"],
    ["repeated char", "а".repeat(60)],
    ["repeated chunk", "фывапролджэ".repeat(4)],
    ["punctuation mashing", "фыв;олдж;фыв;олдж;фыв;олдж;фыв;олдж;фыв;олдж;фыв"],
    ["www mashing", "www.ыаываыаыавыаываыаываываываываываываываываыва"],
  ])("rejects %s", (_, v) => expect(validateAnswer(v)).not.toBeNull());

  it("rejects exactly 1001 chars, accepts 1000 chars of sentences", () => {
    const base = "слово ".repeat(250);
    expect(validateAnswer(base.slice(0, 1000))).toBeNull();
    expect(validateAnswer(("слово ".repeat(250) + "слово").slice(0, 1001))).not.toBeNull();
  });
});
