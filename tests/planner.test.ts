import test from "node:test";
import assert from "node:assert/strict";
import {
  START,
  END,
  CONCERT,
  dates,
  initialWorkspace,
  review,
  updateStop,
  applyAlternative,
  alternatives,
  parseWorkspace,
  ryanairSearch,
  addDays,
  endDate,
  occupies,
  validDate,
  makeStop,
} from "../lib/planner";

test("draft covers 36 nights without pretending accommodation is booked", () => {
  const p = initialWorkspace().plans[0],
    r = review(p);
  assert.equal(dates.length, 37);
  assert.equal(r.covered, 36);
  assert.deepEqual(r.gaps, []);
  assert.deepEqual(r.overlaps, []);
  assert(p.stops.every((s) => s.status === "draft"));
  assert(p.stops.some((s) => s.city === "vienna" && occupies(s, CONCERT)));
  assert(p.stops.some((s) => s.city === "london" && occupies(s, "2026-11-14")));
  assert(r.issues.some((i) => i.text[0].includes("Berlin")));
});
test("moving a stay leaves adjacent dates unchanged and reports clashes and gaps", () => {
  const p = initialWorkspace().plans[0],
    s = p.stops.find((s) => s.city === "florence")!;
  const next = updateStop(p, { ...s, start: addDays(s.start, 1) });
  assert.deepEqual(
    next.stops.filter((x) => x.id !== s.id),
    p.stops.filter((x) => x.id !== s.id),
  );
  assert.deepEqual(review(next).gaps, ["2026-10-12"]);
  assert.deepEqual(review(next).overlaps, ["2026-10-14"]);
  assert.equal(endDate(s), "2026-10-14");
  assert(!occupies(s, "2026-10-14"));
});
test("both lock types protect city/date/night edits; unlocking is a separate action", () => {
  for (const status of ["agreed", "booked"] as const) {
    const p = initialWorkspace().plans[0],
      s = { ...p.stops[1], status },
      locked = updateStop(p, s);
    for (const change of [
      { start: "2026-10-13" },
      { nights: 3 },
      { city: "oslo" },
      { status: "draft" as const, start: "2026-10-13" },
    ])
      assert.throws(() => updateStop(locked, { ...s, ...change }), /Unlock/);
    assert.equal(
      updateStop(locked, { ...s, notes: "Confirmed together" }).stops[1].status,
      status,
    );
    const unlocked = updateStop(locked, { ...s, status: "draft" });
    assert.equal(
      updateStop(unlocked, { ...s, status: "draft", start: "2026-10-13" })
        .stops[1].start,
      "2026-10-13",
    );
  }
});
test("alternative replaces only its window, never locked or crossing stays", () => {
  const p = initialWorkspace().plans[0],
    alt = alternatives.find((a) => a.id === "arctic")!;
  const next = applyAlternative(p, alt);
  assert(next.stops.some((s) => s.city === "tromso"));
  assert(next.stops.some((s) => s.city === "lofoten"));
  assert(!next.stops.some((s) => s.city === "lucerne"));
  assert.deepEqual(
    next.stops.find((s) => s.city === "vienna"),
    p.stops.find((s) => s.city === "vienna"),
  );
  assert.equal(review(next).covered, 36);
  assert.equal(review(next).overlaps.length, 0);
  assert.throws(
    () =>
      applyAlternative(updateStop(p, { ...p.stops[1], status: "agreed" }), alt),
    /Unlock/,
  );
  assert.throws(
    () =>
      applyAlternative(
        updateStop(p, { ...p.stops[1], start: "2026-10-11", nights: 3 }),
        alt,
      ),
    /crosses/,
  );
  const repeated = applyAlternative(next, alt);
  assert.equal(
    new Set(repeated.stops.map((s) => s.id)).size,
    repeated.stops.length,
  );
  assert.notEqual(
    repeated.stops.find((s) => s.city === "tromso")!.id,
    next.stops.find((s) => s.city === "tromso")!.id,
  );
});
test("fixed event and return buffers warn when route no longer fits", () => {
  const p = initialWorkspace().plans[0];
  assert(
    review({
      ...p,
      stops: p.stops.filter((s) => s.city !== "vienna"),
    }).issues.some(
      (i) => i.level === "error" && i.text[0].includes("concert night"),
    ),
  );
  assert(
    review({
      ...p,
      stops: p.stops.filter((s) => s.id !== "buffer"),
    }).issues.some(
      (i) => i.level === "error" && i.text[0].includes("Melbourne"),
    ),
  );
  const berlin = {
    ...p,
    decisions: p.decisions.map((d) =>
      d.id === "berlin" ? { ...d, choice: 0, agreed: true } : d,
    ),
  };
  assert(
    review(berlin).issues.some(
      (i) => i.level === "error" && i.text[0].includes("Berlin"),
    ),
  );
});
test("invalid dates, destinations and out-of-trip nights cannot be saved", () => {
  assert(!validDate("2026-02-30"));
  assert(!validDate("2026-13-01"));
  assert(validDate(START));
  const p = initialWorkspace().plans[0];
  for (const s of [
    makeStop("x", "london", END, 1),
    makeStop("x", "fake", START, 2),
    makeStop("x", "london", START, 1.5),
    makeStop("x", "london", "2026-10-09", 1),
    makeStop("x", "london", "2026-02-30", 1),
  ])
    assert.throws(() => updateStop(p, s));
});
test("Ryanair links are date-filled one-way searches for two adults, not a fare API", () => {
  const url = new URL(ryanairSearch("BUD", "STN", "2026-10-28")!);
  assert.equal(url.hostname, "www.ryanair.com");
  assert.equal(url.searchParams.get("dateOut"), "2026-10-28");
  assert.equal(url.searchParams.get("adults"), "2");
  assert.equal(url.searchParams.get("originIata"), "BUD");
  assert.equal(ryanairSearch("BUD", "BUD", START), null);
  assert.equal(ryanairSearch("BUD", "STN", "2026-12-01"), null);
  assert.equal(ryanairSearch("bad!", "STN", START), null);
});
test("export/import roundtrip preserves locks, scenarios, notes and quotes", () => {
  const w = initialWorkspace();
  w.plans[0].stops[0].status = "booked";
  w.plans[0].stops[0].notes = "Family agreed";
  assert.deepEqual(parseWorkspace(JSON.stringify(w)), w);
});
test("malformed imports and duplicate identities are rejected", () => {
  for (const value of [null, {}, [], { version: 99 }, "oops"])
    assert.throws(() => parseWorkspace(JSON.stringify(value)));
  const mutations = [
    (w: ReturnType<typeof initialWorkspace>) =>
      w.plans[0].stops.push(w.plans[0].stops[0]),
    (w: ReturnType<typeof initialWorkspace>) =>
      w.plans[0].decisions.push(w.plans[0].decisions[0]),
    (w: ReturnType<typeof initialWorkspace>) =>
      w.plans[0].quotes.push(w.plans[0].quotes[0]),
    (w: ReturnType<typeof initialWorkspace>) => {
      w.plans[0].quotes[0].price = -5;
    },
    (w: ReturnType<typeof initialWorkspace>) => {
      w.plans[0].decisions[0].agreed = true;
    },
    (w: ReturnType<typeof initialWorkspace>) => {
      w.plans[0].stops[0].start = "2026-02-30";
    },
  ];
  for (const mutate of mutations) {
    const w = initialWorkspace();
    mutate(w);
    assert.throws(() => parseWorkspace(JSON.stringify(w)));
  }
  assert.throws(() => parseWorkspace(" ".repeat(10000001)), /large/);
});
