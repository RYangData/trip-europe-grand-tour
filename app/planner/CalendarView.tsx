"use client";
import { useState, useEffect, useRef, type CSSProperties } from "react";
import { geoMercator } from "d3-geo";
import { CalendarDays, LockKeyhole, ArrowRight, Plane } from "lucide-react";
import {
  cities,
  sorted,
  START,
  END,
  CONCERT,
  addDays,
  type Plan,
  type Stop,
} from "../../lib/planner";
import {
  calendarDay,
  monthCells,
  travelLegs,
  cityForPlace,
  type DealRequest,
} from "../../lib/calendar";
import { seedBookings } from "../../lib/bookings";
import { pick, type Lang } from "../../lib/journey";
import LegLinks from "./LegLinks";
import DayWorkspace from "./DayWorkspace";
import DayDrawer from "./DayDrawer";
import { discussionBrief, dayContext } from "../../lib/day-workspace";
import "./calendar.css";
type Countries = { name: string; code: string; d: string }[];
const format = (d: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    weekday: "short",
    timeZone: "UTC",
  }).format(new Date(d + "T12:00:00Z"));
export default function CalendarView({
  plan,
  countries,
  lang,
  onDeal,
  onEdit,
  onMove,
  goSummary,
  change,
  saveMessage,
}: {
  plan: Plan;
  countries: Countries;
  lang: Lang;
  onDeal: (r: DealRequest) => void;
  onEdit: (s: Stop) => void;
  onMove: (s: Stop, d: string) => void;
  goSummary: () => void;
  change: (p: Plan) => void;
  saveMessage: string;
}) {
  const [selected, setSelected] = useState(START),
    [preview, setPreview] = useState<string | null>(null);
  const [openDate, setOpenDate] = useState<string | null>(null);
  const focusPanel = useRef(false);
  function openDay(d: string, keyboard = false) {
    focusPanel.current = keyboard;
    setSelected(d);
    setPreview(null);
    setOpenDate(d);
  }
  useEffect(() => {
    if (!openDate) return;
    const frame = requestAnimationFrame(() => {
      const button = document.querySelector<HTMLElement>(
          `[data-calendar-date="${openDate}"]`,
        ),
        map = document.querySelector<HTMLElement>(".p-calendar-map-dock"),
        panel = document.querySelector<HTMLElement>(".p-day-drawer");
      if (button && map && panel) {
        const top =
          parseFloat(getComputedStyle(map).top) + map.offsetHeight + 16;
        const bottom =
          innerWidth <= 1049
            ? panel.getBoundingClientRect().top
            : innerHeight - 16;
        if (bottom > top + 50) {
          const rect = button.getBoundingClientRect();
          window.scrollBy({
            top: rect.top + rect.height / 2 - (top + bottom) / 2,
            behavior: "instant",
          });
        }
        if (focusPanel.current)
          panel
            .querySelector<HTMLElement>("h2")
            ?.focus({ preventScroll: true });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [openDate]);
  function closeDay() {
    setOpenDate(null);
    requestAnimationFrame(() =>
      document
        .querySelector<HTMLElement>(`[data-calendar-date="${selected}"]`)
        ?.focus({ preventScroll: true }),
    );
  }
  function exportDiscussions() {
    const url = URL.createObjectURL(
      new Blob([discussionBrief(plan)], { type: "text/plain;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "family-day-discussions.txt";
    a.click();
    URL.revokeObjectURL(url);
  }
  const date = preview || selected,
    day = calendarDay(plan, date, lang),
    legs = travelLegs(plan, lang);
  const t = (en: string, zh: string) => (lang === "en" ? en : zh);
  function keyDate(event: React.KeyboardEvent<HTMLButtonElement>, d: string) {
    const offset = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[
      event.key
    ];
    if (offset === undefined) return;
    event.preventDefault();
    const next = addDays(d, offset);
    if (next < START || next > END) return;
    setSelected(next);
    setPreview(null);
    document
      .querySelector<HTMLButtonElement>(
        `.p-month-day[data-calendar-date="${next}"]`,
      )
      ?.focus();
  }
  return (
    <div className="p-calendar-view">
      {openDate && (
        <DayWorkspace
          date={openDate}
          plan={plan}
          lang={lang}
          Dialog={DayDrawer}
          onDate={openDay}
          close={closeDay}
          change={change}
          onDeal={onDeal}
          saveMessage={saveMessage}
        />
      )}
      <div className="p-panel-heading">
        <div>
          <span className="p-kicker">YOUR AUTUMN / ON THE MAP</span>
          <h2>
            {t("See the days.", "看清每一天。")}{" "}
            <em>{t("Feel the journey.", "感受旅程。")}</em>
          </h2>
        </div>
        <div className="p-day-add-actions">
          <button className="p-secondary" onClick={exportDiscussions}>
            {t("Export discussions", "导出讨论")}
          </button>
          <button className="p-secondary" onClick={goSummary}>
            {t("Booking summary", "预订总览")}
          </button>
        </div>
      </div>
      <p className="p-hint">
        {t(
          "Hover or focus a day to preview the map. Click any date to open its discussion notes, hotel, transport, activities and proposed plan. Use arrow keys between days. Drag a movable stay chip to change arrival; bookings and date-specific notes never move automatically.",
          "悬停或聚焦日期预览地图，点击日期打开讨论笔记、住宿、交通、活动及建议计划。方向键切换日期，拖动草案标签更改抵达日期；预订与当日笔记不会自动移动。",
        )}
      </p>
      <section
        className="p-calendar-map-dock"
        aria-label={t("Map for highlighted day", "高亮日期地图")}
      >
        <DayMap
          countries={countries}
          plan={plan}
          active={day.cityIds}
          legs={day.legs}
          lang={lang}
        />
        <div className="p-map-readout">
          <span className="p-kicker">
            {preview ? t("PREVIEWING", "预览") : t("SELECTED DAY", "已选日期")}
          </span>
          <strong>{format(date)}</strong>
          <p data-highlighted-cities>
            {day.cityIds.map((c) => pick(cities[c].name, lang)).join(" · ") ||
              t("No mapped location yet", "暂无可定位地点")}
          </p>
          <small>
            {t(
              "Country boundaries shown. Lines are route order, not verified transport. Melbourne is outside this Europe map.",
              "显示国界，连线仅为路线顺序，非已核实交通。墨尔本不在此欧洲地图内。",
            )}
          </small>
        </div>
      </section>
      <div className="p-calendar-legend">
        <span>
          <i className="p-dot-draft" />
          {t("Movable stay", "可移动停留")}
        </span>
        <span>
          <LockKeyhole size={12} />
          {t("Agreed / booked", "商定 / 预订")}
        </span>
        <span>
          <i className="p-dot-warning" />
          {t("Overlapping stays", "停留重叠")}
        </span>
        <span>
          <Plane size={12} />
          {t("Travel leg", "交通段")}
        </span>
      </div>
      <div className="p-months">
        {([10, 11] as const).map((month) => (
          <section
            key={month}
            className="p-month"
            aria-label={month === 10 ? "October 2026" : "November 2026"}
          >
            <h3>
              {month === 10 ? t("October", "十月") : t("November", "十一月")}{" "}
              <span>2026</span>
            </h3>
            <div className="p-weekdays" aria-hidden="true">
              {(lang === "en"
                ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
                : ["一", "二", "三", "四", "五", "六", "日"]
              ).map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>
            <div className="p-month-grid">
              {monthCells(month).map((cell) => {
                if (!cell.inMonth)
                  return <div key={cell.date} className="p-month-out" />;
                if (!cell.inTrip)
                  return (
                    <div key={cell.date} className="p-month-out">
                      <span>{Number(cell.date.slice(-2))}</span>
                    </div>
                  );
                const info = calendarDay(plan, cell.date, lang),
                  fixed = [START, END, CONCERT].includes(cell.date),
                  journal = plan.journals?.[cell.date],
                  latest = journal?.versions.at(-1),
                  needsReview =
                    latest &&
                    (latest.routeContext !== dayContext(plan, cell.date) ||
                      journal?.notes.some(
                        (n) => !latest.sourceNoteIds.includes(n.id),
                      ));
                return (
                  <div
                    key={cell.date}
                    className={`p-month-cell ${date === cell.date ? "p-day-highlight" : ""} ${selected === cell.date ? "p-day-pinned" : ""} ${info.stays.length > 1 ? "p-day-overlap" : ""}`}
                    onMouseEnter={() => setPreview(cell.date)}
                    onMouseLeave={() => setPreview(null)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const s = plan.stops.find(
                        (s) => s.id === e.dataTransfer.getData("text/plain"),
                      );
                      if (s) {
                        onMove(s, cell.date);
                        setSelected(cell.date);
                        setPreview(null);
                      }
                    }}
                  >
                    <button
                      type="button"
                      className="p-month-day"
                      data-calendar-date={cell.date}
                      aria-pressed={selected === cell.date}
                      aria-expanded={openDate === cell.date}
                      aria-controls={openDate ? "p-day-panel" : undefined}
                      aria-label={`${format(cell.date)}: ${info.stays.map((s) => pick(cities[s.city].name, lang)).join(", ") || t("No overnight stay", "无过夜停留")}${info.bookings.length ? `, ${info.bookings.length} ${t("recorded items", "条记录")}` : ""}`}
                      onFocus={() => setPreview(cell.date)}
                      onBlur={() => setPreview(null)}
                      onClick={(e) => {
                        openDay(cell.date, e.detail === 0);
                      }}
                      onKeyDown={(e) => keyDate(e, cell.date)}
                    >
                      <span>{Number(cell.date.slice(-2))}</span>
                      {fixed && <LockKeyhole size={11} />}
                      <span className="p-month-city">
                        {info.stays
                          .map((s) => pick(cities[s.city].name, lang))
                          .join(" / ") || t("Open", "留白")}
                      </span>
                      {journal &&
                        (journal.notes.length > 0 ||
                          journal.draft ||
                          journal.proposedDraft) && (
                          <span className="p-calendar-note-marker">
                            {needsReview
                              ? t("Review plan", "核对计划")
                              : journal.agreedVersionId
                                ? t("Plan agreed", "计划已商定")
                                : journal.notes.length
                                  ? `${journal.notes.length} ${t("notes", "条笔记")}`
                                  : t("Draft notes", "笔记草稿")}
                          </span>
                        )}
                    </button>
                    {info.stays.map((s) => (
                      <button
                        className={`p-month-chip ${s.status === "draft" ? "" : "p-chip-locked"}`}
                        key={s.id}
                        draggable={s.status === "draft"}
                        onDragStart={(e) => {
                          e.dataTransfer.setData("text/plain", s.id);
                          e.dataTransfer.effectAllowed = "move";
                        }}
                        style={
                          {
                            "--stop-colour": cities[s.city].colour,
                          } as CSSProperties
                        }
                        title={t(
                          "Click to open this day; drag a movable chip to change arrival",
                          "点击选择此日；拖动草案标签更改抵达日期",
                        )}
                        onFocus={() => setPreview(cell.date)}
                        onBlur={() => setPreview(null)}
                        onClick={() => {
                          openDay(cell.date);
                        }}
                      >
                        {s.status !== "draft" && <LockKeyhole size={9} />}{" "}
                        {pick(cities[s.city].name, lang)}
                      </button>
                    ))}
                    {info.legs.length > 0 && (
                      <span className="p-calendar-travel">
                        <Plane size={10} />
                        {info.legs.length} {t("leg", "段")}
                      </span>
                    )}
                    {info.bookings
                      .filter((b) => b.kind !== "hotel")
                      .slice(0, 2)
                      .map((b) => (
                        <span
                          key={b.id}
                          className={`p-calendar-event ${b.status === "booked" ? "p-event-booked" : ""}`}
                        >
                          {b.kind === "concert" ? "♪ " : ""}
                          {b.title}
                        </span>
                      ))}
                    {info.bookings.filter((b) => b.kind !== "hotel").length >
                      2 && (
                      <span className="p-calendar-event">
                        +
                        {info.bookings.filter((b) => b.kind !== "hotel")
                          .length - 2}{" "}
                        {t("more", "项")}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
      <section
        className="p-day-agenda"
        aria-label={t("Highlighted day details", "高亮日期详情")}
      >
        <div className="p-panel-heading">
          <div>
            <span className="p-kicker">{t("DAY NOTES", "当日安排")}</span>
            <h3>{format(date)}</h3>
          </div>
          <CalendarDays size={22} />
        </div>
        <button className="p-primary" onClick={() => openDay(date)}>
          {t("Open day notebook", "打开每日笔记")}
        </button>
        <div aria-live="polite" className="p-day-location">
          {day.stays.length
            ? day.stays.map((s) => pick(cities[s.city].name, lang)).join(" / ")
            : t("No overnight stay assigned", "未安排过夜停留")}
        </div>
        <div className="p-day-stays">
          {day.stays.map((s) => (
            <div key={s.id}>
              <span>
                {pick(cities[s.city].name, lang)} ·{" "}
                {s.status === "draft"
                  ? t("Movable idea", "可移动草案")
                  : s.status === "booked"
                    ? t("Booked · locked", "预订 · 锁定")
                    : t("Agreed · locked", "商定 · 锁定")}
              </span>
              <button className="p-secondary" onClick={() => onEdit(s)}>
                {t("Edit stay / lock", "编辑停留 / 锁定")}
              </button>
            </div>
          ))}
        </div>
        {day.bookings.map((b) => (
          <p className="p-day-booking" key={b.id}>
            <span>{b.startTime || t("Time TBC", "时间待定")}</span>
            <strong>{b.title}</strong>
            <small>
              {b.status} · {b.from}
              {b.to ? " → " + b.to : ""}
            </small>
          </p>
        ))}
        {!day.bookings.length && (
          <p className="p-small">
            {t(
              "No reservation details recorded for this day.",
              "此日暂无预订详情记录。",
            )}
          </p>
        )}
        {day.bookings.length > 0 && (
          <button className="p-text-button" onClick={goSummary}>
            {t(
              "View / edit reservation details in Summary",
              "在总览查看 / 编辑预订",
            )}
          </button>
        )}
        {day.legs.map((l) => (
          <div className="p-day-leg" key={l.id}>
            <strong>
              {l.fromLabel} <ArrowRight size={12} /> {l.toLabel}
            </strong>
            <LegLinks leg={l} lang={lang} onDeal={onDeal} />
          </div>
        ))}
      </section>
      <section className="p-all-legs">
        <span className="p-kicker">
          {t("ONE SEARCH FOR EVERY LEG", "每段独立查询")}
        </span>
        <h2>
          {t("The connections,", "交通衔接，")}{" "}
          <em>{t("all together.", "集中一览。")}</em>
        </h2>
        <p className="p-hint">
          {t(
            "Each card has its own date-filled Ryanair search, where possible. Suggested airport gateways can be far from the city (including Pisa, Bergamo and Zurich); verify transfers and service. Rail suggestions are not flights, and links do not promise fares.",
            "每张卡片尽可能提供独立日期的瑞安查询。建议机场可能较远（包括比萨、贝加莫、苏黎世），请核对地面接驳及航线。铁路建议不等于航班，链接不保证票价。",
          )}
        </p>
        <div className="p-leg-grid">
          {legs.map((l, i) => (
            <article key={l.id} data-travel-leg={l.id}>
              <div>
                <span className="p-kicker">
                  {String(i + 1).padStart(2, "0")} /{" "}
                  {l.search.date
                    ? format(l.search.date)
                    : t("DATE TBC", "日期待定")}
                </span>
                <h3>
                  {l.fromLabel} <ArrowRight size={15} /> {l.toLabel}
                </h3>
                <small>
                  {l.recorded
                    ? t(
                        "Recorded travel item · verify its status in Summary",
                        "已记录交通项目 · 总览核对状态",
                      )
                    : t(
                        "Proposed route connection · not booked",
                        "建议路线衔接 · 未预订",
                      )}
                </small>
              </div>
              <LegLinks leg={l} lang={lang} onDeal={onDeal} />
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
function DayMap({
  countries,
  plan,
  active,
  legs,
  lang,
}: {
  countries: Countries;
  plan: Plan;
  active: string[];
  legs: ReturnType<typeof travelLegs>;
  lang: Lang;
}) {
  const projection = geoMercator()
    .center([10, 55])
    .scale(570)
    .translate([450, 350]);
  const xy = (city: string) =>
    projection(cities[city].point)!.map((n) => Math.round(n * 100) / 100);
  const all = new Set(plan.stops.map((s) => s.city));
  (plan.bookings ?? seedBookings()).forEach((b) => {
    [b.from, b.to].forEach((v) => {
      const c = cityForPlace(v);
      if (c) all.add(c);
    });
    if (b.stopCity && Object.hasOwn(cities, b.stopCity)) all.add(b.stopCity);
  });
  active.forEach((c) => all.add(c));
  const names = [...all],
    points = names.map(xy);
  const xs = points.map((p) => p[0]),
    ys = points.map((p) => p[1]);
  const x = points.length ? Math.max(0, Math.min(...xs) - 85) : 180,
    y = points.length ? Math.max(0, Math.min(...ys) - 45) : 330,
    w = points.length ? Math.max(390, Math.max(...xs) - x + 85) : 520,
    h = points.length ? Math.max(225, Math.max(...ys) - y + 50) : 360;
  const selected = new Set(active.map((c) => cities[c].country));
  return (
    <svg
      className="p-day-map"
      viewBox={`${x} ${y} ${w} ${h}`}
      role="img"
      aria-label={`${lang === "en" ? "Highlighted locations" : "高亮地点"}: ${active.map((c) => pick(cities[c].name, lang)).join(", ") || "none"}`}
    >
      <rect width="900" height="740" fill="#eae9de" />
      {countries.map((c) => (
        <path
          key={c.name + c.code}
          d={c.d}
          fill={selected.has(c.code) ? "#d6b17a" : "#f7f0df"}
          stroke="#ab9c81"
          strokeWidth=".7"
        >
          <title>{c.name}</title>
        </path>
      ))}
      {sorted(plan.stops)
        .slice(1)
        .map((s, i) => (
          <path
            key={s.id}
            d={`M${xy(sorted(plan.stops)[i].city).join(",")}L${xy(s.city).join(",")}`}
            stroke="#9e876b"
            strokeWidth="1"
            strokeDasharray="3 3"
            fill="none"
            opacity=".5"
          />
        ))}
      {legs
        .filter((l) => l.fromCity && l.toCity)
        .map((l) => (
          <path
            key={l.id}
            d={`M${xy(l.fromCity!).join(",")}L${xy(l.toCity!).join(",")}`}
            stroke="#813e2c"
            strokeWidth="2.6"
            fill="none"
            data-active-leg={l.id}
          />
        ))}
      {names
        .sort((a, b) => Number(active.includes(a)) - Number(active.includes(b)))
        .map((c) => {
          const on = active.includes(c),
            [px, py] = xy(c);
          return (
            <g
              key={c}
              transform={`translate(${px},${py})`}
              data-map-city={c}
              data-highlighted={on ? "true" : "false"}
            >
              {on && <circle r="12" fill="#a65c3b" opacity=".2" />}
              <circle
                r={on ? 6 : 3}
                fill={on ? "#813e2c" : "#786f5a"}
                stroke="#fff9ed"
                strokeWidth="1.5"
              />
              {on && (
                <text
                  x="10"
                  y="-9"
                  fontSize="11"
                  fontWeight="700"
                  fill="#613422"
                  stroke="#fff7e6"
                  strokeWidth="3"
                  paintOrder="stroke"
                >
                  {pick(cities[c].name, lang)}
                </text>
              )}
              <title>{pick(cities[c].name, lang)}</title>
            </g>
          );
        })}
    </svg>
  );
}
