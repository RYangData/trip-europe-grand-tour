import test from "node:test";
import assert from "node:assert/strict";
import {
  emptyJournal,
  preserveOriginal,
  versionProposal,
  updateJournal,
  validateJournals,
  journalText,
} from "../lib/day-journal";
import {
  dayContext,
  dayRows,
  discussionBrief,
  undoKeepingJournals,
} from "../lib/day-workspace";
import {
  initialWorkspace,
  parseWorkspace,
  updateStop,
  applyAlternative,
  alternatives,
} from "../lib/planner";
import { blankBooking, saveBooking } from "../lib/bookings";
const date = "2026-10-13";
const original = "  Mum: Uffizi?\nDad: slow morning. Keep dinner open.  ";
const note = () =>
  preserveOriginal({ ...emptyJournal(), draft: original, draftBy: "Family" });
test("preserving an original retains exact whitespace and author; edits append follow-ups", () => {
  const j = note();
  assert.equal(j.notes[0].text, original);
  assert.equal(j.notes[0].by, "Family");
  assert.equal(j.draft, "");
  const next = preserveOriginal({
    ...j,
    draft: "Correction: afternoon museum.",
  });
  const result = updateJournal({ [date]: j }, date, next);
  assert.equal(result[date].notes.length, 2);
  assert.deepEqual(result[date].notes[0], j.notes[0]);
  assert.throws(
    () =>
      updateJournal({ [date]: j }, date, {
        ...j,
        notes: [{ ...j.notes[0], text: "rewritten" }],
      }),
    /overwritten/,
  );
  assert.throws(
    () => updateJournal({ [date]: j }, date, { ...j, notes: [] }),
    /overwritten/,
  );
});
test("versions keep source notes and cannot overwrite originals or older versions", () => {
  const j = note(),
    v1 = versionProposal(
      { ...j, proposedDraft: "Morning coffee. Afternoon Uffizi." },
      "florence",
    );
  const v2 = versionProposal(
    { ...v1, proposedDraft: "Slow morning; museum after lunch." },
    "florence",
  );
  assert.deepEqual(v2.notes, j.notes);
  assert.deepEqual(v2.versions[0], v1.versions[0]);
  assert.deepEqual(v2.versions[1].sourceNoteIds, [j.notes[0].id]);
  assert.throws(
    () =>
      updateJournal({ [date]: v1 }, date, {
        ...v1,
        versions: [{ ...v1.versions[0], text: "tampered" }],
      }),
    /overwritten/,
  );
  assert.equal(
    updateJournal({ [date]: v1 }, date, v2)[date].versions.length,
    2,
  );
});
test("agreed plans must be reopened separately; follow-up notes remain possible", () => {
  const v = versionProposal(
    { ...note(), proposedDraft: "Proposed day" },
    "florence",
  );
  const agreed = { ...v, agreedVersionId: v.versions[0].id };
  const saved = updateJournal({ [date]: v }, date, agreed);
  assert.throws(() => versionProposal(agreed, "florence"), /Reopen/);
  assert.throws(
    () =>
      updateJournal(saved, date, {
        ...agreed,
        agreedVersionId: null,
        proposedDraft: "changed",
      }),
    /Reopen/,
  );
  const follow = preserveOriginal({ ...agreed, draft: "New question" });
  assert.equal(updateJournal(saved, date, follow)[date].notes.length, 2);
  const reopened = updateJournal(saved, date, {
    ...agreed,
    agreedVersionId: null,
  });
  assert.equal(
    updateJournal(reopened, date, {
      ...reopened[date],
      proposedDraft: "changed",
    })[date].proposedDraft,
    "changed",
  );
  assert.throws(
    () =>
      validateJournals({
        [date]: { ...agreed, proposedDraft: "not the agreed version" },
      }),
    /match/,
  );
});
test("drafts and notes survive JSON export, legacy migration and remain date/scenario specific", () => {
  const w = initialWorkspace();
  w.plans[0].journals = updateJournal({ [date]: note() }, "2026-10-14", {
    ...emptyJournal(),
    draft: "Next day question",
  });
  assert.deepEqual(parseWorkspace(JSON.stringify(w)), w);
  const legacy = initialWorkspace();
  delete legacy.plans[0].journals;
  assert.deepEqual(
    parseWorkspace(JSON.stringify(legacy)).plans[0].journals,
    {},
  );
  assert.equal(w.plans[0].journals[date].notes[0].text, original);
  assert.equal(w.plans[0].journals["2026-10-14"].notes.length, 0);
});
test("route changes and alternatives leave notes intact and invalidate saved route context", () => {
  const p = initialWorkspace().plans[0];
  p.journals = {
    [date]: versionProposal(
      { ...note(), proposedDraft: "Florence walk" },
      dayContext(p, date),
    ),
  };
  const moved = updateStop(p, {
    ...p.stops.find((s) => s.id === "florence")!,
    start: "2026-10-14",
  });
  assert.deepEqual(moved.journals, p.journals);
  assert.notEqual(
    dayContext(moved, date),
    p.journals[date].versions[0].routeContext,
  );
  const alt = applyAlternative(
    p,
    alternatives.find((a) => a.id === "arctic")!,
  );
  assert.deepEqual(alt.journals, p.journals);
  assert.notEqual(dayContext(alt, date), dayContext(p, date));
});
test("undo keeps current notebooks including new scenarios with notes", () => {
  const previous = initialWorkspace(),
    current = structuredClone(previous);
  current.plans[0].journals = { [date]: note() };
  current.plans.push({
    ...structuredClone(current.plans[0]),
    id: "copied",
    name: "Alternative",
  });
  const result = undoKeepingJournals(previous, current);
  assert.deepEqual(result.plans[0].journals, current.plans[0].journals);
  assert.equal(result.plans.length, 2);
  assert.equal(result.activeId, previous.activeId);
});
test("day ledger includes hotel checkout, flight arrival, day tickets and fixed concert", () => {
  const p = initialWorkspace().plans[0];
  p.bookings = saveBooking(p.bookings!, {
    ...blankBooking("test-hotel", "hotel"),
    title: "Test hotel",
    startDate: "2026-10-12",
    endDate: "2026-10-14",
    stopId: "florence",
    stopCity: "florence",
  });
  p.bookings = saveBooking(p.bookings, {
    ...blankBooking("test-flight", "flight"),
    title: "Overnight flight",
    startDate: "2026-10-12",
    endDate: date,
  });
  p.bookings = saveBooking(p.bookings, {
    ...blankBooking("test-ticket", "ticket"),
    title: "Museum ticket",
    startDate: date,
  });
  assert(dayRows(p, "2026-10-14").some((b) => b.id === "test-hotel"));
  assert(!dayRows(p, "2026-10-15").some((b) => b.id === "test-hotel"));
  assert(dayRows(p, date).some((b) => b.id === "test-flight"));
  assert(dayRows(p, date).some((b) => b.id === "test-ticket"));
  assert(dayRows(p, "2026-10-21").some((b) => b.id === "anchor-vienna"));
});
test("discussion exports originals once, focus on selected day and include route context", () => {
  const p = initialWorkspace().plans[0];
  p.journals = {
    [date]: note(),
    "2026-10-14": { ...emptyJournal(), draft: "PRIVATE NEXT DAY QUESTION" },
  };
  const brief = discussionBrief(p, date);
  assert.equal(brief.split(original).length - 1, 1);
  assert(!brief.includes("PRIVATE NEXT DAY QUESTION"));
  assert(brief.includes("CURRENT ROUTE"));
  assert(brief.includes("Vienna concert"));
  assert(discussionBrief(p).includes("PRIVATE NEXT DAY QUESTION"));
  assert(journalText(p.journals).includes("UNFINISHED NOTE DRAFT"));
});
test("malformed notebook dates, duplicate notes and missing source references fail import", () => {
  assert.throws(
    () => validateJournals({ "2026-10-32": emptyJournal() }),
    /Invalid/,
  );
  const j = note();
  assert.throws(
    () =>
      validateJournals({ [date]: { ...j, notes: [j.notes[0], j.notes[0]] } }),
    /Invalid/,
  );
  const v = versionProposal({ ...j, proposedDraft: "Plan" }, "context");
  assert.throws(
    () =>
      validateJournals({
        [date]: {
          ...v,
          versions: [{ ...v.versions[0], sourceNoteIds: ["missing"] }],
        },
      }),
    /Invalid/,
  );
  assert.throws(
    () => validateJournals({ [date]: { ...j, draft: "x".repeat(6001) } }),
    /Invalid/,
  );
});
