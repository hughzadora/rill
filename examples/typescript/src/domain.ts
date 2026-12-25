const units = ["g", "kg", "l", "ml"] as const;

export type Unit = (typeof units)[number];

export interface Quantity {
  readonly amount: number;
  readonly unit: Unit;
}

export class QuantityError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "QuantityError";
  }
}

function isUnit(value: string | undefined): value is Unit {
  return value !== undefined && units.some((unit) => unit === value);
}

function assertPositiveAmount(amount: number, context: string): void {
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new QuantityError(`Quantity amount must be positive: ${context}`);
  }
}

export function parseQuantity(input: string): Quantity {
  const match = /^(?<amount>-?\d+(?:\.\d+)?)\s*(?<unit>[a-z]+)$/u.exec(input.trim());
  const rawAmount = match?.groups?.amount;
  const rawUnit = match?.groups?.unit;

  if (rawAmount === undefined || !isUnit(rawUnit)) {
    throw new QuantityError(`Invalid quantity: "${input}"`);
  }

  const amount = Number(rawAmount);
  assertPositiveAmount(amount, `"${input}"`);

  return { amount, unit: rawUnit };
}

export function formatQuantity({ amount, unit }: Quantity): string {
  assertPositiveAmount(amount, `${amount}`);

  return `${amount.toFixed(2)} ${unit}`;
}
