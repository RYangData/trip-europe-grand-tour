import type { Flight } from "./autumn";

// Fixed research snapshot, not a live or guaranteed card-conversion rate.
export const exchangeRates = {
  rateDate: "2026-09-09",
  checkedAt: "2026-09-10T11:11:00Z",
  source: "https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml",
  sourcePage:
    "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html",
  perEuro: { GBP: 0.85898, HUF: 363.95 },
} as const;

export function toGBP(amount: number, currency: Flight["currency"]) {
  if (currency === "GBP") return amount;
  if (currency === "EUR") return amount * exchangeRates.perEuro.GBP;
  return (amount / exchangeRates.perEuro.HUF) * exchangeRates.perEuro.GBP;
}

export function totalGBP(items: Flight[], passengers = 2) {
  // Preserve rate precision until the final total, then round once to pennies.
  return (
    Math.round(
      items.reduce((sum, f) => sum + toGBP(f.price, f.currency), 0) *
        passengers *
        100,
    ) / 100
  );
}
