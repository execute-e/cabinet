import { describe, expect, it } from "vitest";
import { pluralize } from "./pluralize";

describe("pluralize", () => {
  it.each([
    [0, "many"], [1, "one"], [2, "few"], [4, "few"], [5, "many"], [11, "many"], [12, "many"],
    [14, "many"], [21, "one"], [22, "few"], [25, "many"], [101, "one"], [111, "many"], [112, "many"],
  ])("%i -> %s", (n, expected) => expect(pluralize(n, "one", "few", "many")).toBe(expected));
});
