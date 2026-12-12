import {
  cities,
  sorted,
  occupies,
  endDate,
  START,
  END,
  addDays,
  ryanairSearch,
  type Plan,
} from "./planner";
import { seedBookings, type Booking } from "./bookings";
import { pick, type Lang } from "./journey";
export type DealRequest = { from: string; to: string; date: string };
export type TravelLeg = {
  id: string;
  stopId: string;
  fromCity?: string;
  toCity?: string;
  fromLabel: string;
  toLabel: string;
  search: DealRequest;
  url: string | null;
  reason: "unknown" | "same" | "longhaul" | null;
  recorded: boolean;
};
export const SALE_URL = "https://www.ryanair.com/gb/en/lp/promotion/flash-sale";
const suggested: Record<string, string> = { florence: "PSA", milan: "BGY" };
export function cityForPlace(value: string) {
  const text = value.trim().toLowerCase();
  if (!text) return undefined;
  const named = Object.entries(cities).find(([, c]) =>
    c.name.some(
      (n) => text === n.toLowerCase() || text.startsWith(n.toLowerCase() + " "),
    ),
  );
  if (named) return named[0];
  const matches = Object.entries(cities).filter(([, c]) =>
    c.airports.some((a) => a.toLowerCase() === text),
  );
  return matches.length === 1 ? matches[0][0] : undefined;
}
function airport(value: string, city?: string) {
  return /^[A-Z]{3}$/i.test(value.trim())
    ? value.trim().toUpperCase()
    : city
      ? suggested[city] || cities[city].airports[0]
      : "";
}
export function travelLegs(plan: Plan, lang: Lang = "en"): TravelLeg[] {
  const stops = sorted(plan.stops),
    bookings = plan.bookings ?? seedBookings();
  const make = (
    id: string,
    stopId: string,
    fromCity: string | undefined,
    toCity: string | undefined,
    from: string,
    to: string,
    date: string,
    recorded: boolean,
  ): TravelLeg => {
    const search = {
      from: airport(from, fromCity),
      to: airport(to, toCity),
      date,
    };
    const longhaul =
      /melbourne|墨尔本|^MEL$/i.test(from + " " + to) ||
      ["MEL", "AVV"].includes(search.from) ||
      ["MEL", "AVV"].includes(search.to);
    const reason = longhaul
      ? "longhaul"
      : search.from && search.from === search.to
        ? "same"
        : !search.from || !search.to || !date
          ? "unknown"
          : null;
    return {
      id,
      stopId,
      fromCity,
      toCity,
      fromLabel:
        from ||
        (fromCity
          ? pick(cities[fromCity].name, lang)
          : lang === "en"
            ? "Origin TBC"
            : "出发地待定"),
      toLabel:
        to ||
        (toCity
          ? pick(cities[toCity].name, lang)
          : lang === "en"
            ? "Destination TBC"
            : "目的地待定"),
      search,
      url: reason ? null : ryanairSearch(search.from, search.to, date),
      reason,
      recorded,
    };
  };
  const transport = bookings.filter(
    (b) =>
      ["flight", "train", "transfer"].includes(b.kind) ||
      b.id === "anchor-arrival",
  );
  const legs = transport.map((b) => {
    const i = stops.findIndex((s) => s.id === b.stopId),
      fromCity =
        cityForPlace(b.from) ||
        (b.stopId && !b.from && i > 0 ? stops[i - 1].city : undefined),
      toCity =
        cityForPlace(b.to) || (i >= 0 && !b.to ? stops[i].city : undefined);
    return make(
      b.id,
      b.stopId,
      fromCity,
      toCity,
      b.from,
      b.to,
      b.startDate,
      true,
    );
  });
  stops.forEach((s, i) => {
    const prev = stops[i - 1];
    if (
      !prev ||
      prev.city === s.city ||
      transport.some((b) => b.stopId === s.id)
    )
      return;
    legs.push(
      make(`leg-${s.id}`, s.id, prev.city, s.city, "", "", s.start, false),
    );
  });
  return legs.sort(
    (a, b) =>
      (a.search.date || "9999").localeCompare(b.search.date || "9999") ||
      a.id.localeCompare(b.id),
  );
}
export function bookingOnDay(b: Booking, date: string) {
  if (!b.startDate) return false;
  return (
    b.startDate === date ||
    (!!b.endDate &&
      b.startDate < date &&
      (b.kind === "hotel" ? date < b.endDate : date <= b.endDate))
  );
}
export function calendarDay(plan: Plan, date: string, lang: Lang = "en") {
  const stays = sorted(plan.stops).filter((s) => occupies(s, date));
  const bookings = (plan.bookings ?? seedBookings()).filter((b) =>
    bookingOnDay(b, date),
  );
  const legs = travelLegs(plan, lang).filter((l) => l.search.date === date);
  const cityIds = new Set(stays.map((s) => s.city));
  legs.forEach((l) => {
    if (l.fromCity) cityIds.add(l.fromCity);
    if (l.toCity) cityIds.add(l.toCity);
  });
  bookings.forEach((b) => {
    const linked = plan.stops.find((s) => s.id === b.stopId);
    if (b.stopCity && Object.hasOwn(cities, b.stopCity))
      cityIds.add(b.stopCity);
    else if (linked) cityIds.add(linked.city);
    for (const place of [b.from, b.to]) {
      const city = cityForPlace(place);
      if (city) cityIds.add(city);
    }
  });
  // Check-out on the departure day remains visible even though there is no overnight stay.
  if (date === END)
    plan.stops
      .filter((s) => endDate(s) === date)
      .forEach((s) => cityIds.add(s.city));
  return { stays, bookings, legs, cityIds: [...cityIds] };
}
export function monthCells(month: 10 | 11) {
  const first = `2026-${month}-01`,
    count = month === 10 ? 31 : 30,
    offset = (new Date(first + "T12:00:00Z").getUTCDay() + 6) % 7;
  return Array.from({ length: Math.ceil((offset + count) / 7) * 7 }, (_, i) => {
    const date = addDays(first, i - offset);
    return {
      date,
      inMonth: date.slice(5, 7) === String(month),
      inTrip: date >= START && date <= END,
    };
  });
}
