"use client";

import { CURRENCIES } from "@/lib/currency";
import { useCurrency } from "./currency-provider";

export function CurrencySwitcher() {
  const { currency, setCurrency } = useCurrency();
  return (
    <div className="flex gap-3">
      {CURRENCIES.map((c) => (
        <button
          key={c}
          onClick={() => setCurrency(c)}
          className={`cursor-pointer border-0 bg-transparent px-0.5 py-1 font-sans text-sm font-extrabold border-b-2 transition-colors ${
            currency === c ? "text-accent border-accent" : "text-inactive border-transparent"
          }`}
        >
          {c}
        </button>
      ))}
    </div>
  );
}
