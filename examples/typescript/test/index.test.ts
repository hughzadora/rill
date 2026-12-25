import { describe, expect, test } from "bun:test";

import { formatQuantity, parseQuantity, QuantityError, type Quantity } from "../src/index";

describe("parseQuantity", () => {
  test("parses an amount and a supported unit", () => {
    expect(parseQuantity("1.5 kg")).toEqual({ amount: 1.5, unit: "kg" });
  });

  test("ignores surrounding whitespace", () => {
    expect(parseQuantity("  250 g  ")).toEqual({ amount: 250, unit: "g" });
  });

  test("rejects an unsupported unit", () => {
    expect(() => parseQuantity("3 oz")).toThrow(QuantityError);
    expect(() => parseQuantity("3 oz")).toThrow("Invalid quantity");
  });

  test("rejects a non-positive amount", () => {
    expect(() => parseQuantity("0 kg")).toThrow("must be positive");
    expect(() => parseQuantity("-2 g")).toThrow("must be positive");
  });

  test("rejects a malformed quantity", () => {
    expect(() => parseQuantity("")).toThrow(QuantityError);
    expect(() => parseQuantity("two kg")).toThrow(QuantityError);
    expect(() => parseQuantity("2kg extra")).toThrow(QuantityError);
  });
});

describe("formatQuantity", () => {
  test("formats with two decimal places and the unit", () => {
    expect(formatQuantity({ amount: 1.5, unit: "kg" })).toBe("1.50 kg");
    expect(formatQuantity({ amount: 250, unit: "g" })).toBe("250.00 g");
  });

  test("formats a parsed quantity", () => {
    const quantity: Quantity = parseQuantity("0.75 l");
    expect(formatQuantity(quantity)).toBe("0.75 l");
  });

  test("rejects an invalid amount", () => {
    expect(() => formatQuantity({ amount: 0, unit: "g" })).toThrow(QuantityError);
    expect(() => formatQuantity({ amount: Number.NaN, unit: "g" })).toThrow("must be positive");
  });
});
