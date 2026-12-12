import test from "node:test";
import assert from "node:assert/strict";
import { exchangeRates, toGBP, totalGBP } from "../lib/exchange-rates";
import { selectedFlights } from "../lib/autumn";

test("ECB EUR base and HUF cross rate convert in the correct direction", () => {
  assert.equal(toGBP(1, "EUR"), 0.85898);
  assert.equal(toGBP(363.95, "HUF"), 0.85898);
  assert.equal(toGBP(31.99, "GBP"), 31.99);
  assert.ok(Math.abs(toGBP(37663, "HUF") - 88.89068207171314) < 1e-10);
  assert.equal(exchangeRates.rateDate, "2026-09-09");
  assert.ok(exchangeRates.checkedAt.startsWith("2026-09-10"));
});

test("two-person GBP totals round once without changing original quotes", () => {
  const items = selectedFlights("portugal", true);
  const before = JSON.stringify(items);
  assert.equal(totalGBP(items), 303.59);
  assert.equal(totalGBP(selectedFlights("portugal", false)), 163.61);
  assert.equal(totalGBP(selectedFlights("spain", true)), 265.66);
  assert.equal(totalGBP(selectedFlights("spain", false)), 133.57);
  assert.equal(totalGBP([]), 0);
  assert.equal(JSON.stringify(items), before);
});
