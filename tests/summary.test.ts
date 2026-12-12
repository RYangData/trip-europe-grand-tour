import test from "node:test";
import assert from "node:assert/strict";
import {
  blankBooking,
  seedBookings,
  validateBooking,
  saveBooking,
  normalizeBookings,
  type Booking,
} from "../lib/bookings";
import {
  initialWorkspace,
  parseWorkspace,
  updateStop,
  applyAlternative,
  alternatives,
} from "../lib/planner";
import { summaryRows, summaryText } from "../lib/trip-summary";

test("summary separates proposed stays/connections from actual reservations", () => {
  const p = initialWorkspace().plans[0],
    rows = summaryRows(p);
  assert.equal(rows.filter((b) => b.kind === "hotel").length, p.stops.length);
  assert(
    rows
      .filter((b) => b.kind === "hotel" || b.kind === "transfer")
      .every((b) => b.status === "undecided" && b.generated),
  );
  assert.equal(rows.filter((b) => b.status === "booked").length, 2);
  assert.equal(
    rows.find((b) => b.id === "anchor-vienna")!.startDate,
    "2026-10-21",
  );
  assert(
    rows
      .find((b) => b.id === "earlier-berlin-concert")!
      .warning.includes("not in Berlin"),
  );
  assert.equal(rows.filter((b) => b.kind === "dinner").length, 0);
  assert(!rows.some((b) => b.provider.includes("FR"))); // Fare snapshots are never turned into bookings.
});
test("legacy plans migrate without losing stops, choices, locks or quotes", () => {
  const w = initialWorkspace();
  delete w.plans[0].bookings;
  w.plans[0].stops[1].status = "agreed";
  const migrated = parseWorkspace(JSON.stringify(w));
  assert.equal(migrated.plans[0].bookings!.length, 4);
  assert.deepEqual(migrated.plans[0].stops, w.plans[0].stops);
  assert.deepEqual(migrated.plans[0].quotes, w.plans[0].quotes);
  assert.deepEqual(parseWorkspace(JSON.stringify(migrated)), migrated);
});
test("linked hotel replaces only its suggested accommodation and stays put after route changes", () => {
  let p = initialWorkspace().plans[0];
  const s = p.stops.find((s) => s.id === "florence")!;
  const b: Booking = {
    ...blankBooking("test-hotel", "hotel"),
    title: "Example hotel",
    status: "booked",
    startDate: s.start,
    endDate: "2026-10-14",
    stopId: s.id,
  };
  p = { ...p, bookings: saveBooking(p.bookings!, b) };
  assert(!summaryRows(p).some((r) => r.id === "suggest-hotel-florence"));
  const moved = updateStop(p, { ...s, start: "2026-10-13" });
  assert.equal(
    moved.bookings!.find((x) => x.id === b.id)!.startDate,
    "2026-10-12",
  );
  assert(
    summaryRows(moved)
      .find((x) => x.id === b.id)!
      .warning.includes("no longer match"),
  );
  const replaced = applyAlternative(
    p,
    alternatives.find((a) => a.id === "arctic")!,
  );
  assert(
    summaryRows(replaced)
      .find((x) => x.id === b.id)!
      .warning.includes("removed or replaced"),
  );
});
test("booked and agreed details require a separate unlock; notes remain editable", () => {
  for (const status of ["booked", "agreed"] as const) {
    const b: Booking = {
      ...blankBooking("dinner", "dinner"),
      title: "Dinner idea",
      startDate: "2026-10-22",
      status,
    };
    assert.throws(
      () => saveBooking([b], { ...b, startDate: "2026-10-23" }),
      /Unlock/,
    );
    assert.throws(
      () =>
        saveBooking([b], { ...b, status: "draft", startDate: "2026-10-23" }),
      /Unlock/,
    );
    assert.equal(
      saveBooking([b], { ...b, notes: "Confirmed by phone" })[0].notes,
      "Confirmed by phone",
    );
    const unlocked = saveBooking([b], { ...b, status: "draft" });
    assert.equal(
      saveBooking(unlocked, {
        ...b,
        status: "draft",
        startDate: "2026-10-23",
      })[0].startDate,
      "2026-10-23",
    );
  }
});
test("fixed anchors cannot move or disappear from imported ledgers", () => {
  const fixed = seedBookings().filter((b) => b.id.startsWith("anchor-"));
  for (const b of fixed) {
    assert.throws(() => validateBooking({ ...b, startDate: "2026-10-19" }));
    assert.throws(() => validateBooking({ ...b, status: "draft" }));
  }
  assert.equal(normalizeBookings([]).length, 3);
  assert.equal(
    normalizeBookings([]).some((b) => b.id === "earlier-berlin-concert"),
    false,
  );
});
test("arrival dates can extend beyond departure; empty times remain unknown", () => {
  const b = {
    ...blankBooking("flight", "flight"),
    title: "Return flight",
    startDate: "2026-11-15",
    endDate: "2026-11-17",
    startTime: "22:00",
    endTime: "06:00",
  };
  assert.equal(validateBooking(b), b);
  assert.throws(() => validateBooking({ ...b, endDate: "2026-11-14" }));
  assert.throws(() => validateBooking({ ...b, startTime: "25:01" }));
  assert.throws(() => validateBooking({ ...b, startDate: "2026-10-32" }));
  assert.throws(() =>
    validateBooking({ ...b, startDate: "", startTime: "12:00" }),
  );
  assert.equal(
    validateBooking({
      ...blankBooking("dinner", "dinner"),
      title: "Dinner to choose",
    }).startDate,
    "",
  );
});
test("summary includes every recorded category and exports confirmation states and times", () => {
  const p = initialWorkspace().plans[0];
  p.bookings!.push(
    {
      ...blankBooking("train", "train"),
      title: "Train test",
      startDate: "2026-10-24",
      startTime: "09:20",
      endDate: "2026-10-24",
      endTime: "12:00",
      status: "draft",
    },
    {
      ...blankBooking("meal", "dinner"),
      title: "Family dinner",
      status: "agreed",
    },
  );
  const text = summaryText(p);
  assert(text.includes("Train test"));
  assert(text.includes("09:20"));
  assert(text.includes("Family dinner | agreed"));
  assert(text.includes("TBC"));
  assert(text.includes("FAMILY DECISIONS"));
  assert.throws(
    () => normalizeBookings([p.bookings![0], p.bookings![0]]),
    /Duplicate/,
  );
  assert.throws(() =>
    normalizeBookings([{ ...p.bookings![0], status: "fake" }]),
  );
});
test("existing route locks carry through without inventing hotel details", () => {
  const p = initialWorkspace().plans[0];
  p.stops[1].status = "booked";
  p.stops[2].status = "agreed";
  const rows = summaryRows(p);
  const hotel = rows.find((b) => b.id === "suggest-hotel-florence")!;
  assert.equal(hotel.status, "booked");
  assert.equal(hotel.provider, "");
  assert(hotel.notes.includes("details still need recording"));
  assert.equal(
    rows.find((b) => b.id === "suggest-hotel-milan")!.status,
    "agreed",
  );
  assert(
    summaryText(p).includes("booked (from route; reservation details missing)"),
  );
});
test("same-date destination change flags the old reservation", () => {
  let p = initialWorkspace().plans[0];
  const s = p.stops.find((s) => s.id === "florence")!;
  const b = {
    ...blankBooking("hotel", "hotel"),
    title: "Florence hotel",
    startDate: s.start,
    endDate: "2026-10-14",
    stopId: s.id,
    stopCity: s.city,
    status: "booked" as const,
  };
  p = { ...p, bookings: [...p.bookings!, b] };
  p = updateStop(p, { ...s, city: "oslo" });
  assert(
    summaryRows(p)
      .find((x) => x.id === "hotel")!
      .warning.includes("destination changed"),
  );
});
