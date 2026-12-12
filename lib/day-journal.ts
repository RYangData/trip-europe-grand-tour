export type OriginalNote = { id: string; text: string; by: string; at: string };
export type DayProposal = {
  id: string;
  text: string;
  at: string;
  sourceNoteIds: string[];
  routeContext: string;
};
export type DayJournal = {
  draft: string;
  draftBy: string;
  notes: OriginalNote[];
  proposedDraft: string;
  versions: DayProposal[];
  agreedVersionId: string | null;
};
export type DayJournals = Record<string, DayJournal>;
export const emptyJournal = (): DayJournal => ({
  draft: "",
  draftBy: "",
  notes: [],
  proposedDraft: "",
  versions: [],
  agreedVersionId: null,
});
const validDay = (d: string) =>
  /^2026-\d{2}-\d{2}$/.test(d) &&
  d >= "2026-10-10" &&
  d <= "2026-11-15" &&
  !Number.isNaN(Date.parse(d + "T12:00:00Z")) &&
  new Date(d + "T12:00:00Z").toISOString().slice(0, 10) === d;
export function validateJournals(value: unknown): DayJournals {
  if (value === undefined) return {};
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value) ||
    Object.keys(value).length > 37
  )
    throw Error("Invalid day notebooks.");
  const text = (s: unknown, max: number) =>
    typeof s === "string" && s.length <= max;
  const stamp = (s: unknown) =>
    text(s, 40) && !Number.isNaN(Date.parse(s as string));
  for (const [date, j] of Object.entries(value as DayJournals)) {
    if (
      !validDay(date) ||
      !j ||
      !text(j.draft, 6000) ||
      !text(j.draftBy, 80) ||
      !text(j.proposedDraft, 12000) ||
      !Array.isArray(j.notes) ||
      j.notes.length > 100 ||
      !Array.isArray(j.versions) ||
      j.versions.length > 50
    )
      throw Error("Invalid day notebook data.");
    const ids = new Set<string>();
    for (const n of j.notes) {
      if (
        !n ||
        !text(n.id, 100) ||
        !n.id ||
        ids.has(n.id) ||
        !text(n.text, 6000) ||
        !n.text.trim() ||
        !text(n.by, 80) ||
        !stamp(n.at)
      )
        throw Error("Invalid original note.");
      ids.add(n.id);
    }
    const versions = new Set<string>();
    for (const v of j.versions) {
      if (
        !v ||
        !text(v.id, 100) ||
        !v.id ||
        versions.has(v.id) ||
        !text(v.text, 12000) ||
        !v.text.trim() ||
        !stamp(v.at) ||
        !text(v.routeContext, 6000) ||
        !Array.isArray(v.sourceNoteIds) ||
        v.sourceNoteIds.length > 100 ||
        new Set(v.sourceNoteIds).size !== v.sourceNoteIds.length ||
        !v.sourceNoteIds.every((id) => ids.has(id))
      )
        throw Error("Invalid day plan version.");
      versions.add(v.id);
    }
    if (j.agreedVersionId !== null && !versions.has(j.agreedVersionId))
      throw Error("Agreed day plan is missing.");
    if (
      j.agreedVersionId &&
      (j.versions.at(-1)?.id !== j.agreedVersionId ||
        j.versions.at(-1)?.text !== j.proposedDraft)
    )
      throw Error("Agreed plan must match the latest saved version.");
  }
  return value as DayJournals;
}
export function updateJournal(
  journals: DayJournals,
  date: string,
  next: DayJournal,
): DayJournals {
  validateJournals({ [date]: next });
  const before = journals[date] ?? emptyJournal();
  for (const key of ["notes", "versions"] as const) {
    if (
      next[key].length < before[key].length ||
      before[key].some(
        (n, i) => JSON.stringify(n) !== JSON.stringify(next[key][i]),
      )
    )
      throw Error(
        "Saved originals and earlier plan versions cannot be overwritten. Add a follow-up or a new version.",
      );
  }
  if (
    before.agreedVersionId &&
    (next.proposedDraft !== before.proposedDraft ||
      next.versions.length !== before.versions.length)
  )
    throw Error("Reopen the agreed plan before changing it.");
  return { ...journals, [date]: next };
}
export function preserveOriginal(j: DayJournal, by = j.draftBy): DayJournal {
  if (!j.draft.trim()) throw Error("Write a note before preserving it.");
  return {
    ...j,
    draft: "",
    draftBy: "",
    notes: [
      ...j.notes,
      {
        id: crypto.randomUUID(),
        text: j.draft,
        by,
        at: new Date().toISOString(),
      },
    ],
  };
}
export function versionProposal(
  j: DayJournal,
  routeContext: string,
): DayJournal {
  if (j.agreedVersionId) throw Error("Reopen this plan first.");
  if (!j.proposedDraft.trim())
    throw Error("Write or paste a proposed plan first.");
  return {
    ...j,
    versions: [
      ...j.versions,
      {
        id: crypto.randomUUID(),
        text: j.proposedDraft,
        at: new Date().toISOString(),
        sourceNoteIds: j.notes.map((n) => n.id),
        routeContext,
      },
    ],
  };
}
export function journalText(journals: DayJournals, onlyDate?: string) {
  return Object.entries(journals)
    .filter(([d]) => !onlyDate || d === onlyDate)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, j]) =>
      [
        `DAY ${date}`,
        ...j.notes.map(
          (n) =>
            `ORIGINAL NOTE ${n.id} | ${n.by || "Family"} | ${n.at}\n${n.text}`,
        ),
        j.draft ? `UNFINISHED NOTE DRAFT (not yet preserved)\n${j.draft}` : "",
        ...j.versions.map(
          (v, i) =>
            `PROPOSED PLAN v${i + 1} | ${j.agreedVersionId === v.id ? "AGREED" : "proposal / history"} | ${v.at}\nBased on original notes: ${v.sourceNoteIds.join(", ") || "none yet"}\n${v.text}`,
        ),
        j.proposedDraft ? `CURRENT PLAN WORKING DRAFT\n${j.proposedDraft}` : "",
      ]
        .filter(Boolean)
        .join("\n\n"),
    )
    .join("\n\n====================\n\n");
}
