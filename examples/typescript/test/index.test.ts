import { describe, expect, test } from "bun:test";

import { formatQuantity, parseQuantity, QuantityError, type Quantity } from "../src/index";

function expectQuantityError(action: () => unknown, message: string): void {
  try {
    action();
  } catch (error) {
    expect(error).toBeInstanceOf(QuantityError);
    expect((error as Error).message).toBe(message);
    return;
  }
  throw new Error("Expected QuantityError");
}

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
      expectQuantityError(() => parseQuantity(input), `Invalid quantity: "${input}"`);
    },
  );

  test.each(["0 kg", "-0 ml", "-2 g", "  -2 g  ", `${"9".repeat(309)} g`])(
    "rejects nonpositive or nonfinite amounts: %s",
    (input) => {
      expectQuantityError(
        () => parseQuantity(input),
        `Quantity amount must be positive: "${input}"`,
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
      expectQuantityError(
        () => formatQuantity({ amount, unit: "g" }),
        `Quantity amount must be positive: ${amount}`,
      );
    },
  );
});
