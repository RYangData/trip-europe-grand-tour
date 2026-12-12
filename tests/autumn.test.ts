import test from "node:test";
import assert from "node:assert/strict";
import {
  endings,
  flightLink,
  routeStops,
  selectedFlights,
  totalsByCurrency,
  type Ending,
} from "../lib/autumn";

test("every alternative keeps 25 nights and Prague before Vienna before Budapest", () => {
  for (const id of Object.keys(endings) as Ending[])
    for (const via of [true, false]) {
      const route = routeStops(id, via);
      assert.equal(
        route.reduce((n, s) => n + s.nights, 0),
        25,
      );
      const names = route.map((s) => s.city[0]);
      assert.ok(names.indexOf("Prague") < names.indexOf("Vienna"));
      assert.ok(names.indexOf("Vienna") < names.indexOf("Budapest"));
      assert.equal(names.includes("London stopover"), via);
      assert.equal(route.at(-1)?.dates, "2-5 Nov");
      assert.ok(
        route.every((s) => s.note.length === 2 && s.note.every(Boolean)),
      );
    }
});
test("Iberian flights connect the requested cities without backtracking", () => {
  for (const id of ["spain", "portugal"] as Ending[]) {
    const via = selectedFlights(id, true);
    const direct = selectedFlights(id, false);
    assert.equal(via[0].from, "BUD");
    assert.equal(via[0].to, "STN");
    assert.equal(via[1].from, "STN");
    assert.equal(via.at(-1)?.to, "STN");
    assert.equal(direct[0].from, "BUD");
    assert.equal(direct[0].to, via[1].to);
    assert.equal(direct[0].date, "2026-10-29");
    for (const f of via) {
      const url = new URL(flightLink(f));
      assert.equal(url.searchParams.get("adults"), "2");
      assert.equal(url.searchParams.get("originIata"), f.from);
      assert.equal(url.searchParams.get("destinationIata"), f.to);
      assert.equal(url.searchParams.get("dateOut"), f.date);
      assert.equal(url.searchParams.get("isReturn"), "false");
    }
  }
});
test("totals preserve currencies and use integer pennies", () => {
  assert.deepEqual(totalsByCurrency(selectedFlights("portugal", true)), [
    { currency: "HUF", amount: 75326 },
    { currency: "GBP", amount: 63.98 },
    { currency: "EUR", amount: 71.98 },
  ]);
  assert.deepEqual(totalsByCurrency(selectedFlights("spain", false)), [
    { currency: "HUF", amount: 37590 },
    { currency: "EUR", amount: 52.22 },
  ]);
  assert.deepEqual(selectedFlights("norway", true), []);
});
