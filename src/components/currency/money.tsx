"use client";

import { formatMoney } from "@/lib/currency";
import { useCurrency } from "./currency-provider";

export function Money({ amount, className }: { amount: number; className?: string }) {
  const { currency } = useCurrency();
  return <span className={className}>{formatMoney(amount, currency)}</span>;
}
