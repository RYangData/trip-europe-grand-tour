import test from "node:test";
import assert from "node:assert/strict";
import {
  calendarDay,
  monthCells,
  travelLegs,
  cityForPlace,
  bookingOnDay,
} from "../lib/calendar";
import {
  initialWorkspace,
  updateStop,
  applyAlternative,
  alternatives,
} from "../lib/planner";
import { blankBooking } from "../lib/bookings";

test("two real Monday-first month grids contain exactly the 37 trip dates", () => {
  const oct = monthCells(10),
    nov = monthCells(11);
  assert.equal(
    oct.findIndex((c) => c.date === "2026-10-01"),
    3,
  );
  assert.equal(
    nov.findIndex((c) => c.date === "2026-11-01"),
    6,
  );
  const active = [...oct, ...nov].filter((c) => c.inMonth && c.inTrip);
  assert.equal(active.length, 37);
  assert.equal(new Set(active.map((c) => c.date)).size, 37);
  assert.equal(active[0].date, "2026-10-10");
  assert.equal(active.at(-1)!.date, "2026-11-15");
});
test("highlighted days map overnight cities, travel endpoints and concert locations", () => {
  const p = initialWorkspace().plans[0];
  assert.deepEqual(calendarDay(p, "2026-10-21").cityIds, ["vienna"]);
  assert.deepEqual(
    new Set(calendarDay(p, "2026-10-14").cityIds),
    new Set(["milan", "florence"]),
  );
  assert.deepEqual(
    new Set(calendarDay(p, "2026-11-05").cityIds),
    new Set(["porto", "berlin"]),
  );
  assert(calendarDay(p, "2026-11-15").cityIds.includes("london"));
  const gap = { ...p, stops: p.stops.filter((s) => s.id !== "florence") };
  assert.deepEqual(calendarDay(gap, "2026-10-13").cityIds, []);
});
test("every intercity leg plus the arrival and departure has an individual search record", () => {
  const legs = travelLegs(initialWorkspace().plans[0]);
  assert.equal(legs.length, 16);
  assert.equal(new Set(legs.map((l) => l.id)).size, legs.length);
  const bud = legs.find((l) => l.id === "leg-london-hub")!,
    lis = legs.find((l) => l.id === "leg-lisbon")!;
  assert.equal(bud.search.from, "BUD");
  assert.equal(bud.search.to, "STN");
  assert.equal(bud.search.date, "2026-10-28");
  assert.equal(lis.search.from, "STN");
  assert.equal(lis.search.to, "LIS");
  assert.equal(lis.search.date, "2026-10-29");
  for (const l of legs.filter((l) => l.url)) {
    const url = new URL(l.url!);
    assert.equal(url.searchParams.get("dateOut"), l.search.date);
    assert.equal(url.searchParams.get("originIata"), l.search.from);
    assert.equal(url.searchParams.get("destinationIata"), l.search.to);
    assert.equal(url.searchParams.get("adults"), "2");
  }
});
test("unknown, shared-airport and long-haul legs do not invent Ryanair flights", () => {
  const legs = travelLegs(initialWorkspace().plans[0]);
  for (const [id, reason] of [
    ["anchor-arrival", "unknown"],
    ["anchor-departure", "longhaul"],
    ["leg-lucerne", "same"],
    ["leg-utrecht", "same"],
  ]) {
    const l = legs.find((l) => l.id === id)!;
    assert.equal(l.reason, reason);
    assert.equal(l.url, null);
  }
});
test("moving stays and applying alternatives updates calendar highlights and leg searches", () => {
  let p = initialWorkspace().plans[0];
  const lis = p.stops.find((s) => s.id === "lisbon")!;
  p = updateStop(p, { ...lis, start: "2026-10-30" });
  assert.equal(
    travelLegs(p).find((l) => l.id === "leg-lisbon")!.search.date,
    "2026-10-30",
  );
  const arctic = applyAlternative(
    p,
    alternatives.find((a) => a.id === "arctic")!,
  );
  assert(calendarDay(arctic, "2026-10-13").cityIds.includes("tromso"));
  assert(travelLegs(arctic).some((l) => l.search.to === "TOS"));
  assert(!travelLegs(arctic).some((l) => l.search.to === "PSA"));
});
test("explicit reservation airport codes and dates override a linked proposed leg", () => {
  const p = initialWorkspace().plans[0];
  p.bookings!.push({
    ...blankBooking("real-flight", "flight"),
    title: "Flight recorded",
    from: "BUD",
    to: "LTN",
    startDate: "2026-10-27",
    stopId: "london-hub",
  });
  const legs = travelLegs(p);
  assert(!legs.some((l) => l.id === "leg-london-hub"));
  const l = legs.find((l) => l.id === "real-flight")!;
  assert.equal(l.search.to, "LTN");
  assert.equal(l.search.date, "2026-10-27");
});
test("hotel checkout is exclusive, flight arrival inclusive and undated dinners remain unplaced", () => {
  const b = {
    ...blankBooking("hotel", "hotel"),
    title: "Hotel",
    startDate: "2026-10-20",
    endDate: "2026-10-24",
  };
  assert(bookingOnDay(b, "2026-10-23"));
  assert(!bookingOnDay(b, "2026-10-24"));
  assert(bookingOnDay({ ...b, kind: "flight" }, "2026-10-24"));
  assert(
    !bookingOnDay(
      { ...blankBooking("dinner", "dinner"), title: "Dinner" },
      "2026-10-24",
    ),
  );
  assert.equal(cityForPlace("VIE"), "vienna");
  assert.equal(cityForPlace("Vienna main station"), "vienna");
  assert.equal(cityForPlace("ZRH"), undefined);
});
