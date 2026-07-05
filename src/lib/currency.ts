export type Currency = "₴" | "€" | "$";

export const CURRENCIES: Currency[] = ["₴", "€", "$"];

const RATES: Record<Currency, number> = {
  "₴": 1,
  "€": 1 / 48.2,
  "$": 1 / 41.3,
};

/** All money is stored in the DB as whole hryvnia (₴). */
export function convert(amountUah: number, currency: Currency): number {
  return Math.round(amountUah * RATES[currency]);
}

export function formatMoney(amountUah: number, currency: Currency): string {
  const converted = convert(amountUah, currency);
  return `${converted.toLocaleString("ru-RU")} ${currency}`;
}
