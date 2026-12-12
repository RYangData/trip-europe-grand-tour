import { occupies, endDate, type Plan, type Workspace } from "./planner";
import { summaryRows, summaryText } from "./trip-summary";
import { journalText } from "./day-journal";
import type { Lang } from "./journey";
export function dayContext(plan: Plan, date: string) {
  return plan.stops
    .filter((s) => occupies(s, date) || endDate(s) === date)
    .map((s) => `${s.city}:${s.start}:${endDate(s)}`)
    .sort()
    .join("|");
}
export function dayRows(plan: Plan, date: string, lang: Lang = "en") {
  return summaryRows(plan, lang).filter(
    (b) =>
      b.startDate === date ||
      b.endDate === date ||
      (!!b.startDate && !!b.endDate && b.startDate < date && b.endDate > date),
  );
}
export function discussionBrief(plan: Plan, date?: string) {
  return [
    "FAMILY DISCUSSION / PLANNING BRIEF",
    `Scenario: ${plan.name}`,
    date ? `Focus day: ${date}` : "All day notebooks",
    "Please propose a realistic day-by-day plan from these notes. Preserve every ORIGINAL NOTE verbatim and separately from your proposal. Do not mark anything booked or cancel anything. Flag missing details, route mismatches and travel-time assumptions. Respect agreed/booked items; suggest changes for discussion rather than silently moving them.",
    "Fixed: arrival 10 October 2026 (city/time unknown); Vienna concert 21 October; London to Melbourne evening 15 November. Earlier Berlin concert 5 November was reported booked but remains a family decision.",
    journalText(plan.journals ?? {}, date) || "No day notes recorded yet.",
    "CURRENT ROUTE / BOOKINGS / DECISIONS (context, not verified availability)",
    summaryText({ ...plan, journals: {} }),
  ].join("\n\n");
}
export function undoKeepingJournals(
  previous: Workspace,
  current: Workspace,
): Workspace {
  const plans: Plan[] = previous.plans.map((p) => ({
    ...p,
    journals: current.plans.find((c) => c.id === p.id)?.journals ?? p.journals,
  }));
  for (const p of current.plans)
    if (
      !plans.some((x) => x.id === p.id) &&
      Object.keys(p.journals ?? {}).length
    )
      plans.push(p);
  return { ...previous, plans };
}
