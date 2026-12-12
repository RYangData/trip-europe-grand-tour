import { blankBooking, seedBookings, type Booking } from "./bookings";
import { cities, endDate, sorted, occupies, type Plan } from "./planner";
import { pick, type Lang } from "./journey";
import { journalText } from "./day-journal";
export type SummaryRow = Booking & { generated: boolean; warning: string };
export function summaryRows(plan: Plan, lang: Lang = "en"): SummaryRow[] {
  const t = (en: string, zh: string) => (lang === "en" ? en : zh);
  const bookings = plan.bookings ?? seedBookings(),
    stops = sorted(plan.stops);
  const rows: SummaryRow[] = bookings.map((b) => {
    const stop = stops.find((s) => s.id === b.stopId);
    let warning = "";
    if (b.stopId && !stop)
      warning = t(
        "Linked stay removed or replaced. This reservation was kept; review it.",
        "关联停留已移除或替换，预订记录仍保留，请核对。",
      );
    else if (stop && b.stopCity && b.stopCity !== stop.city)
      warning = t(
        "Linked destination changed. This reservation was kept; review the city and transport.",
        "关联目的地已改变，预订记录未更改，请核对城市与交通。",
      );
    else if (
      stop &&
      b.startDate &&
      (b.kind === "hotel"
        ? b.startDate !== stop.start || b.endDate !== endDate(stop)
        : !occupies(
            stop,
            b.kind === "flight" || b.kind === "train" || b.kind === "transfer"
              ? b.endDate || b.startDate
              : b.startDate,
          ))
    )
      warning = t(
        "Dates no longer match the linked stay. Reservation details have not moved.",
        "日期与关联停留不符，预订详情未自动移动。",
      );
    if (
      b.id === "earlier-berlin-concert" &&
      !stops.some((s) => s.city === "berlin" && occupies(s, "2026-11-05"))
    )
      warning = t(
        "Earlier booked concert; route is not in Berlin that night. Resolve as a family.",
        "此前已订音乐会，但当晚路线不在柏林，需全家确认。",
      );
    return { ...b, generated: false, warning };
  });
  stops.forEach((s, i) => {
    if (!bookings.some((b) => b.kind === "hotel" && b.stopId === s.id))
      rows.push({
        ...blankBooking(`suggest-hotel-${s.id}`, "hotel"),
        title: t(
          `${pick(cities[s.city].name, lang)} accommodation`,
          `${pick(cities[s.city].name, lang)}住宿`,
        ),
        startDate: s.start,
        endDate: endDate(s),
        from: pick(cities[s.city].name, lang),
        stopId: s.id,
        stopCity: s.city,
        status: s.status === "draft" ? "undecided" : s.status,
        notes:
          s.status === "draft"
            ? t(
                "Route dates only. Hotel or family accommodation not recorded; not a reservation.",
                "仅为路线日期，酒店或亲友住宿尚未记录，并非预订。",
              )
            : t(
                `Stay marked ${s.status} in the route. Accommodation name and reservation details still need recording.`,
                `此停留在路线中已标记${s.status === "booked" ? "预订" : "商定"}，住宿名称与具体预订详情仍待记录。`,
              ),
        generated: true,
        warning: "",
      });
    const previous = stops[i - 1];
    if (
      previous &&
      previous.city !== s.city &&
      !bookings.some(
        (b) =>
          ["flight", "train", "transfer"].includes(b.kind) && b.stopId === s.id,
      )
    )
      rows.push({
        ...blankBooking(`suggest-transfer-${s.id}`, "transfer"),
        title: t("Connection to arrange", "交通待安排"),
        startDate: endDate(previous),
        endDate: s.start,
        from: pick(cities[previous.city].name, lang),
        to: pick(cities[s.city].name, lang),
        stopId: s.id,
        stopCity: s.city,
        notes: t(
          "Route boundary dates only. Choose flight, train or another transfer; schedule and duration unverified.",
          "仅为路线交接日期。需选择航班、火车或其他交通，时刻与时长未核实。",
        ),
        generated: true,
        warning:
          endDate(previous) > s.start
            ? t(
                "Overlapping stays: fix dates before arranging transport.",
                "停留重叠，请先调整日期。",
              )
            : "",
      });
  });
  return rows.sort(
    (a, b) =>
      (a.startDate || "9999").localeCompare(b.startDate || "9999") ||
      (a.startTime || "99").localeCompare(b.startTime || "99") ||
      a.id.localeCompare(b.id),
  );
}
export function summaryText(plan: Plan, lang: Lang = "en") {
  return [
    plan.name,
    "TRAVEL SUMMARY / 行程总览",
    "All times local to the named airport/city; unknown means not recorded. Saved fares are not reservations.",
    ...summaryRows(plan, lang).map(
      (b) =>
        `${b.kind.toUpperCase()} | ${b.title} | ${b.status}${b.generated ? " (from route; reservation details missing)" : ""}\nStart/departure: ${b.startDate || "TBC"} ${b.startTime || "time TBC"} | Arrival/end: ${b.endDate || "TBC"} ${b.endTime || "time TBC"}\n${b.from}${b.to ? " -> " + b.to : ""} | ${b.provider || "Provider TBC"}\n${b.notes}${b.warning ? "\nREVIEW: " + b.warning : ""}`,
    ),
    "FAMILY DECISIONS",
    ...plan.decisions.map(
      (d) =>
        `${pick(d.title, lang)}: ${d.choice === null ? "Undecided" : pick(d.options[d.choice], lang)} (${d.agreed ? "agreed" : "still discussing"})\n${d.notes}`,
    ),
    journalText(plan.journals ?? {})
      ? "DAY NOTEBOOKS\n" + journalText(plan.journals ?? {})
      : "",
  ].join("\n\n");
}
