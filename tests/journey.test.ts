import { test } from "node:test";
import assert from "node:assert/strict";
import { buildDays, chapters, days, dateLabel } from "../lib/journey";
test("Both alternatives have all 26 consecutive dates", () => {
  for (const early of [false, true]) {
    const plan = buildDays(early);
    assert.equal(plan.length, 26);
    for (let i = 0; i < plan.length; i++) {
      assert.equal(
        plan[i].date,
        new Date(Date.UTC(2026, 9, 12 + i)).toISOString().slice(0, 10),
      );
      assert.ok(chapters.some((c) => c.id === plan[i].chapter));
      assert.equal(plan[i].moments.length, 2);
    }
  }
});
test("Exactly two concert anchors stay unchanged in both plans", () => {
  for (const early of [false, true]) {
    assert.deepEqual(
      buildDays(early)
        .filter((d) => d.concert)
        .map((d) => [d.date, d.city[0]]),
      [
        ["2026-10-21", "Vienna"],
        ["2026-11-05", "Berlin"],
      ],
    );
  }
});
test("Early Munich swaps one night, removes the travel day on Oct 31, and preserves baseline data", () => {
  const early = buildDays(true);
  assert.equal(early.find((d) => d.date === "2026-10-30")?.chapter, "munich");
  assert.equal(early.find((d) => d.date === "2026-10-31")?.travel, false);
  assert.equal(early.filter((d) => d.chapter === "prague").length, 2);
  assert.equal(early.filter((d) => d.chapter === "munich").length, 4);
  assert.equal(days.find((d) => d.date === "2026-10-30")?.chapter, "prague");
  assert.equal(
    buildDays(false).filter((d) => d.chapter === "munich").length,
    3,
  );
  assert.match(
    early.find((d) => d.date === "2026-10-29")!.tip[0],
    /Golden Lane/,
  );
});
test("All content has English and Chinese and no replacement characters", () => {
  for (const plan of [days, buildDays(true)])
    for (const d of plan) {
      for (const pair of [d.city, d.title, d.tip, ...d.moments]) {
        assert.equal(pair.length, 2);
        assert.ok(pair.every((s) => s.length > 0 && !s.includes("\ufffd")));
        assert.match(pair[1], /[\u4e00-\u9fff]/);
      }
    }
  assert.match(dateLabel("2026-10-30", "en", true), /Friday/);
  assert.match(dateLabel("2026-11-05", "en", true), /Thursday/);
});
