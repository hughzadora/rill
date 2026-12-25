import { describe, expect, test } from "bun:test";

import { formatQuantity, parseQuantity, QuantityError, type Quantity } from "../src/index";

describe("parseQuantity", () => {
  test("parses an amount and a supported unit", () => {
    expect(parseQuantity("1.5 kg")).toEqual({ amount: 1.5, unit: "kg" });
  });

  test("ignores surrounding whitespace", () => {
    expect(parseQuantity("  250 g  ")).toEqual({ amount: 250, unit: "g" });
  });

  test.each(["3 oz", "  3 oz  ", "", "two kg", "2kg extra", "NaN g"])(
    "rejects malformed or unsupported input: %s",
    (input) => {
      expect(() => parseQuantity(input)).toThrow(QuantityError);
      expect(() => parseQuantity(input)).toThrow(new QuantityError(`Invalid quantity: "${input}"`));
    },
  );

  test.each(["0 kg", "-0 ml", "-2 g", "  -2 g  ", `${"9".repeat(309)} g`])(
    "rejects nonpositive or nonfinite amounts: %s",
    (input) => {
      expect(() => parseQuantity(input)).toThrow(QuantityError);
      expect(() => parseQuantity(input)).toThrow(
        new QuantityError(`Quantity amount must be positive: "${input}"`),
      );
    },
  );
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

  test.each([0, -0, -1, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY])(
    "rejects an invalid amount: %s",
    (amount) => {
      expect(() => formatQuantity({ amount, unit: "g" })).toThrow(QuantityError);
      expect(() => formatQuantity({ amount, unit: "g" })).toThrow(
        new QuantityError(`Quantity amount must be positive: ${amount}`),
      );
    },
  );
});
