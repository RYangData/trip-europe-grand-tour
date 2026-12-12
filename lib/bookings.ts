export const bookingKinds = [
  "flight",
  "hotel",
  "train",
  "concert",
  "dinner",
  "activity",
  "ticket",
  "transfer",
  "other",
] as const;
export const bookingStatuses = [
  "undecided",
  "draft",
  "agreed",
  "booked",
] as const;
export type Booking = {
  id: string;
  kind: (typeof bookingKinds)[number];
  status: (typeof bookingStatuses)[number];
  title: string;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  from: string;
  to: string;
  provider: string;
  notes: string;
  stopId: string;
  stopCity?: string;
};
export const fixedBookings: Record<
  string,
  { date: string; kind: Booking["kind"] }
> = {
  "anchor-arrival": { date: "2026-10-10", kind: "other" },
  "anchor-vienna": { date: "2026-10-21", kind: "concert" },
  "anchor-departure": { date: "2026-11-15", kind: "flight" },
};
export function blankBooking(
  id: string,
  kind: Booking["kind"] = "other",
): Booking {
  return {
    id,
    kind,
    status: "undecided",
    title: "",
    startDate: "",
    endDate: "",
    startTime: "",
    endTime: "",
    from: "",
    to: "",
    provider: "",
    notes: "",
    stopId: "",
  };
}
export function seedBookings(): Booking[] {
  return [
    {
      ...blankBooking("anchor-arrival"),
      title: "Europe arrival",
      status: "agreed",
      startDate: "2026-10-10",
      notes:
        "Fixed arrival date. City, airport and time still to confirm. / 抵达日期固定，城市、机场及时间待确认。",
    },
    {
      ...blankBooking("anchor-vienna", "concert"),
      title: "Vienna concert",
      status: "booked",
      startDate: "2026-10-21",
      from: "Vienna",
      notes:
        "Concert tickets reported booked. Venue and time still to confirm. / 音乐会票已订，场馆与时间待确认。",
    },
    {
      ...blankBooking("earlier-berlin-concert", "concert"),
      title: "Berlin concert — earlier booking",
      status: "booked",
      startDate: "2026-11-05",
      from: "Berlin",
      notes:
        "Previously reported booked. Whether to keep Berlin is still a family decision; nothing has been cancelled. / 此前已订，是否保留柏林仍需全家确认；未取消任何票。",
    },
    {
      ...blankBooking("anchor-departure", "flight"),
      title: "London to Melbourne",
      status: "agreed",
      startDate: "2026-11-15",
      from: "London",
      to: "Melbourne",
      notes:
        "Fixed evening departure. Booking status, airline, airports, exact times and Melbourne arrival date to confirm. / 晚间出发固定，预订状态、航空公司、机场、具体时间及墨尔本抵达日待确认。",
    },
  ];
}
export const bookingLocked = (b: Booking) =>
  b.status === "agreed" || b.status === "booked";
function dateOK(s: string) {
  return (
    /^2026-\d{2}-\d{2}$/.test(s) &&
    !Number.isNaN(Date.parse(s + "T12:00:00Z")) &&
    new Date(s + "T12:00:00Z").toISOString().slice(0, 10) === s
  );
}
export function validateBooking(b: Booking) {
  if (
    b?.stopCity !== undefined &&
    (typeof b.stopCity !== "string" || b.stopCity.length > 100)
  )
    throw Error("Invalid linked destination.");
  if (
    !b ||
    !bookingKinds.includes(b.kind) ||
    !bookingStatuses.includes(b.status)
  )
    throw Error("Invalid reservation type or status.");
  for (const [key, max] of [
    ["id", 100],
    ["title", 200],
    ["from", 200],
    ["to", 200],
    ["provider", 200],
    ["notes", 3000],
    ["stopId", 100],
    ["startDate", 10],
    ["endDate", 10],
    ["startTime", 5],
    ["endTime", 5],
  ] as const) {
    if (typeof b[key] !== "string" || b[key].length > max)
      throw Error("Invalid reservation details.");
  }
  if (!b.id || !b.title.trim()) throw Error("Give this item a name.");
  if (
    b.startDate &&
    (!dateOK(b.startDate) ||
      b.startDate < "2026-10-10" ||
      b.startDate > "2026-11-15")
  )
    throw Error("Start/departure dates must fall within the trip.");
  if (
    b.endDate &&
    (!dateOK(b.endDate) ||
      !b.startDate ||
      b.endDate < b.startDate ||
      b.endDate > "2026-11-18")
  )
    throw Error(
      "Arrival/end date must follow the start date; the return flight may arrive up to 18 November.",
    );
  if (b.kind === "hotel" && b.endDate && b.endDate === b.startDate)
    throw Error("Hotel checkout must be after check-in.");
  for (const time of [b.startTime, b.endTime])
    if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time))
      throw Error("Use a valid local time.");
  if ((b.startTime && !b.startDate) || (b.endTime && !b.endDate))
    throw Error("Add the corresponding date before entering a time.");
  const fixed = fixedBookings[b.id];
  if (
    fixed &&
    (b.startDate !== fixed.date ||
      b.kind !== fixed.kind ||
      !bookingLocked(b) ||
      (b.id === "anchor-vienna" && b.status !== "booked"))
  )
    throw Error("The three fixed trip anchors must stay in place.");
  return b;
}
export function normalizeBookings(value: unknown): Booking[] {
  if (value === undefined) return seedBookings();
  if (!Array.isArray(value) || value.length > 200)
    throw Error("Invalid reservation list (maximum 200 items).");
  const ids = new Set<string>();
  for (const b of value) {
    validateBooking(b);
    if (ids.has(b.id)) throw Error("Duplicate reservation ID.");
    ids.add(b.id);
  }
  // Older exports may not contain the three fixed anchors; restore only these, not deleted optional items.
  const result = [
    ...value,
    ...seedBookings().filter((b) => fixedBookings[b.id] && !ids.has(b.id)),
  ];
  if (result.length > 200)
    throw Error(
      "Allow space for the three fixed anchors within the 200-item limit.",
    );
  return result;
}
export function saveBooking(bookings: Booking[], next: Booking): Booking[] {
  validateBooking(next);
  const before = bookings.find((b) => b.id === next.id);
  if (!before && bookings.length >= 200)
    throw Error("Keep up to 200 reservation items per scenario.");
  if (before && bookingLocked(before) && !fixedBookings[before.id]) {
    const protectedFields = [
      "kind",
      "title",
      "startDate",
      "endDate",
      "startTime",
      "endTime",
      "from",
      "to",
      "provider",
      "stopId",
      "stopCity",
    ] as const;
    if (protectedFields.some((k) => before[k] !== next[k]))
      throw Error("Unlock this item before changing its reservation details.");
  }
  return before
    ? bookings.map((b) => (b.id === next.id ? next : b))
    : [...bookings, next];
}
