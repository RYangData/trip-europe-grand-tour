"use client";
import {
  useState,
  useEffect,
  useRef,
  type ComponentType,
  type ReactNode,
  type FormEvent,
} from "react";
import {
  Plane,
  Hotel,
  TrainFront,
  Music2,
  Utensils,
  Compass,
  ArrowRight,
  CalendarDays,
  Plus,
  Download,
  LockKeyhole,
  Ticket,
} from "lucide-react";
import {
  bookingKinds,
  bookingStatuses,
  bookingLocked,
  blankBooking,
  fixedBookings,
  seedBookings,
  saveBooking,
  type Booking,
} from "../../lib/bookings";
import {
  summaryRows,
  summaryText,
  type SummaryRow,
} from "../../lib/trip-summary";
import { cities, newId, type Plan } from "../../lib/planner";
import { pick, type Lang } from "../../lib/journey";
import "./summary.css";
import { travelLegs, type DealRequest } from "../../lib/calendar";
import LegLinks from "./LegLinks";
type DialogComponent = ComponentType<{
  title: string;
  close: () => void;
  children: ReactNode;
}>;
const kinds = {
  flight: ["Flight", "航班"],
  hotel: ["Accommodation", "住宿"],
  train: ["Train", "火车"],
  concert: ["Concert", "音乐会"],
  dinner: ["Dinner", "晚餐"],
  activity: ["Activity", "活动"],
  ticket: ["Ticket", "门票"],
  transfer: ["Connection", "交通"],
  other: ["Other", "其他"],
} as const;
const statuses = {
  undecided: ["Up in the air", "待决定"],
  draft: ["Movable idea", "可移动草案"],
  agreed: ["Agreed · locked", "商定 · 锁定"],
  booked: ["Booked · locked", "预订 · 锁定"],
} as const;
const icons = {
  flight: Plane,
  hotel: Hotel,
  train: TrainFront,
  concert: Music2,
  dinner: Utensils,
  activity: Compass,
  ticket: Ticket,
  transfer: ArrowRight,
  other: CalendarDays,
};
const date = (s: string) =>
  s
    ? new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "short",
        timeZone: "UTC",
      }).format(new Date(s + "T12:00:00Z"))
    : "TBC";
export default function Summary({
  plan,
  lang,
  change,
  Dialog,
  goRoute,
  goDecisions,
  onDeal,
}: {
  plan: Plan;
  lang: Lang;
  change: (p: Plan) => void;
  Dialog: DialogComponent;
  goRoute: () => void;
  goDecisions: () => void;
  onDeal: (request: DealRequest) => void;
}) {
  const t = (en: string, zh: string) => (lang === "en" ? en : zh);
  const legs = travelLegs(plan, lang);
  const [filter, setFilter] = useState<Booking["status"] | "all">("all");
  const [kind, setKind] = useState<Booking["kind"] | "all">("all");
  const [search, setSearch] = useState("");
  const [editor, setEditor] = useState<Booking | null>(null);
  const rows = summaryRows(plan, lang),
    bookings = plan.bookings ?? seedBookings();
  const visible = rows.filter(
    (b) =>
      (filter === "all" || b.status === filter) &&
      (kind === "all" || b.kind === kind) &&
      `${b.title} ${b.from} ${b.to} ${b.provider} ${b.notes}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  const label = (words: readonly [string, string]) =>
    words[lang === "en" ? 0 : 1];
  function edit(row: SummaryRow) {
    setEditor({
      ...row,
      id: row.generated ? newId() : row.id,
      endDate: row.endDate && row.startDate > row.endDate ? "" : row.endDate,
    });
  }
  function exportSummary() {
    const url = URL.createObjectURL(
      new Blob([summaryText(plan, lang)], { type: "text/plain;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "grand-tour-summary.txt";
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <div className="p-ledger">
      <div className="p-panel-heading">
        <div>
          <span className="p-kicker">THE TRAVEL LEDGER / 2026</span>
          <h2>
            {t("Everything,", "所有安排，")}{" "}
            <em>{t("in one place.", "一目了然。")}</em>
          </h2>
        </div>
        <button
          className="p-primary"
          onClick={() => setEditor(blankBooking(newId()))}
        >
          <Plus size={16} />
          {t("Add item", "添加项目")}
        </button>
      </div>
      <p className="p-hint">
        {t(
          "The whole journey at a glance: what is booked, what we have agreed, and what still needs deciding. Route dates are not reservations.",
          "一览全程：已预订、已商定，以及尚待决定的事项。路线日期不等于预订。",
        )}
      </p>
      <div className="p-ledger-counts">
        {bookingStatuses.map((status) => (
          <button
            key={status}
            aria-pressed={filter === status}
            className={`p-ledger-count p-${status}`}
            onClick={() => setFilter(filter === status ? "all" : status)}
          >
            <strong>{rows.filter((b) => b.status === status).length}</strong>
            <span>{label(statuses[status])}</span>
          </button>
        ))}
      </div>
      <div className="p-ledger-filters">
        <label>
          {t("Show", "显示")}
          <select
            aria-label={t("Summary status", "总览状态")}
            value={filter}
            onChange={(e) => setFilter(e.target.value as typeof filter)}
          >
            <option value="all">{t("All statuses", "全部状态")}</option>
            {bookingStatuses.map((s) => (
              <option key={s} value={s}>
                {label(statuses[s])}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("Category", "类别")}
          <select
            aria-label={t("Summary category", "总览类别")}
            value={kind}
            onChange={(e) => setKind(e.target.value as typeof kind)}
          >
            <option value="all">{t("Everything", "全部项目")}</option>
            {bookingKinds.map((k) => (
              <option key={k} value={k}>
                {label(kinds[k])}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("Find an item", "查找项目")}
          <input
            type="search"
            placeholder={t("City, hotel, flight…", "城市、酒店、航班……")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
      </div>
      <div className="p-ledger-toolbar">
        <span role="status">
          {visible.length} / {rows.length} {t("items", "项")}
        </span>
        <button className="p-text-button" onClick={goRoute}>
          {t("Edit route dates", "编辑路线日期")}
        </button>
        <button className="p-text-button" onClick={exportSummary}>
          <Download size={14} />
          {t("Export full summary", "导出完整总览")}
        </button>
      </div>
      <p className="p-small">
        {t(
          "Dates and times are local to the named city/airport, not converted. TBC means not recorded. Locked reservations do not move with the route; mismatches are flagged. Saved fare quotes are not flight bookings.",
          "日期及时间按当地城市/机场显示，不做时区换算。TBC 表示未记录。锁定预订不随路线移动，不匹配时会提醒。票价快照不等于航班预订。",
        )}
      </p>
      <div className="p-ledger-rows">
        {visible.map((b) => {
          const leg = legs.find(
            (l) =>
              l.id === b.id ||
              (b.generated && b.kind === "transfer" && l.stopId === b.stopId),
          );
          const Icon = icons[b.kind];
          const hotel = b.kind === "hotel",
            travel = ["flight", "train", "transfer"].includes(b.kind);
          return (
            <article
              key={b.id}
              className={`p-ledger-row ${b.warning ? "p-ledger-conflict" : ""}`}
              data-booking-id={b.id}
            >
              <div className="p-ledger-date">
                <strong>{date(b.startDate)}</strong>
                <span>{b.startTime || t("Time TBC", "时间待定")}</span>
                <Icon size={19} />
              </div>
              <div className="p-ledger-detail">
                <div className="p-ledger-top">
                  <span className="p-kicker">{label(kinds[b.kind])}</span>
                  <span className={`p-badge p-${b.status}`}>
                    {label(statuses[b.status])}
                  </span>
                  {fixedBookings[b.id] && (
                    <span className="p-ledger-fixed">
                      <LockKeyhole size={10} />
                      {t("Fixed anchor", "固定节点")}
                    </span>
                  )}
                  {b.generated && bookingLocked(b) && (
                    <span className="p-ledger-fixed">
                      {t(
                        "Route status · details missing",
                        "路线状态 · 详情待补充",
                      )}
                    </span>
                  )}
                </div>
                <h3>{b.title}</h3>
                <p className="p-ledger-places">
                  {b.from || t("Place TBC", "地点待定")}
                  {b.to && (
                    <>
                      {" "}
                      <ArrowRight size={12} /> {b.to}
                    </>
                  )}
                  {b.provider && <span> · {b.provider}</span>}
                </p>
                <dl className="p-ledger-timing">
                  <div>
                    <dt>
                      {hotel
                        ? t("Check-in", "入住")
                        : travel
                          ? t("Departure", "出发")
                          : t("Starts", "开始")}
                    </dt>
                    <dd>
                      {date(b.startDate)} · {b.startTime || "TBC"}
                    </dd>
                  </div>
                  <div>
                    <dt>
                      {hotel
                        ? t("Check-out", "退房")
                        : travel
                          ? t("Arrival", "抵达")
                          : t("Ends", "结束")}
                    </dt>
                    <dd>
                      {date(b.endDate)} · {b.endTime || "TBC"}
                    </dd>
                  </div>
                </dl>
                {b.warning && <p className="p-ledger-warning">{b.warning}</p>}
                {leg && <LegLinks leg={leg} lang={lang} onDeal={onDeal} />}
                {b.notes && (
                  <details>
                    <summary>
                      {b.generated && bookingLocked(b)
                        ? t(
                            "Stay recorded in route · details missing",
                            "路线已记录停留 · 详情待补充",
                          )
                        : b.generated
                          ? t(
                              "To arrange · route suggestion only",
                              "待安排 · 仅路线建议",
                            )
                          : t("Notes & confirmation details", "笔记及确认详情")}
                    </summary>
                    <p className="p-small">{b.notes}</p>
                  </details>
                )}
              </div>
              <button
                className="p-secondary p-ledger-edit"
                aria-label={`${b.generated ? t("Arrange", "安排") : t("View or edit", "查看或编辑")} ${b.title}`}
                onClick={() => edit(b)}
              >
                {b.generated ? t("Arrange", "安排") : t("Details", "详情")}
              </button>
            </article>
          );
        })}
      </div>
      {!visible.length && (
        <div className="p-no-fares">
          {t(
            "No matching items recorded. Add a flight, hotel, train, concert, dinner or other plan above, or clear your filters. Nothing has been booked automatically.",
            "没有匹配记录。可在上方添加航班、酒店、火车、音乐会、晚餐或其他安排，或清除筛选；不会自动预订。",
          )}
        </div>
      )}
      <details className="p-summary-decisions">
        <summary>
          {t("Family decisions", "家庭决策")} ·{" "}
          {plan.decisions.filter((d) => !d.agreed).length}{" "}
          {t("still open", "待商定")}
        </summary>
        {plan.decisions.map((d) => (
          <p key={d.id}>
            <strong>{pick(d.title, lang)}</strong>
            <span>
              {d.choice === null
                ? t("Not decided", "未决定")
                : pick(d.options[d.choice], lang)}{" "}
              · {d.agreed ? t("Agreed", "已商定") : t("Discussing", "讨论中")}
            </span>
          </p>
        ))}
        <button className="p-text-button" onClick={goDecisions}>
          {t("Open family decisions", "打开家庭决策")}
        </button>
      </details>
      {editor && (
        <BookingEditor
          key={editor.id}
          booking={editor}
          existing={bookings.some((b) => b.id === editor.id)}
          plan={plan}
          lang={lang}
          Dialog={Dialog}
          close={() => setEditor(null)}
          save={(b) => {
            change({ ...plan, bookings: saveBooking(bookings, b) });
            setEditor(null);
          }}
          unlock={(b) => {
            const next = { ...b, status: "draft" as const };
            change({ ...plan, bookings: saveBooking(bookings, next) });
            setEditor(null);
          }}
          remove={(b) => {
            change({
              ...plan,
              bookings: bookings.filter((x) => x.id !== b.id),
            });
            setEditor(null);
          }}
        />
      )}
    </div>
  );
}
export function BookingEditor({
  booking,
  existing,
  plan,
  lang,
  Dialog,
  close,
  save,
  unlock,
  remove,
}: {
  booking: Booking;
  existing: boolean;
  plan: Plan;
  lang: Lang;
  Dialog: DialogComponent;
  close: () => void;
  save: (b: Booking) => void;
  unlock: (b: Booking) => void;
  remove: (b: Booking) => void;
}) {
  const [draft, setDraft] = useState(booking),
    [error, setError] = useState(""),
    [confirm, setConfirm] = useState<"unlock" | "remove" | "discard" | null>(
      null,
    );
  const confirmation = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (confirm) confirmation.current?.focus();
  }, [confirm]);
  const t = (en: string, zh: string) => (lang === "en" ? en : zh);
  const fixed = !!fixedBookings[booking.id],
    locked = existing && bookingLocked(booking) && !fixed;
  const field = (key: keyof Booking, value: string) =>
    setDraft({
      ...draft,
      [key]: value,
      ...(key === "stopId"
        ? { stopCity: plan.stops.find((s) => s.id === value)?.city || "" }
        : {}),
    });
  const travel = ["flight", "train", "transfer"].includes(draft.kind),
    hotel = draft.kind === "hotel";
  const run = (action: () => void) => {
    try {
      action();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to save.");
    }
  };
  function submit(e: FormEvent) {
    e.preventDefault();
    run(() => save(draft));
  }
  return (
    <Dialog
      title={
        existing
          ? t("Reservation & plan details", "预订与计划详情")
          : t("Add to the travel ledger", "添加到旅行总览")
      }
      close={() =>
        JSON.stringify(draft) !== JSON.stringify(booking)
          ? setConfirm("discard")
          : close()
      }
    >
      <form onSubmit={submit}>
        <p className="p-small">
          {t("Editing item dated", "正在编辑日期")} {draft.startDate || "TBC"}.{" "}
          {t(
            "Save this item or close its form to return to the selected day.",
            "保存或关闭表单后返回所选日期。",
          )}
        </p>
        <p className="p-small">
          {fixed
            ? t(
                "This trip anchor stays fixed. Fill in the missing venue, provider and local times when confirmed.",
                "固定节点不变，确认后可补充场馆、服务商与当地时间。",
              )
            : locked
              ? t(
                  "This item is locked. Notes can change; unlock explicitly before changing reservation details.",
                  "此项目已锁定，可修改笔记；更改预订详情前需明确解锁。",
                )
              : t(
                  "Record an idea or a real reservation. Only mark “booked” after you have actually booked it.",
                  "记录草案或真实预订，仅实际订好后标记“已预订”。",
                )}
        </p>
        <fieldset disabled={locked} className="p-booking-fields">
          <div className="p-form-grid">
            <label>
              {t("Category", "类别")}
              <select
                aria-label={t("Item category", "项目类别")}
                value={draft.kind}
                disabled={fixed}
                onChange={(e) => field("kind", e.target.value)}
              >
                {bookingKinds.map((k) => (
                  <option key={k} value={k}>
                    {kinds[k][lang === "en" ? 0 : 1]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t("Status", "状态")}
              <select
                aria-label={t("Item status", "项目状态")}
                value={draft.status}
                disabled={fixed}
                onChange={(e) => field("status", e.target.value)}
              >
                {bookingStatuses.map((s) => (
                  <option key={s} value={s}>
                    {statuses[s][lang === "en" ? 0 : 1]}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="p-field-label">
            {t("Name / reservation title", "名称 / 预订标题")}
            <input
              required
              maxLength={200}
              value={draft.title}
              onChange={(e) => field("title", e.target.value)}
            />
          </label>
          <div className="p-form-grid">
            <label>
              {hotel
                ? t("Check-in date", "入住日期")
                : travel
                  ? t("Departure date", "出发日期")
                  : t("Start date", "开始日期")}
              <input
                aria-label="Item start date"
                type="date"
                min="2026-10-10"
                max="2026-11-15"
                value={draft.startDate}
                disabled={fixed}
                onChange={(e) => field("startDate", e.target.value)}
              />
            </label>
            <label>
              {t("Local start / departure time", "当地开始 / 出发时间")}
              <input
                type="time"
                value={draft.startTime}
                onChange={(e) => field("startTime", e.target.value)}
              />
            </label>
            <label>
              {hotel
                ? t("Check-out date", "退房日期")
                : travel
                  ? t("Arrival date", "抵达日期")
                  : t("End date", "结束日期")}
              <input
                aria-label="Item end date"
                type="date"
                min={draft.startDate || "2026-10-10"}
                max="2026-11-18"
                value={draft.endDate}
                onChange={(e) => field("endDate", e.target.value)}
              />
            </label>
            <label>
              {t("Local end / arrival time", "当地结束 / 抵达时间")}
              <input
                type="time"
                value={draft.endTime}
                onChange={(e) => field("endTime", e.target.value)}
              />
            </label>
            <label>
              {travel
                ? t(
                    "From · city / airport / station",
                    "出发 · 城市 / 机场 / 车站",
                  )
                : t("City / venue / address", "城市 / 场馆 / 地址")}
              <input
                maxLength={200}
                value={draft.from}
                onChange={(e) => field("from", e.target.value)}
              />
            </label>
            <label>
              {t("To · destination (if relevant)", "目的地（如适用）")}
              <input
                maxLength={200}
                value={draft.to}
                onChange={(e) => field("to", e.target.value)}
              />
            </label>
            <label>
              {t(
                "Hotel / restaurant / carrier / service number",
                "酒店 / 餐厅 / 公司 / 班次号",
              )}
              <input
                maxLength={200}
                value={draft.provider}
                onChange={(e) => field("provider", e.target.value)}
              />
            </label>
            <label>
              {t("Link to a route stay (optional)", "关联路线停留（可选）")}
              <select
                aria-label={t("Linked stay", "关联停留")}
                value={draft.stopId}
                onChange={(e) => field("stopId", e.target.value)}
              >
                <option value="">{t("Not linked", "不关联")}</option>
                {draft.stopId &&
                  !plan.stops.some((s) => s.id === draft.stopId) && (
                    <option value={draft.stopId}>
                      {t("Previous stay (removed)", "之前的停留（已移除）")}
                    </option>
                  )}
                {plan.stops.map((s) => (
                  <option key={s.id} value={s.id}>
                    {pick(cities[s.city].name, lang)} · {date(s.start)}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </fieldset>
        {fixed && booking.id !== "anchor-vienna" && (
          <label className="p-field-label">
            {t("Booking confirmation status", "预订确认状态")}
            <select
              aria-label="Anchor booking status"
              value={draft.status}
              onChange={(e) => field("status", e.target.value)}
            >
              <option value="agreed">
                {t(
                  "Fixed date · booking not confirmed",
                  "日期固定 · 预订待确认",
                )}
              </option>
              <option value="booked">
                {t("Actually booked", "实际已预订")}
              </option>
            </select>
          </label>
        )}
        <label className="p-field-label">
          {t(
            "Notes / what is confirmed or still missing?",
            "笔记 / 已确认与待补充内容",
          )}
          <textarea
            rows={3}
            maxLength={3000}
            value={draft.notes}
            onChange={(e) => field("notes", e.target.value)}
          />
        </label>
        <p className="p-small">
          {t(
            "Leave unknown dates/times blank. Times are local; time zones and travel duration are not validated. No passport, card details or booking access codes.",
            "未知日期或时间请留空。时间按当地显示，不验证时区或交通时长。勿填写护照、银行卡或预订访问码。",
          )}
        </p>
        {error && (
          <p className="p-inline-error" role="alert">
            {error}
          </p>
        )}
        {confirm ? (
          <div className="p-ledger-confirm" ref={confirmation} tabIndex={-1}>
            <h3>
              {confirm === "discard"
                ? t("Leave without saving this item?", "不保存此项目并离开？")
                : confirm === "unlock"
                  ? t("Unlock this item?", "解锁此项目？")
                  : t("Remove this item?", "移除此项目？")}
            </h3>
            <p>
              {t(
                "This changes the planner only. It never changes or cancels a real reservation.",
                "仅更改规划记录，不会修改或取消真实预订。",
              )}
            </p>
            <button
              type="button"
              className="p-secondary"
              onClick={() => setConfirm(null)}
            >
              {t("Keep as is", "保持现状")}
            </button>{" "}
            <button
              type="button"
              className="p-primary"
              onClick={() =>
                run(() =>
                  confirm === "discard"
                    ? close()
                    : confirm === "unlock"
                      ? unlock(booking)
                      : remove(booking),
                )
              }
            >
              {confirm === "discard"
                ? t("Discard unsaved item changes", "放弃未保存的项目更改")
                : confirm === "unlock"
                  ? t("Confirm unlock", "确认解锁")
                  : t("Confirm removal", "确认移除")}
            </button>
          </div>
        ) : (
          <div className="p-form-actions">
            {existing && !fixed && (
              <button
                type="button"
                className="p-secondary"
                onClick={() => setConfirm(locked ? "unlock" : "remove")}
              >
                {locked
                  ? t("Unlock item", "解锁项目")
                  : t("Remove item", "移除项目")}
              </button>
            )}
            <button className="p-primary" type="submit">
              {t("Save item", "保存项目")}
            </button>
          </div>
        )}
      </form>
    </Dialog>
  );
}
