"use client";
import { useState, type ComponentType, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Download,
  Plus,
  LockKeyhole,
  MessageSquare,
  Hotel,
  Ticket,
  NotebookPen,
} from "lucide-react";
import {
  emptyJournal,
  updateJournal,
  preserveOriginal,
  versionProposal,
  type DayJournal,
} from "../../lib/day-journal";
import { dayContext, dayRows, discussionBrief } from "../../lib/day-workspace";
import {
  cities,
  occupies,
  endDate,
  addDays,
  START,
  END,
  newId,
  type Plan,
} from "../../lib/planner";
import {
  blankBooking,
  seedBookings,
  saveBooking,
  type Booking,
} from "../../lib/bookings";
import { travelLegs, type DealRequest } from "../../lib/calendar";
import { pick, type Lang } from "../../lib/journey";
import { BookingEditor } from "./Summary";
import LegLinks from "./LegLinks";
import "./day-workspace.css";
type DialogComponent = ComponentType<{
  title: string;
  close: () => void;
  children: ReactNode;
}>;
const format = (d: string) =>
  new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(d + "T12:00:00Z"));
export default function DayWorkspace({
  date,
  plan,
  lang,
  Dialog,
  onDate,
  close,
  change,
  onDeal,
  saveMessage,
}: {
  date: string;
  plan: Plan;
  lang: Lang;
  Dialog: DialogComponent;
  onDate: (d: string) => void;
  close: () => void;
  change: (p: Plan) => void;
  onDeal: (r: DealRequest) => void;
  saveMessage: string;
}) {
  const t = (en: string, zh: string) => (lang === "en" ? en : zh);
  const [tab, setTab] = useState<"notes" | "travel" | "activities" | "plan">(
    "notes",
  );
  const [editor, setEditor] = useState<Booking | null>(null),
    [error, setError] = useState(""),
    [reopen, setReopen] = useState(false);
  const j = plan.journals?.[date] ?? emptyJournal(),
    latest = j.versions.at(-1),
    bookings = plan.bookings ?? seedBookings();
  const stays = plan.stops.filter((s) => occupies(s, date)),
    rows = dayRows(plan, date, lang),
    legs = travelLegs(plan, lang).filter((l) => l.search.date === date);
  const context = dayContext(plan, date),
    routeChanged = !!latest && latest.routeContext !== context,
    newNotes =
      !!latest && j.notes.some((n) => !latest.sourceNoteIds.includes(n.id));
  const status = (s: string) =>
    ({
      undecided: t("Up in the air", "待决定"),
      draft: t("Movable idea", "可移动草案"),
      agreed: t("Agreed · locked", "商定 · 锁定"),
      booked: t("Booked · locked", "预订 · 锁定"),
    })[s] || s;
  function run(action: () => void) {
    setError("");
    try {
      action();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to save.");
    }
  }
  function journal(next: DayJournal) {
    run(() =>
      change({
        ...plan,
        journals: updateJournal(plan.journals ?? {}, date, next),
      }),
    );
  }
  function add(kind: Booking["kind"]) {
    const stay = stays.length === 1 ? stays[0] : undefined,
      leg = legs.find((l) => l.stopId && l.reason !== "longhaul");
    let next = {
      ...blankBooking(newId(), kind),
      startDate: date,
      from: stay ? pick(cities[stay.city].name, lang) : "",
      stopId: stay?.id || "",
      stopCity: stay?.city || "",
    };
    if (kind === "hotel")
      next = {
        ...next,
        startDate: stay?.start || date,
        endDate: stay ? endDate(stay) : addDays(date, 1),
      };
    if (["flight", "train", "transfer"].includes(kind))
      next = {
        ...next,
        from: leg?.fromCity ? pick(cities[leg.fromCity].name, lang) : "",
        to: leg?.toCity ? pick(cities[leg.toCity].name, lang) : "",
        stopId: leg?.stopId || "",
        stopCity: leg?.toCity || "",
      };
    setEditor(next);
  }
  function exportDay() {
    const url = URL.createObjectURL(
      new Blob([discussionBrief(plan, date)], {
        type: "text/plain;charset=utf-8",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `discussion-${date}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }
  if (editor)
    return (
      <BookingEditor
        key={editor.id + editor.status}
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
          change({
            ...plan,
            bookings: saveBooking(bookings, { ...b, status: "draft" }),
          });
          setEditor({ ...b, status: "draft" });
        }}
        remove={(b) => {
          change({ ...plan, bookings: bookings.filter((x) => x.id !== b.id) });
          setEditor(null);
        }}
      />
    );
  return (
    <Dialog key={date} title={format(date)} close={close}>
      <div className="p-day-workspace">
        <div className="p-notebook-nav">
          <button
            type="button"
            className="p-secondary"
            disabled={date === START}
            onClick={() => {
              onDate(addDays(date, -1));
              setError("");
              setReopen(false);
            }}
            aria-label="Previous day"
          >
            <ArrowLeft size={15} />
          </button>
          <div>
            <strong>
              {stays.map((s) => pick(cities[s.city].name, lang)).join(" / ") ||
                t("No overnight stay planned", "未安排过夜停留")}
            </strong>
            <small>
              {t(
                "Notes belong to this date and this scenario.",
                "笔记属于此日期与此方案。",
              )}
            </small>
          </div>
          <button
            type="button"
            className="p-secondary"
            disabled={date === END}
            onClick={() => {
              onDate(addDays(date, 1));
              setError("");
              setReopen(false);
            }}
            aria-label="Next day"
          >
            <ArrowRight size={15} />
          </button>
        </div>
        <p
          className={`p-notebook-save ${/only|unavailable|not|full|could/i.test(saveMessage) ? "p-inline-error" : ""}`}
          role="status"
        >
          {saveMessage} ·{" "}
          {t("Browser only; export to share.", "仅此浏览器，需导出分享。")}
        </p>
        <nav
          className="p-notebook-tabs"
          aria-label={t("Day workspace sections", "每日工作区")}
        >
          {(
            [
              ["notes", MessageSquare, t("Discussion", "讨论")],
              ["travel", Hotel, t("Stay & travel", "住宿与交通")],
              ["activities", Ticket, t("Activities & tickets", "活动与门票")],
              ["plan", NotebookPen, t("Proposed plan", "建议计划")],
            ] as const
          ).map(([id, Icon, label]) => (
            <button
              key={id}
              type="button"
              aria-current={tab === id ? "page" : undefined}
              onClick={() => setTab(id)}
            >
              <Icon size={14} />
              {label}
            </button>
          ))}
        </nav>
        {error && (
          <p className="p-inline-error" role="alert">
            {error}
          </p>
        )}
        {tab === "notes" && (
          <section className="p-notebook-notes">
            <span className="p-kicker">
              {t("FIRST, WHAT DO WE WANT?", "先说说，想做什么？")}
            </span>
            <h3>{t("Your words, kept intact.", "原话，完整保留。")}</h3>
            <p className="p-small">
              {t(
                "Ideas, questions, Mum and Dad’s thoughts. Drafts save as you type. Preserve originals below; add corrections as new notes.",
                "写下想法、疑问与父母意见。输入时保存草稿。点击下方保留原文，后续修正作为新笔记添加。",
              )}
            </p>
            <label className="p-field-label">
              {t("What would you like to do this day?", "这一天想做什么？")}
              <textarea
                rows={7}
                maxLength={6000}
                value={j.draft}
                onChange={(e) => journal({ ...j, draft: e.target.value })}
                placeholder={t(
                  "For example: Mum wants the Uffizi, Dad prefers a slow start. Stay near the centre. Is an afternoon train too rushed? Leave dinner open.",
                  "例如：妈妈想去乌菲齐，爸爸想晚点出门。住市中心。下午坐火车会不会太赶？晚餐先不定。",
                )}
              />
            </label>
            <label className="p-field-label">
              {t("Whose thoughts? (optional)", "谁的想法？（可选）")}
              <input
                maxLength={80}
                value={j.draftBy}
                onChange={(e) => journal({ ...j, draftBy: e.target.value })}
                placeholder={t(
                  "Me, Mum, Dad, family discussion…",
                  "我、妈妈、爸爸、全家讨论……",
                )}
              />
            </label>
            <button
              type="button"
              className="p-primary"
              disabled={!j.draft.trim()}
              onClick={() => run(() => journal(preserveOriginal(j)))}
            >
              {t("Preserve original note", "保留原始笔记")}
            </button>
            <small className="p-notebook-count">{j.draft.length}/6000</small>
            <div className="p-original-notes">
              <h3>
                {t("Original discussion notes", "原始讨论笔记")}{" "}
                <small>{j.notes.length}</small>
              </h3>
              {!j.notes.length ? (
                <p className="p-small">
                  {t(
                    "No originals preserved yet. Your unfinished draft stays above.",
                    "尚未保留原文，未完成草稿仍在上方。",
                  )}
                </p>
              ) : (
                j.notes.map((n, i) => (
                  <article key={n.id}>
                    <span>
                      {i === 0
                        ? t("ORIGINAL", "原文")
                        : t("FOLLOW-UP / CORRECTION", "补充 / 修正")}{" "}
                      {i + 1} · {n.by || t("Family", "家人")} ·{" "}
                      {n.at.slice(0, 16).replace("T", " ")} UTC
                    </span>
                    <p>{n.text}</p>
                  </article>
                ))
              )}
            </div>
          </section>
        )}
        {(tab === "travel" || tab === "activities") && (
          <section>
            <div className="p-day-add-actions">
              {(tab === "travel"
                ? (["hotel", "flight", "train"] as const)
                : (["activity", "ticket", "concert", "dinner"] as const)
              ).map((kind) => (
                <button
                  type="button"
                  className="p-secondary"
                  disabled={kind === "hotel" && date === END && !stays.length}
                  key={kind}
                  onClick={() => add(kind)}
                >
                  <Plus size={13} />
                  {
                    {
                      hotel: t("Hotel", "酒店"),
                      flight: t("Flight", "航班"),
                      train: t("Train", "火车"),
                      activity: t("Activity", "活动"),
                      ticket: t("Ticket", "门票"),
                      concert: t("Concert", "音乐会"),
                      dinner: t("Dinner", "晚餐"),
                    }[kind]
                  }
                </button>
              ))}
            </div>
            <p className="p-small">
              {t(
                "These are the same records shown in Summary. Edit here without creating a second copy. Unknown details stay TBC; saving never makes a booking.",
                "这些与总览为同一份记录，可直接编辑，不产生副本。未知信息仍为待定，保存不代表实际下单。",
              )}
            </p>
            {rows
              .filter((b) =>
                tab === "travel"
                  ? ["hotel", "flight", "train", "transfer"].includes(b.kind) ||
                    b.id === "anchor-arrival"
                  : !["hotel", "flight", "train", "transfer"].includes(
                      b.kind,
                    ) && b.id !== "anchor-arrival",
              )
              .map((b) => (
                <article
                  className="p-day-record"
                  key={b.id}
                  data-day-record={b.id}
                >
                  <div>
                    <span className={`p-badge p-${b.status}`}>
                      {status(b.status)}
                    </span>
                    <span className="p-day-record-kind">
                      {b.kind === "hotel"
                        ? b.endDate === date
                          ? t("CHECKING OUT TODAY", "今日退房")
                          : b.startDate === date
                            ? t("CHECKING IN TODAY", "今日入住")
                            : t("STAYING OVERNIGHT", "今晚住宿")
                        : b.endDate === date && b.startDate !== date
                          ? t("ARRIVING / ENDING TODAY", "今日抵达 / 结束")
                          : b.startDate < date
                            ? t("CONTINUING TODAY", "今日继续")
                            : b.kind}
                    </span>
                    <h3>{b.title}</h3>
                    <p>
                      {b.from}
                      {b.to ? " → " + b.to : ""}
                      {b.provider ? " · " + b.provider : ""}
                    </p>
                    <p className="p-small">
                      {b.startDate || "TBC"}{" "}
                      {b.startTime || t("time TBC", "时间待定")} →{" "}
                      {b.endDate || "TBC"}{" "}
                      {b.endTime || t("time TBC", "时间待定")}
                    </p>
                    {b.warning && <p className="p-inline-error">{b.warning}</p>}
                    {b.generated && (
                      <p className="p-small">
                        {t(
                          "From the route; reservation details not yet recorded.",
                          "来自路线，具体预订详情尚未记录。",
                        )}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    className="p-secondary"
                    aria-label={`${t("Edit", "编辑")} ${b.title}`}
                    onClick={() =>
                      setEditor({
                        ...b,
                        id: b.generated ? newId() : b.id,
                        endDate:
                          b.endDate && b.endDate < b.startDate ? "" : b.endDate,
                      })
                    }
                  >
                    {b.generated
                      ? t("Add details", "补充详情")
                      : t("Edit / view", "编辑 / 查看")}
                  </button>
                </article>
              ))}
            {!rows.some((b) =>
              tab === "travel"
                ? ["hotel", "flight", "train", "transfer"].includes(b.kind)
                : !["hotel", "flight", "train", "transfer"].includes(b.kind),
            ) && (
              <p className="p-no-fares">
                {t(
                  "Nothing recorded here yet. Add an idea or reservation above.",
                  "此处尚无记录，可添加想法或预订。",
                )}
              </p>
            )}
            {tab === "travel" &&
              legs.map((l) => (
                <div className="p-day-leg" key={l.id}>
                  <strong>
                    {l.fromLabel} → {l.toLabel}
                  </strong>
                  <LegLinks
                    leg={l}
                    lang={lang}
                    onDeal={(r) => {
                      close();
                      onDeal(r);
                    }}
                  />
                </div>
              ))}
          </section>
        )}
        {tab === "plan" && (
          <section>
            <span className="p-kicker">
              {t("AFTER THE DISCUSSION", "讨论之后")}
            </span>
            <h3>{t("A plan, not a rewrite.", "制定计划，不改原话。")}</h3>
            <p className="p-small">
              {t(
                "Paste the plan we develop together, or write your own. This app does not call an AI automatically. Original notes remain untouched. Saving a version does not create reservations; add confirmed items in the day details.",
                "粘贴我们一起制定的计划，或自行撰写。本应用不会自动调用AI。原始笔记保持不变。保存版本不会创建预订，请另行在每日详情添加确认项目。",
              )}
            </p>
            {(routeChanged || newNotes) && (
              <p className="p-notebook-warning">
                {routeChanged
                  ? t(
                      "The route changed since this plan version. Review before relying on it. ",
                      "路线在此版本后已改变，请重新核对。 ",
                    )
                  : ""}
                {newNotes
                  ? t(
                      "New discussion notes are not included in the latest saved version.",
                      "最新保存版本尚未包含新的讨论笔记。",
                    )
                  : ""}
              </p>
            )}
            {j.agreedVersionId && (
              <p className="p-notebook-agreed">
                <LockKeyhole size={14} />
                {t(
                  "Day plan agreed · text locked. Reservations and route locks are separate.",
                  "当日计划已商定，文字已锁定；预订与路线锁定仍独立。",
                )}
              </p>
            )}
            <label className="p-field-label">
              {t("Proposed day plan", "建议当日计划")}
              <textarea
                rows={9}
                maxLength={12000}
                value={j.proposedDraft}
                disabled={!!j.agreedVersionId}
                onChange={(e) =>
                  journal({ ...j, proposedDraft: e.target.value })
                }
                placeholder={t(
                  "Morning… Afternoon… Evening… Travel buffers… Open questions…",
                  "上午……下午……晚上……交通缓冲……待讨论问题……",
                )}
              />
            </label>
            <div className="p-day-add-actions">
              <button
                type="button"
                className="p-primary"
                disabled={
                  !!j.agreedVersionId ||
                  !j.proposedDraft.trim() ||
                  (j.proposedDraft === latest?.text &&
                    !newNotes &&
                    !routeChanged)
                }
                onClick={() => run(() => journal(versionProposal(j, context)))}
              >
                {t("Save a plan version", "保存计划版本")}
              </button>
              {!j.agreedVersionId ? (
                <button
                  type="button"
                  className="p-secondary"
                  disabled={
                    !latest ||
                    latest.text !== j.proposedDraft ||
                    routeChanged ||
                    newNotes
                  }
                  onClick={() => journal({ ...j, agreedVersionId: latest!.id })}
                >
                  {t("Agreed in discussion", "讨论后确认")}
                </button>
              ) : (
                <button
                  type="button"
                  className="p-secondary"
                  onClick={() => setReopen(true)}
                >
                  {t("Reopen day plan", "重新讨论计划")}
                </button>
              )}
            </div>
            {reopen && (
              <div className="p-notebook-warning">
                <p>
                  {t(
                    "Reopen this plan for editing? Previous versions and originals remain preserved. No reservations change.",
                    "重新开放编辑？之前版本与原文均保留，不更改任何预订。",
                  )}
                </p>
                <button
                  type="button"
                  className="p-secondary"
                  onClick={() => setReopen(false)}
                >
                  {t("Keep locked", "保持锁定")}
                </button>{" "}
                <button
                  type="button"
                  className="p-primary"
                  onClick={() => {
                    journal({ ...j, agreedVersionId: null });
                    setReopen(false);
                  }}
                >
                  {t("Confirm reopen", "确认重新讨论")}
                </button>
              </div>
            )}
            <details className="p-plan-history">
              <summary>
                {t("Saved plan versions", "已存计划版本")} · {j.versions.length}
              </summary>
              {j.versions.map((v, i) => (
                <article key={v.id}>
                  <strong>
                    v{i + 1} · {v.at.slice(0, 16).replace("T", " ")} UTC{" "}
                    {j.agreedVersionId === v.id
                      ? "· " + t("Agreed", "已商定")
                      : ""}
                  </strong>
                  <small>
                    {t("Based on", "参考")} {v.sourceNoteIds.length}{" "}
                    {t("preserved discussion notes", "条保留原文")}
                  </small>
                  <p>{v.text}</p>
                </article>
              ))}
            </details>
          </section>
        )}
        <footer className="p-notebook-footer">
          <button type="button" className="p-text-button" onClick={exportDay}>
            <Download size={14} />
            {t("Export this day for discussion", "导出此日供讨论")}
          </button>
          <p>
            {t(
              "To ask me to turn these notes into a plan, export and attach the file in our chat. The website link alone does not share browser-stored notes. No live family sync.",
              "想让我将笔记变成计划，请导出并将文件附到聊天中。仅发送网页链接无法分享浏览器内的笔记，无家庭实时同步。",
            )}
          </p>
        </footer>
      </div>
    </Dialog>
  );
}
