"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type FormEvent,
  type CSSProperties,
} from "react";
import Link from "next/link";
import Image from "next/image";
import { geoMercator } from "d3-geo";
import {
  Leaf,
  Plus,
  LockKeyhole,
  UnlockKeyhole,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Plane,
  Download,
  Upload,
  Copy,
  Undo2,
  X,
  Check,
  GripVertical,
  CalendarDays,
  Map,
  MessagesSquare,
  ShieldCheck,
  Music2,
} from "lucide-react";
import {
  START,
  END,
  CONCERT,
  STORAGE_KEY,
  MAX_WORKSPACE_BYTES,
  cities,
  dates,
  alternatives,
  initialWorkspace,
  addDays,
  endDate,
  sorted,
  occupies,
  review,
  updateStop,
  applyAlternative,
  parseWorkspace,
  newId,
  ryanairSearch,
  makeStop,
  type Workspace,
  type Plan,
  type Stop,
  type Alternative,
  type Quote,
  type Status,
} from "../../lib/planner";
import { pick, type Lang, type Words } from "../../lib/journey";
import { toGBP, exchangeRates } from "../../lib/exchange-rates";
import "./planner.css";
import Summary from "./Summary";
import { summaryText } from "../../lib/trip-summary";
import CalendarView from "./CalendarView";
import { undoKeepingJournals } from "../../lib/day-workspace";
import { travelLegs } from "../../lib/calendar";

const formatDate = (d: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(d + "T12:00:00Z"));
const pound = (value: number) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(
    value,
  );
type Countries = { name: string; code: string; d: string }[];

function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    const previous = document.activeElement as HTMLElement | null;
    dialog?.showModal();
    return () => {
      dialog?.close();
      previous?.focus();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="p-dialog"
      aria-labelledby="p-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          const r = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          )
            close();
        }
      }}
    >
      <div className="p-dialog-heading">
        <h2 id="p-dialog-title">{title}</h2>
        <button type="button" onClick={close} aria-label="Close dialog">
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}

export default function Planner({ countries }: { countries: Countries }) {
  const [workspace, setWorkspace] = useState<Workspace>(initialWorkspace);
  const [ready, setReady] = useState(false);
  const [storageAllowed, setStorageAllowed] = useState(true);
  const [saveMessage, setSaveMessage] = useState("");
  const [history, setHistory] = useState<Workspace[]>([]);
  const [lang, setLang] = useState<Lang>("en");
  const [view, setView] = useState<
    "calendar" | "summary" | "board" | "decisions" | "alternatives" | "map"
  >("calendar");
  const [editor, setEditor] = useState<Stop | null>(null);
  const [preview, setPreview] = useState<Alternative | null>(null);
  const [deals, setDeals] = useState<{
    from: string;
    to: string;
    date: string;
  } | null>(null);
  const [transfer, setTransfer] = useState<Workspace | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    title: string;
    text: string;
    run: () => void;
  } | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const inputFile = useRef<HTMLInputElement>(null);
  const t = (en: string, zh: string) => (lang === "en" ? en : zh);
  const p = (words: Words) => pick(words, lang);
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) setWorkspace(parseWorkspace(raw));
        setSaveMessage(
          raw
            ? "Loaded from this device"
            : "Draft ready — changes save on this device",
        );
      } catch {
        setStorageAllowed(false);
        setSaveMessage(
          "Saved data could not be read. It has NOT been overwritten. Export your current work; changes are in memory only.",
        );
      }
      setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);
  const plan = workspace.plans.find((s) => s.id === workspace.activeId)!;
  const stops = sorted(plan.stops);
  const report = review(plan);
  const locked = stops.filter((s) => s.status !== "draft").length;
  function commit(next: Workspace, notice = "", recordHistory = true) {
    if (recordHistory) setHistory((h) => [...h.slice(-19), workspace]);
    setWorkspace(next);
    setError("");
    setMessage(notice);
    if (storageAllowed) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        setSaveMessage("Saved on this device");
      } catch {
        setSaveMessage(
          "Browser storage is unavailable or full. Changes are in memory only — export a backup.",
        );
      }
    }
  }
  function changePlan(next: Plan, notice = "") {
    if (
      next.decisions.length > 30 ||
      next.quotes.length > 100 ||
      next.stops.length > 80
    ) {
      setError(
        "Scenario limit reached: 30 decisions, 100 fare snapshots and 80 stays. Export a backup before starting another scenario.",
      );
      return;
    }
    commit(
      {
        ...workspace,
        plans: workspace.plans.map((s) => (s.id === plan.id ? next : s)),
      },
      notice,
    );
  }
  function undo() {
    const snapshot = history.at(-1);
    if (!snapshot) return;
    const prev = undoKeepingJournals(snapshot, workspace);
    setWorkspace(prev);
    setHistory(history.slice(0, -1));
    setMessage(
      t(
        "Last change undone. Day notebooks preserved.",
        "已撤销上一步，保留每日笔记。",
      ),
    );
    if (storageAllowed) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(prev));
        setSaveMessage("Saved on this device");
      } catch {
        setSaveMessage("Could not save. Export a backup.");
      }
    }
  }
  function safely(action: () => void) {
    try {
      action();
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to apply this change.");
    }
  }
  function move(stop: Stop, start: string) {
    safely(() =>
      changePlan(
        updateStop(plan, { ...stop, start }),
        t(
          "Stop moved. Other dates stayed unchanged; check the planning review.",
          "已移动此站，其余日期未改变，请查看检查提醒。",
        ),
      ),
    );
  }
  function openDeal(stop?: Stop) {
    if (stop) {
      const leg = travelLegs(plan, lang).find((l) => l.stopId === stop.id);
      setDeals(leg?.search || { from: "", to: "", date: stop.start });
      return;
    }
    setDeals({
      from: "STN",
      to: "LIS",
      date: "2026-10-29",
    });
  }
  function downloadFile(name: string, text: string, type: string) {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
  }
  function exportPlan() {
    downloadFile(
      "grand-tour-plans.json",
      JSON.stringify(workspace, null, 2),
      "application/json",
    );
    setMessage(
      t(
        "Backup downloaded. It includes all scenarios, notes and fare records. Share only with people you trust.",
        "备份已下载，包含所有方案、笔记与票价，请仅与信任的人分享。",
      ),
    );
  }
  function exportText() {
    downloadFile(
      "grand-tour-itinerary.txt",
      [
        plan.name,
        "Fixed: arrival 10 Oct 2026; Vienna concert 21 Oct; London to Melbourne evening 15 Nov. Arrival city, airports and times need confirming.",
        ...stops.map(
          (s) =>
            `${formatDate(s.start)} - ${formatDate(endDate(s))} | ${p(cities[s.city].name)} | ${s.nights} nights | ${s.status}\n${s.notes}`,
        ),
        "DECISIONS",
        summaryText(plan, lang),
        ...plan.decisions.map(
          (d) =>
            `${p(d.title)}: ${d.choice === null ? "Open" : p(d.options[d.choice])} (${d.agreed ? "agreed" : "discussing"})\n${d.notes}`,
        ),
        "PLANNING REVIEW",
        ...report.issues.map((i) => p(i.text)),
        "This is a plan, not a booking service. Transport schedules and attraction availability are not validated.",
      ].join("\n\n"),
      "text/plain;charset=utf-8",
    );
  }
  const tabs = [
    ["calendar", "Calendar & map", "日历与地图", CalendarDays],
    ["summary", "Summary", "总览", ShieldCheck],
    ["board", "The route", "路线", CalendarDays],
    ["alternatives", "Possibilities", "备选方案", Leaf],
    ["decisions", "Decisions", "讨论决策", MessagesSquare],
    ["map", "The atlas", "地图", Map],
  ] as const;
  return (
    <div className="planning-room" lang={lang === "en" ? "en" : "zh-CN"}>
      <a className="p-skip" href="#p-main">
        {t("Skip to planner", "跳至规划器")}
      </a>
      <header className="p-header">
        <Link className="p-brand" href="/planner">
          <span>
            <Leaf size={23} />
          </span>
          <div>
            The Grand Tour<small>THE AUTUMN PLANNING ROOM</small>
          </div>
        </Link>
        <div className="p-header-links">
          <Link href="/v2">
            {t("Travel inspiration", "旅行灵感")} <ArrowUpRight size={14} />
          </Link>
          <button onClick={() => setLang(lang === "en" ? "zh" : "en")}>
            {lang === "en" ? "中文" : "EN"}
          </button>
        </div>
      </header>
      <main id="p-main">
        <section className="p-hero">
          <div className="p-hero-inner">
            <div>
              <span className="p-eyebrow">10 OCTOBER — 15 NOVEMBER 2026</span>
              <h1>
                {t("A journey,", "一段旅程，")}
                <br />
                <em>{t("still becoming.", "慢慢成形。")}</em>
              </h1>
              <p>
                {t(
                  "A little room to dream. A clear place to decide. Shape the route together, then lock the moments that matter.",
                  "留一点空间想象，找一个地方商量。一起安排路线，再锁定重要时刻。",
                )}
              </p>
            </div>
            <div className="p-anchor-stack">
              <div>
                <CalendarDays size={19} />
                <span>
                  <small>{t("ARRIVAL / DATE FIXED", "抵达 / 日期固定")}</small>
                  <strong>10 October</strong>
                  <p>
                    {t(
                      "City, airport and time to confirm",
                      "城市、机场与时间待确认",
                    )}
                  </p>
                </span>
                <LockKeyhole size={15} />
              </div>
              <div>
                <Music2 size={19} />
                <span>
                  <small>
                    {t("VIENNA / CONCERT BOOKED", "维也纳 / 音乐会已订")}
                  </small>
                  <strong>21 October</strong>
                  <p>
                    {t(
                      "Keep the evening; venue/time to confirm",
                      "保留当晚，场馆与时间待确认",
                    )}
                  </p>
                </span>
                <LockKeyhole size={15} />
              </div>
              <div>
                <Plane size={19} />
                <span>
                  <small>
                    {t("LONDON → MELBOURNE / FIXED", "伦敦 → 墨尔本 / 固定")}
                  </small>
                  <strong>15 November</strong>
                  <p>
                    {t(
                      "Evening departure; airport/time to confirm",
                      "晚间出发，机场与时间待确认",
                    )}
                  </p>
                </span>
                <LockKeyhole size={15} />
              </div>
            </div>
          </div>
          <div className="p-hero-caption">
            Claude Monet · Autumn Effect at Argenteuil, 1873 ·{" "}
            {t("A mood, not a route stop.", "秋日意境，非行程站点。")}
          </div>
        </section>
        <div className="p-shell">
          <div className="p-intro-strip">
            <ShieldCheck size={20} />
            <p>
              {t(
                "Only the three anchors above are fixed. Every stay below starts as an idea—not a hotel or flight booking. The earlier Berlin concert remains an open family decision.",
                "仅上方三个节点固定。下方停留均从草案开始，不代表已订酒店或航班。此前柏林音乐会仍需全家确认。",
              )}
            </p>
          </div>
          {!ready ? (
            <div className="p-loading" role="status">
              {t("Opening your planning room…", "正在打开规划室……")}
            </div>
          ) : (
            <>
              <div className="p-workspace-bar">
                <div>
                  <label htmlFor="p-scenario">
                    {t("WORKING SCENARIO", "当前方案")}
                  </label>
                  <select
                    id="p-scenario"
                    value={plan.id}
                    onChange={(e) =>
                      commit({ ...workspace, activeId: e.target.value })
                    }
                  >
                    {workspace.plans.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="p-tools">
                  <button
                    onClick={() => {
                      if (workspace.plans.length >= 12) {
                        setError(
                          "Keep up to 12 scenarios; export your workspace for an archive.",
                        );
                        return;
                      }
                      const copy = {
                        ...structuredClone(plan),
                        id: newId(),
                        name: `${plan.name.slice(0, 60)} — copy`,
                      };
                      commit(
                        {
                          ...workspace,
                          activeId: copy.id,
                          plans: [...workspace.plans, copy],
                        },
                        t(
                          "A separate copy is ready to explore.",
                          "独立副本已创建，可放心探索。",
                        ),
                      );
                    }}
                  >
                    <Copy size={15} />
                    {t("Try a copy", "复制探索")}
                  </button>
                  <button onClick={undo} disabled={!history.length}>
                    <Undo2 size={15} />
                    {t("Undo", "撤销")}
                  </button>
                  <button onClick={exportPlan}>
                    <Download size={15} />
                    {t("Export", "导出")}
                  </button>
                  <button onClick={() => inputFile.current?.click()}>
                    <Upload size={15} />
                    {t("Import", "导入")}
                  </button>
                  <input
                    ref={inputFile}
                    type="file"
                    accept=".json,application/json"
                    hidden
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (!file) return;
                      try {
                        if (file.size > MAX_WORKSPACE_BYTES)
                          throw Error("Choose a file under 10 MB.");
                        setTransfer(parseWorkspace(await file.text()));
                      } catch (e) {
                        setError(
                          e instanceof Error ? e.message : "Invalid file.",
                        );
                      }
                    }}
                  />
                </div>
              </div>
              <div className="p-local-note">
                <span className={storageAllowed ? "" : "p-warning"}>
                  {saveMessage}
                </span>
                <span>
                  {t(
                    "Private to this browser · export/import to share · no live sync",
                    "仅保存在此浏览器 · 导出/导入分享 · 非实时同步",
                  )}
                </span>
              </div>
              <div className="p-status" role="status" aria-live="polite">
                {message}
              </div>
              {error && (
                <div className="p-error" role="alert">
                  {error}
                  <button
                    onClick={() => setError("")}
                    aria-label="Dismiss error"
                  >
                    <X size={15} />
                  </button>
                </div>
              )}
              <nav
                className="p-tabs"
                aria-label={t("Planner sections", "规划器区域")}
              >
                {tabs.map(([id, en, zh, Icon]) => (
                  <button
                    key={id}
                    aria-current={view === id ? "page" : undefined}
                    onClick={() => setView(id)}
                  >
                    <Icon size={17} />
                    {t(en, zh)}
                    {id === "decisions" && (
                      <span>
                        {plan.decisions.filter((d) => !d.agreed).length}
                      </span>
                    )}
                  </button>
                ))}
              </nav>
              <div
                className={`p-workbench ${view === "calendar" ? "p-calendar-workbench" : ""}`}
              >
                <section
                  className="p-main-panel"
                  aria-label={t("Active planning panel", "当前规划面板")}
                >
                  {view === "calendar" && (
                    <CalendarView
                      key={plan.id}
                      plan={plan}
                      countries={countries}
                      lang={lang}
                      onDeal={setDeals}
                      onEdit={(s) => setEditor({ ...s })}
                      onMove={move}
                      goSummary={() => setView("summary")}
                      saveMessage={saveMessage}
                      change={(next) => {
                        if (next.journals !== plan.journals)
                          commit(
                            {
                              ...workspace,
                              plans: workspace.plans.map((p) =>
                                p.id === plan.id ? next : p,
                              ),
                            },
                            "",
                            false,
                          );
                        else changePlan(next);
                      }}
                    />
                  )}
                  {view === "summary" && (
                    <Summary
                      key={plan.id}
                      plan={plan}
                      lang={lang}
                      onDeal={setDeals}
                      Dialog={Modal}
                      change={(next) =>
                        changePlan(
                          next,
                          t(
                            "Travel ledger saved on this device.",
                            "旅行总览已保存在此设备。",
                          ),
                        )
                      }
                      goRoute={() => setView("board")}
                      goDecisions={() => setView("decisions")}
                    />
                  )}
                  {view === "board" && (
                    <>
                      <div className="p-panel-heading">
                        <div>
                          <span className="p-kicker">
                            01 / {t("MAKE IT YOURS", "一起安排")}
                          </span>
                          <h2>
                            {t("The shape of", "旅程的")}{" "}
                            <em>{t("our autumn.", "秋日轮廓。")}</em>
                          </h2>
                        </div>
                        <button
                          className="p-primary"
                          onClick={() =>
                            setEditor(
                              makeStop(
                                newId(),
                                "london",
                                report.gaps[0] || START,
                                1,
                              ),
                            )
                          }
                        >
                          <Plus size={16} />
                          {t("Add a stay", "添加停留")}
                        </button>
                      </div>
                      <p className="p-hint">
                        {t(
                          "Move a stay with the arrow buttons, edit its dates, or drag a city label within the desktop calendar onto its new arrival day. Other stays do not move automatically. Date ranges are check-in to check-out.",
                          "可用箭头移动、编辑日期，或在桌面日历内拖动城市标签到新的抵达日期。其余停留不会自动移动。日期范围为入住至退房。",
                        )}
                      </p>
                      <details className="p-calendar-wrap" open>
                        <summary>
                          {t(
                            "Open the calendar · drop a stay onto its new arrival date",
                            "查看日历 · 拖到新的抵达日期",
                          )}
                        </summary>
                        <div className="p-calendar">
                          {dates.map((d) => {
                            const on = stops.filter((s) => occupies(s, d));
                            const anchor =
                              d === START || d === END || d === CONCERT;
                            return (
                              <div
                                key={d}
                                className={`p-day ${anchor ? "p-anchor-day" : ""} ${on.length > 1 ? "p-clash" : ""}`}
                                data-date={d}
                                onDragOver={(e) => e.preventDefault()}
                                onDrop={(e) => {
                                  e.preventDefault();
                                  const s = stops.find(
                                    (s) =>
                                      s.id ===
                                      e.dataTransfer.getData("text/plain"),
                                  );
                                  if (s) move(s, d);
                                }}
                              >
                                <button
                                  className="p-day-date"
                                  onClick={() =>
                                    setEditor(makeStop(newId(), "london", d, 1))
                                  }
                                  disabled={d === END}
                                  aria-label={`${t("Add stay on", "添加停留日期")} ${formatDate(d)}`}
                                >
                                  <span>{formatDate(d)}</span>
                                  {anchor && <LockKeyhole size={10} />}
                                </button>
                                {d === CONCERT && (
                                  <small className="p-day-anchor">
                                    {t("Vienna concert", "维也纳音乐会")}
                                  </small>
                                )}
                                {d === END && (
                                  <small className="p-day-anchor">
                                    {t("Melbourne flight", "墨尔本航班")}
                                  </small>
                                )}
                                {on.map((s) => (
                                  <button
                                    key={s.id}
                                    className="p-day-stop"
                                    draggable={s.status === "draft"}
                                    onDragStart={(e) => {
                                      e.dataTransfer.setData(
                                        "text/plain",
                                        s.id,
                                      );
                                      e.dataTransfer.effectAllowed = "move";
                                    }}
                                    title={
                                      s.status === "draft"
                                        ? t(
                                            "Drag to a new arrival day, or click to edit",
                                            "拖到新的抵达日，或点击编辑",
                                          )
                                        : t(
                                            "Locked; click to view",
                                            "已锁定，点击查看",
                                          )
                                    }
                                    style={
                                      {
                                        "--stop-colour": cities[s.city].colour,
                                      } as CSSProperties
                                    }
                                    onClick={() => setEditor({ ...s })}
                                  >
                                    {p(cities[s.city].name)}
                                    {s.status !== "draft" && " · 🔒"}
                                  </button>
                                ))}
                                {!on.length && d !== END && (
                                  <span className="p-day-empty">
                                    {t("Open", "留白")}
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </details>
                      <div className="p-stop-list">
                        {stops.map((s, i) => (
                          <article
                            className="p-stop"
                            key={s.id}
                            draggable={s.status === "draft"}
                            onDragStart={(e) =>
                              e.dataTransfer.setData("text/plain", s.id)
                            }
                            style={
                              {
                                "--stop-colour": cities[s.city].colour,
                              } as CSSProperties
                            }
                            data-stop-id={s.id}
                          >
                            <div className="p-stop-number">
                              {s.status === "draft" ? (
                                <GripVertical size={16} />
                              ) : (
                                <LockKeyhole size={16} />
                              )}
                              <span>{String(i + 1).padStart(2, "0")}</span>
                            </div>
                            <div className="p-stop-body">
                              <div className="p-stop-top">
                                <span className="p-stop-dates">
                                  {formatDate(s.start)} —{" "}
                                  {formatDate(endDate(s))}
                                </span>
                                <span className={`p-badge p-${s.status}`}>
                                  {s.status === "draft"
                                    ? t("Idea", "草案")
                                    : s.status === "agreed"
                                      ? t("Agreed · locked", "已商定 · 锁定")
                                      : t("Booked · locked", "已预订 · 锁定")}
                                </span>
                              </div>
                              <h3>
                                {p(cities[s.city].name)}{" "}
                                <small>
                                  {s.nights} {t("nights", "晚")}
                                </small>
                              </h3>
                              <p>{p(cities[s.city].ideas)}</p>
                              {s.notes && (
                                <p className="p-stop-notes">{s.notes}</p>
                              )}
                              <div className="p-stop-actions">
                                <button
                                  aria-label={`${t("Move", "移动")} ${p(cities[s.city].name)} ${t("one day earlier", "提前一天")}`}
                                  disabled={
                                    s.status !== "draft" || s.start === START
                                  }
                                  onClick={() => move(s, addDays(s.start, -1))}
                                >
                                  <ArrowLeft size={14} />
                                  <span>{t("Earlier", "提前")}</span>
                                </button>
                                <button
                                  aria-label={`${t("Move", "移动")} ${p(cities[s.city].name)} ${t("one day later", "延后一天")}`}
                                  disabled={
                                    s.status !== "draft" || endDate(s) === END
                                  }
                                  onClick={() => move(s, addDays(s.start, 1))}
                                >
                                  <span>{t("Later", "延后")}</span>
                                  <ArrowRight size={14} />
                                </button>
                                <button onClick={() => setEditor({ ...s })}>
                                  {t("Edit / lock", "编辑 / 锁定")}
                                </button>
                                <button onClick={() => openDeal(s)}>
                                  <Plane size={14} />
                                  {t("Flights here", "抵达航班")}
                                </button>
                              </div>
                            </div>
                          </article>
                        ))}
                      </div>
                      {!stops.length && (
                        <p>
                          {t(
                            "A blank page. Add your first stay; the fixed anchors remain above.",
                            "空白画布：添加第一站，上方固定节点仍保留。",
                          )}
                        </p>
                      )}
                      <button className="p-text-button" onClick={exportText}>
                        <Download size={15} />
                        {t("Download a readable itinerary", "下载可读行程")}
                      </button>
                    </>
                  )}
                  {view === "alternatives" && (
                    <>
                      <div className="p-panel-heading">
                        <div>
                          <span className="p-kicker">
                            02 / {t("TRY ANOTHER CHAPTER", "试试另一章")}
                          </span>
                          <h2>
                            {t("What if", "如果")}{" "}
                            <em>{t("we went here?", "去这里呢？")}</em>
                          </h2>
                        </div>
                      </div>
                      <p className="p-hint">
                        {t(
                          "Preview the exact date window before replacing draft stays. Locked stays are protected. Make a copy first if you want to compare both versions.",
                          "替换草案前先预览具体日期范围。锁定停留受保护。若想比较两版，请先复制方案。",
                        )}
                      </p>
                      <div className="p-alternatives">
                        {alternatives.map((a) => (
                          <article key={a.id} className="p-option">
                            <div className="p-option-photo">
                              <Image
                                src={`/images/${a.image}.jpg`}
                                alt={p(a.alt)}
                                width={800}
                                height={550}
                                sizes="(max-width:600px) 90vw, 420px"
                              />
                            </div>
                            <div>
                              <span className="p-kicker">
                                {formatDate(a.start)} — {formatDate(a.end)}
                              </span>
                              <h3>{p(a.title)}</h3>
                              <strong>{p(a.subtitle)}</strong>
                              <p>{p(a.tradeoff)}</p>
                              <button
                                className="p-secondary"
                                onClick={() => setPreview(a)}
                              >
                                {t("Preview this alternative", "预览此方案")}{" "}
                                <ArrowUpRight size={15} />
                              </button>
                            </div>
                          </article>
                        ))}
                      </div>
                    </>
                  )}
                  {view === "decisions" && (
                    <>
                      <div className="p-panel-heading">
                        <div>
                          <span className="p-kicker">
                            03 / {t("THE FAMILY CONVERSATION", "全家商量")}
                          </span>
                          <h2>
                            {t("Decide together.", "一起决定。")}
                            <br />
                            <em>{t("Nothing assumed.", "不擅自定案。")}</em>
                          </h2>
                        </div>
                        <button
                          className="p-secondary"
                          onClick={() =>
                            changePlan({
                              ...plan,
                              decisions: [
                                ...plan.decisions,
                                {
                                  id: newId(),
                                  title: [
                                    "New family decision",
                                    "新的家庭决策",
                                  ],
                                  options: [
                                    ["Option A", "选项 A"],
                                    ["Option B", "选项 B"],
                                  ],
                                  choice: null,
                                  agreed: false,
                                  notes: "",
                                },
                              ],
                            })
                          }
                        >
                          <Plus size={15} />
                          {t("Add decision", "添加决策")}
                        </button>
                      </div>
                      <p className="p-hint">
                        {t(
                          "A decision records the conversation; it does not change dates or cancel tickets. Apply an alternative or edit stays to match your choice.",
                          "决策记录讨论，不改变日期或取消票务。请另行应用备选方案或编辑停留，使路线与选择一致。",
                        )}
                      </p>
                      <div className="p-decision-list">
                        {plan.decisions.map((d, i) => (
                          <article className="p-decision" key={d.id}>
                            <div className="p-decision-head">
                              <span>0{i + 1}</span>
                              <span
                                className={`p-badge ${d.agreed ? "p-agreed" : "p-draft"}`}
                              >
                                {d.agreed
                                  ? t("Agreed", "已商定")
                                  : t("To discuss", "待讨论")}
                              </span>
                            </div>
                            <label
                              className="p-field-label"
                              htmlFor={`title-${d.id}`}
                            >
                              {t("Decision", "决策")}
                            </label>
                            <input
                              id={`title-${d.id}`}
                              className="p-decision-title"
                              maxLength={500}
                              disabled={d.agreed}
                              value={p(d.title)}
                              onChange={(e) =>
                                changePlan({
                                  ...plan,
                                  decisions: plan.decisions.map((x) =>
                                    x.id === d.id
                                      ? {
                                          ...x,
                                          title:
                                            lang === "en"
                                              ? [e.target.value, x.title[1]]
                                              : [x.title[0], e.target.value],
                                        }
                                      : x,
                                  ),
                                })
                              }
                            />
                            <div className="p-decision-options">
                              {d.options.map((o, oi) => (
                                <label key={oi}>
                                  <input
                                    type="radio"
                                    name={`decision-${d.id}`}
                                    checked={d.choice === oi}
                                    disabled={d.agreed}
                                    onChange={() =>
                                      changePlan({
                                        ...plan,
                                        decisions: plan.decisions.map((x) =>
                                          x.id === d.id
                                            ? { ...x, choice: oi }
                                            : x,
                                        ),
                                      })
                                    }
                                  />
                                  <span>{p(o)}</span>
                                </label>
                              ))}
                            </div>
                            <details>
                              <summary>
                                {t("Edit option wording", "编辑选项文字")}
                              </summary>
                              {d.options.map((o, oi) => (
                                <label className="p-field-label" key={oi}>
                                  {t("Option", "选项")} {oi + 1}
                                  <input
                                    value={p(o)}
                                    maxLength={500}
                                    disabled={d.agreed}
                                    onChange={(e) =>
                                      changePlan({
                                        ...plan,
                                        decisions: plan.decisions.map((x) =>
                                          x.id === d.id
                                            ? {
                                                ...x,
                                                options: x.options.map(
                                                  (v, j) =>
                                                    j === oi
                                                      ? lang === "en"
                                                        ? [e.target.value, v[1]]
                                                        : [v[0], e.target.value]
                                                      : v,
                                                ),
                                              }
                                            : x,
                                        ),
                                      })
                                    }
                                  />
                                </label>
                              ))}
                            </details>
                            <label className="p-field-label">
                              {t("Discussion notes", "讨论笔记")}
                              <textarea
                                value={d.notes}
                                maxLength={5000}
                                rows={3}
                                disabled={d.agreed}
                                onChange={(e) =>
                                  changePlan({
                                    ...plan,
                                    decisions: plan.decisions.map((x) =>
                                      x.id === d.id
                                        ? { ...x, notes: e.target.value }
                                        : x,
                                    ),
                                  })
                                }
                              />
                            </label>
                            <button
                              className="p-secondary"
                              disabled={!d.agreed && d.choice === null}
                              onClick={() => {
                                if (d.agreed)
                                  setConfirmAction({
                                    title: t(
                                      "Reopen this decision?",
                                      "重新讨论此决策？",
                                    ),
                                    text: t(
                                      "The agreed answer will become editable again. No booking changes.",
                                      "已商定答案将重新可编辑，不改变任何预订。",
                                    ),
                                    run: () =>
                                      changePlan({
                                        ...plan,
                                        decisions: plan.decisions.map((x) =>
                                          x.id === d.id
                                            ? { ...x, agreed: false }
                                            : x,
                                        ),
                                      }),
                                  });
                                else
                                  changePlan(
                                    {
                                      ...plan,
                                      decisions: plan.decisions.map((x) =>
                                        x.id === d.id
                                          ? { ...x, agreed: true }
                                          : x,
                                      ),
                                    },
                                    t(
                                      "Decision recorded as agreed. Update the route separately if needed.",
                                      "已记录为商定；如有需要，请另行调整路线。",
                                    ),
                                  );
                              }}
                            >
                              {d.agreed ? (
                                <UnlockKeyhole size={15} />
                              ) : (
                                <Check size={15} />
                              )}{" "}
                              {d.agreed
                                ? t("Reopen discussion", "重新讨论")
                                : t("Agreed in discussion", "讨论后确认")}
                            </button>
                          </article>
                        ))}
                      </div>
                    </>
                  )}
                  {view === "map" && (
                    <>
                      <div className="p-panel-heading">
                        <div>
                          <span className="p-kicker">
                            04 / {t("SEE THE CONNECTIONS", "看清连接")}
                          </span>
                          <h2>
                            {t("A wider", "更广阔的")}{" "}
                            <em>{t("perspective.", "视野。")}</em>
                          </h2>
                        </div>
                      </div>
                      <RouteMap
                        countries={countries}
                        stops={stops}
                        lang={lang}
                      />
                      <p className="p-hint">
                        {t(
                          "Natural Earth country boundaries. Numbers follow the dated stay list. Lines show order, not actual flight or rail paths. The planner does not verify that transport exists.",
                          "Natural Earth 国界。数字按停留日期排序，连线仅示顺序，非真实航线或铁路线；不验证交通是否存在。",
                        )}
                      </p>
                      <ol className="p-map-legend">
                        {stops.map((s, i) => (
                          <li key={s.id}>
                            <span>{i + 1}</span>
                            {p(cities[s.city].name)}
                            <small>{formatDate(s.start)}</small>
                          </li>
                        ))}
                      </ol>
                    </>
                  )}
                </section>
                <aside className="p-sidebar">
                  <section className="p-summary-card">
                    <span className="p-kicker">
                      {t("THE PLAN AT A GLANCE", "方案概览")}
                    </span>
                    <label htmlFor="p-name">
                      {t("Scenario name", "方案名称")}
                    </label>
                    <input
                      id="p-name"
                      value={plan.name}
                      maxLength={80}
                      onChange={(e) =>
                        changePlan({ ...plan, name: e.target.value })
                      }
                    />
                    <div className="p-counts">
                      <div>
                        <strong>
                          {report.covered}
                          <small>/36</small>
                        </strong>
                        <span>{t("nights assigned", "晚已安排")}</span>
                      </div>
                      <div>
                        <strong>{locked}</strong>
                        <span>{t("stays locked", "站已锁定")}</span>
                      </div>
                    </div>
                    <div className="p-progress" aria-hidden="true">
                      <span
                        style={{ width: `${(report.covered / 36) * 100}%` }}
                      />
                    </div>
                    <button className="p-primary" onClick={() => openDeal()}>
                      <Plane size={16} />
                      {t("Look for Ryanair deals", "查找瑞安优惠")}
                    </button>
                    <p>
                      {t(
                        "On request: date-filled searches and your saved fare cards. No automatic live-price feed.",
                        "按需：带日期的查询链接与保存票价卡，无自动实时票价源。",
                      )}
                    </p>
                  </section>
                  <section className="p-review">
                    <span className="p-kicker">
                      {t("BEFORE WE BOOK", "预订前检查")}
                    </span>
                    <h3>{t("A little reality check.", "先检查一下。")}</h3>
                    {report.issues.map((item, i) => (
                      <div
                        key={i}
                        className={`p-review-item ${item.level === "error" ? "p-review-error" : ""}`}
                      >
                        <span>{item.level === "error" ? "!" : "·"}</span>
                        <p>{p(item.text)}</p>
                      </div>
                    ))}
                    {!report.issues.length && (
                      <p>
                        {t(
                          "No date conflicts detected. Still check transport, entry rules and opening times.",
                          "未发现日期冲突，仍需核对交通、入境规则及开放时间。",
                        )}
                      </p>
                    )}
                    <p className="p-small">
                      {t(
                        "Same-day transfers and travel duration are not checked. Keep the Vienna and Melbourne buffers generous.",
                        "不检查同日换乘与交通时长，请为维也纳及墨尔本航班留足缓冲。",
                      )}
                    </p>
                  </section>
                  <section className="p-saving">
                    <LockKeyhole size={20} />
                    <h3>
                      {t("What does “locked” mean?", "“锁定”是什么意思？")}
                    </h3>
                    <p>
                      {t(
                        "Agreed = settled in conversation. Booked = you have actually booked it. Both protect dates until explicitly unlocked. Neither button buys, changes or cancels anything.",
                        "商定＝讨论后定案；预订＝您已实际订好。两者均保护日期，需明确解锁才可修改。按钮不会购买、修改或取消任何预订。",
                      )}
                    </p>
                  </section>
                </aside>
              </div>
            </>
          )}
        </div>
      </main>
      <footer className="p-footer">
        <span>
          The Grand Tour ·{" "}
          {t("Made to decide together.", "一起商量，一起出发。")}
        </span>
        <Link href="/v2/credits">
          {t("Art, maps & research sources", "艺术、地图与资料来源")}
        </Link>
        <p>
          {t(
            "No accounts, booking service or live sync. Planner notes stay in browser storage unless you export them. Avoid passport details, payment details and booking reference codes.",
            "无账户、预订服务或实时同步。笔记保存在浏览器，除非主动导出。请勿填写护照、支付资料或预订编号。",
          )}
        </p>
      </footer>
      {editor && (
        <StopEditor
          key={editor.id + editor.status}
          stop={editor}
          existing={plan.stops.some((s) => s.id === editor.id)}
          lang={lang}
          close={() => setEditor(null)}
          save={(next) =>
            safely(() => {
              changePlan(
                updateStop(plan, next),
                t(
                  "Stay saved. Check any new clashes or gaps.",
                  "停留已保存，请检查新增冲突或留白。",
                ),
              );
              setEditor(null);
            })
          }
          unlock={() => {
            setEditor(null);
            setConfirmAction({
              title: t("Unlock this stay?", "解锁此停留？"),
              text: t(
                "This removes the planning lock only. Any actual booking remains unchanged.",
                "仅解除规划锁定，实际预订不变。",
              ),
              run: () => {
                const next = { ...editor, status: "draft" as Status };
                changePlan(updateStop(plan, next));
                setEditor(next);
              },
            });
          }}
          remove={() => {
            setEditor(null);
            setConfirmAction({
              title: t("Remove this draft stay?", "移除此草案停留？"),
              text: t(
                "Only the draft card is removed. You can undo this change.",
                "仅移除草案卡片，可撤销。",
              ),
              run: () =>
                changePlan({
                  ...plan,
                  stops: plan.stops.filter((s) => s.id !== editor.id),
                }),
            });
          }}
        />
      )}
      {preview && (
        <Modal title={p(preview.title)} close={() => setPreview(null)}>
          <p className="p-modal-lead">{p(preview.tradeoff)}</p>
          <div className="p-preview-window">
            {formatDate(preview.start)} — {formatDate(preview.end)}
            <small>
              {t("Only this date window is replaced", "仅替换此日期范围")}
            </small>
          </div>
          <h3>{t("These stays would be replaced", "将替换这些停留")}</h3>
          <ul className="p-preview-list">
            {stops
              .filter(
                (s) => s.start < preview.end && endDate(s) > preview.start,
              )
              .map((s) => (
                <li key={s.id}>
                  {p(cities[s.city].name)}{" "}
                  <span>
                    {formatDate(s.start)} · {s.status}
                  </span>
                </li>
              ))}
          </ul>
          <h3>{t("New draft stays", "新的草案停留")}</h3>
          <ul className="p-preview-list">
            {preview.stops.map((s, i) => (
              <li key={i}>
                {p(cities[s.city].name)}
                <span>
                  {s.nights} {t("nights", "晚")}
                </span>
              </li>
            ))}
          </ul>
          <p className="p-small">
            {t(
              "Agreed/booked stays and stays crossing the window will block replacement. No truncation, cancellation or automatic booking.",
              "已商定/预订停留或跨越此窗口的停留将阻止替换，不截断、不取消、不自动预订。",
            )}
          </p>
          <button
            className="p-primary"
            onClick={() =>
              safely(() => {
                changePlan(
                  applyAlternative(plan, preview),
                  t(
                    "Alternative applied as draft stays. Decisions remain separate.",
                    "已应用为草案停留，讨论决策保持独立。",
                  ),
                );
                setPreview(null);
              })
            }
          >
            {t("Replace draft stays", "替换草案停留")}
          </button>
          {error && (
            <p role="alert" className="p-inline-error">
              {error}
            </p>
          )}
        </Modal>
      )}
      {deals && (
        <Deals
          initial={deals}
          quotes={plan.quotes}
          lang={lang}
          close={() => setDeals(null)}
          save={(q) =>
            changePlan(
              { ...plan, quotes: [...plan.quotes, q] },
              t(
                "Fare saved as a snapshot—not a booking.",
                "票价已存为快照，并非预订。",
              ),
            )
          }
        />
      )}
      {confirmAction && (
        <Modal title={confirmAction.title} close={() => setConfirmAction(null)}>
          <p className="p-modal-lead">{confirmAction.text}</p>
          <div className="p-form-actions">
            <button
              className="p-secondary"
              onClick={() => setConfirmAction(null)}
            >
              {t("Keep as is", "保持现状")}
            </button>
            <button
              className="p-primary"
              onClick={() => {
                confirmAction.run();
                setConfirmAction(null);
              }}
            >
              {t("Confirm change", "确认更改")}
            </button>
          </div>
        </Modal>
      )}
      {transfer && (
        <Modal
          title={t("Import a family workspace", "导入家庭规划")}
          close={() => setTransfer(null)}
        >
          <p className="p-modal-lead">
            {t(
              "This adds the imported scenarios as separate copies. Your existing scenarios and locks stay untouched. Imported notes are not uploaded to a server.",
              "导入方案会添加为独立副本，现有方案与锁定不变，笔记不会上传到服务器。",
            )}
          </p>
          <ul className="p-preview-list">
            {transfer.plans.map((s) => (
              <li key={s.id}>
                {s.name}
                <span>
                  {s.stops.length} {t("stays", "站")}
                </span>
              </li>
            ))}
          </ul>
          <button
            className="p-primary"
            onClick={() => {
              if (workspace.plans.length + transfer.plans.length > 12) {
                setError(
                  "Import would exceed 12 scenarios. Nothing has changed.",
                );
                return;
              }
              const imported = transfer.plans.map((s) => ({
                ...s,
                id: newId(),
                name: (s.name + " (imported)").slice(0, 80),
              }));
              commit(
                {
                  ...workspace,
                  plans: [...workspace.plans, ...imported],
                  activeId: imported[0].id,
                },
                t("Imported as separate copies.", "已导入为独立副本。"),
              );
              setTransfer(null);
            }}
          >
            {t("Add imported copies", "添加导入副本")}
          </button>
          {error && (
            <p className="p-inline-error" role="alert">
              {error}
            </p>
          )}
        </Modal>
      )}
    </div>
  );
}

function StopEditor({
  stop,
  existing,
  lang,
  close,
  save,
  unlock,
  remove,
}: {
  stop: Stop;
  existing: boolean;
  lang: Lang;
  close: () => void;
  save: (stop: Stop) => void;
  unlock: () => void;
  remove: () => void;
}) {
  const [draft, setDraft] = useState(stop);
  const [localError, setLocalError] = useState("");
  const locked = stop.status !== "draft";
  const t = (en: string, zh: string) => (lang === "en" ? en : zh);
  function submit(e: FormEvent) {
    e.preventDefault();
    if (
      !draft.start ||
      draft.nights < 1 ||
      !Number.isInteger(draft.nights) ||
      draft.start < START ||
      endDate(draft) > END
    ) {
      setLocalError(
        t(
          "Keep all overnight dates within 10 October–15 November.",
          "所有住宿日期需在10月10日至11月15日内。",
        ),
      );
      return;
    }
    save(draft);
  }
  return (
    <Modal
      title={
        existing
          ? t("Shape this stay", "安排此站")
          : t("A new chapter", "添加一站")
      }
      close={close}
    >
      <form onSubmit={submit}>
        <div className="p-form-grid">
          <label>
            {t("Destination", "目的地")}
            <select
              value={draft.city}
              disabled={locked}
              onChange={(e) => setDraft({ ...draft, city: e.target.value })}
            >
              {Object.entries(cities).map(([id, c]) => (
                <option key={id} value={id}>
                  {pick(c.name, lang)}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t("Arrival date", "抵达日期")}
            <input
              type="date"
              value={draft.start}
              min={START}
              max="2026-11-14"
              required
              disabled={locked}
              onChange={(e) => setDraft({ ...draft, start: e.target.value })}
            />
          </label>
          <label>
            {t("Nights", "晚数")}
            <input
              type="number"
              min={1}
              max={36}
              step={1}
              required
              value={draft.nights}
              disabled={locked}
              onChange={(e) =>
                setDraft({ ...draft, nights: Number(e.target.value) })
              }
            />
          </label>
          <label>
            {t("Planning status", "规划状态")}
            <select
              value={draft.status}
              disabled={locked}
              onChange={(e) =>
                setDraft({ ...draft, status: e.target.value as Status })
              }
            >
              <option value="draft">
                {t("Idea · movable", "草案 · 可移动")}
              </option>
              <option value="agreed">
                {t("Agreed in discussion · lock", "讨论已确认 · 锁定")}
              </option>
              <option value="booked">
                {t("Actually booked · lock", "实际已预订 · 锁定")}
              </option>
            </select>
          </label>
        </div>
        <label className="p-field-label">
          {t("Notes / what has been confirmed?", "笔记 / 已确认什么？")}
          <textarea
            rows={4}
            maxLength={5000}
            value={draft.notes}
            onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
            placeholder={t(
              "e.g. hotel agreed together, train still to book. No passport or booking reference codes.",
              "例如：酒店已商定，火车待订。勿填写护照或预订编号。",
            )}
          />
        </label>
        <p className="p-small">
          {locked
            ? t(
                "Dates are locked. Notes can be updated. Unlock explicitly to move or remove this stay; this will not cancel a real booking.",
                "日期已锁定，可更新笔记。移动或移除前需明确解锁，不会取消实际预订。",
              )
            : t(
                "Agreed and booked both lock dates. Mark booked only when a real booking exists; this app cannot make bookings.",
                "商定与预订均锁定日期。只有实际订好才标为预订，本应用不能下单。",
              )}
        </p>
        {localError && (
          <p role="alert" className="p-inline-error">
            {localError}
          </p>
        )}
        <div className="p-form-actions">
          {locked ? (
            <button type="button" className="p-secondary" onClick={unlock}>
              <UnlockKeyhole size={15} />
              {t("Unlock to edit dates", "解锁日期")}
            </button>
          ) : existing ? (
            <button type="button" className="p-text-button" onClick={remove}>
              {t("Remove draft stay", "移除草案")}
            </button>
          ) : null}
          <button type="submit" className="p-primary">
            {t("Save stay", "保存停留")}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function Deals({
  initial,
  quotes,
  lang,
  close,
  save,
}: {
  initial: { from: string; to: string; date: string };
  quotes: Quote[];
  lang: Lang;
  close: () => void;
  save: (q: Quote) => void;
}) {
  const [route, setRoute] = useState(initial);
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState<Quote["currency"]>("GBP");
  const [number, setNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [saved, setSaved] = useState(false);
  const t = (en: string, zh: string) => (lang === "en" ? en : zh);
  const url = ryanairSearch(route.from, route.to, route.date);
  const matches = quotes.filter(
    (q) => q.from === route.from && q.to === route.to && q.date === route.date,
  );
  function submit(e: FormEvent) {
    e.preventDefault();
    if (
      !url ||
      !Number.isFinite(Number(price)) ||
      Number(price) <= 0 ||
      Number(price) > 10000000
    )
      return;
    save({
      ...route,
      id: newId(),
      price: Number(price),
      currency,
      number,
      notes,
      checkedAt: new Date().toISOString(),
      source: "manual",
    });
    setSaved(true);
    setPrice("");
  }
  return (
    <Modal
      title={t("Look for Ryanair deals", "查找瑞安航空优惠")}
      close={close}
    >
      <p className="p-modal-lead">
        {t(
          "Live fares are not connected to this app. Open a date-filled Ryanair search, then optionally save the fare you find. A search link does not mean that route operates.",
          "本应用未连接实时票价。可打开已填写日期的瑞安查询，再保存查到的票价。生成链接不代表该航线一定运营。",
        )}
      </p>
      <div className="p-form-grid">
        <label>
          {t("From airport (IATA)", "出发机场代码")}
          <input
            list="p-airports"
            maxLength={3}
            value={route.from}
            onChange={(e) => {
              setRoute({ ...route, from: e.target.value.toUpperCase().trim() });
              setSaved(false);
            }}
          />
        </label>
        <label>
          {t("To airport (IATA)", "抵达机场代码")}
          <input
            list="p-airports"
            maxLength={3}
            value={route.to}
            onChange={(e) => {
              setRoute({ ...route, to: e.target.value.toUpperCase().trim() });
              setSaved(false);
            }}
          />
        </label>
        <label>
          {t("Departure date", "出发日期")}
          <input
            type="date"
            value={route.date}
            min={START}
            max={END}
            onChange={(e) => {
              setRoute({ ...route, date: e.target.value });
              setSaved(false);
            }}
          />
        </label>
        <div className="p-passengers">
          <strong>2</strong>
          <span>{t("adults · one-way search", "成人 · 单程查询")}</span>
        </div>
      </div>
      <datalist id="p-airports">
        {[...new Set(Object.values(cities).flatMap((c) => c.airports))].map(
          (code) => (
            <option key={code} value={code}>
              {Object.values(cities)
                .filter((c) => c.airports.includes(code))
                .map((c) => pick(c.name, lang))
                .join(" / ")}
            </option>
          ),
        )}
      </datalist>
      {url ? (
        <>
          <a
            className="p-primary p-search-link"
            href={url}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Plane size={16} />
            {t("Search Ryanair", "查询瑞安")} · {route.from} → {route.to} ·{" "}
            {formatDate(route.date)} <ArrowUpRight size={15} />
          </a>
          <div className="p-nearby">
            {[-1, 1].map((offset) => {
              const date = addDays(route.date, offset);
              const link = ryanairSearch(route.from, route.to, date);
              return link ? (
                <a key={offset} href={link} target="_blank" rel="noopener noreferrer">
                  {offset < 0 ? "−1" : "+1"} {t("day", "天")} ·{" "}
                  {formatDate(date)} <ArrowUpRight size={12} />
                </a>
              ) : null;
            })}
          </div>
        </>
      ) : (
        <p className="p-inline-error" role="alert">
          {t(
            "Choose two different three-letter airport codes and a date within the trip.",
            "请选择两个不同的三字母机场代码及行程内日期。",
          )}
        </p>
      )}
      <a
        className="p-text-button"
        href="https://www.ryanair.com/gb/en/lp/promotion/flash-sale"
        target="_blank"
        rel="noopener noreferrer"
      >
        {t("Open Ryanair flash sale", "打开瑞安限时优惠")}{" "}
        <ArrowUpRight size={14} />
      </a>
      <p className="p-small">
        {t(
          "The sale page may not retain your dates. Check its current terms. For Tromsø/Lofoten and other unserved routes, try another airline; no fare is inferred here. Airports outside the city can add hours.",
          "促销页面可能不保留日期，请核对当前条款。特罗姆瑟/罗弗敦及未服务航线请查其他航空公司，此处不推测票价。远郊机场可能增加数小时接驳。",
        )}
      </p>
      <div className="p-fare-heading">
        <h3>{t("Your fare notebook", "您的票价手记")}</h3>
        <span>
          {matches.length} {t("matching snapshots", "条匹配快照")}
        </span>
      </div>
      {matches.map((q) => (
        <article className="p-fare" key={q.id}>
          <div>
            <span className="p-badge p-draft">
              {q.source === "research"
                ? t("Historical research · not live", "历史查询 · 非实时")
                : t("Manually entered · not verified", "手动记录 · 未核验")}
            </span>
            <strong>
              {q.currency === "GBP" ? "" : "≈ "}
              {pound(toGBP(q.price, q.currency))}
              <small>{t("per adult", "每成人")}</small>
            </strong>
            <p>
              {q.number || t("Flight number not recorded", "未记录航班号")} ·{" "}
              {q.currency} {q.price.toLocaleString("en-GB")}
            </p>
            <small>
              {t("Recorded", "记录于")} {q.checkedAt.slice(0, 10)} ·{" "}
              {route.from} → {route.to} · {formatDate(q.date)}
            </small>
            {q.notes && <p>{q.notes}</p>}
          </div>
        </article>
      ))}
      {!matches.length && (
        <div className="p-no-fares">
          {t(
            "No saved fare for these exact airports and date. Search above; there is no invented “from” price.",
            "此机场和日期暂无票价记录。请用上方链接查询，不虚构起价。",
          )}
        </div>
      )}
      <p className="p-small">
        {t(
          `GBP conversions use the fixed ECB ${exchangeRates.rateDate} snapshot (checked 10 Sep 2026), not today’s live rate. Bags, seats, payment and FX fees are extra.`,
          `英镑换算采用欧洲央行 ${exchangeRates.rateDate} 固定快照（2026年9月10日核对），非今日实时汇率。行李、选座、支付与换汇费用另计。`,
        )}
      </p>
      <details className="p-add-fare">
        <summary>{t("Save a fare I found", "保存我查到的票价")}</summary>
        <form onSubmit={submit}>
          <div className="p-form-grid">
            <label>
              {t("Price per adult", "每成人票价")}
              <input
                type="number"
                min="0.01"
                max="10000000"
                step="0.01"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </label>
            <label>
              {t("Quoted currency", "报价币种")}
              <select
                value={currency}
                onChange={(e) =>
                  setCurrency(e.target.value as Quote["currency"])
                }
              >
                <option>GBP</option>
                <option>EUR</option>
                <option>HUF</option>
              </select>
            </label>
            <label>
              {t("Flight number (optional)", "航班号（可选）")}
              <input
                value={number}
                maxLength={80}
                onChange={(e) => setNumber(e.target.value)}
              />
            </label>
          </div>
          <label className="p-field-label">
            {t("Fare includes / notes", "包含内容 / 备注")}
            <textarea
              rows={2}
              maxLength={2000}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </label>
          <button
            className="p-primary"
            disabled={!url || quotes.length >= 100}
            type="submit"
          >
            {t("Save fare snapshot", "保存票价快照")}
          </button>
          {quotes.length >= 100 && (
            <p className="p-small">
              {t(
                "This scenario has reached its 100-snapshot limit. Export a backup before starting another scenario.",
                "此方案已达100条票价快照上限，请导出备份后创建新方案。",
              )}
            </p>
          )}
          {saved && (
            <p role="status">
              {t(
                "Saved to this scenario. No booking has been made.",
                "已保存到此方案，未产生任何预订。",
              )}
            </p>
          )}
        </form>
      </details>
    </Modal>
  );
}

function RouteMap({
  countries,
  stops,
  lang,
}: {
  countries: Countries;
  stops: Stop[];
  lang: Lang;
}) {
  const projection = geoMercator()
    .center([10, 55])
    .scale(570)
    .translate([450, 350]);
  const xy = (s: Stop) =>
    projection(cities[s.city].point)!.map((n) => Math.round(n * 100) / 100);
  const points = stops.map(xy);
  const selected = new Set(stops.map((s) => cities[s.city].country));
  return (
    <svg
      className="p-map"
      viewBox="0 0 900 740"
      role="img"
      aria-label={
        lang === "en"
          ? "Europe with country boundaries and the current route"
          : "带国界与当前路线的欧洲地图"
      }
    >
      <rect width="900" height="740" fill="#f4ecdc" />
      {countries.map((c) => (
        <path
          key={c.name + c.code}
          d={c.d}
          fill={selected.has(c.code) ? "#dcb681" : "#e4dccb"}
          stroke="#a7987f"
          strokeWidth="1"
        >
          <title>{c.name}</title>
        </path>
      ))}
      {points.slice(1).map((point, i) => (
        <path
          key={i}
          d={`M${points[i].join(",")} L${point.join(",")}`}
          fill="none"
          stroke="#704232"
          strokeWidth="2"
          strokeDasharray="5 4"
        />
      ))}
      {stops.map((s, i) => (
        <g key={s.id} transform={`translate(${points[i].join(",")})`}>
          <circle
            r="11"
            fill={cities[s.city].colour}
            stroke="#fff9ec"
            strokeWidth="2"
          />
          <text
            textAnchor="middle"
            dy="4"
            fontSize="10"
            fill="white"
            fontWeight="700"
          >
            {i + 1}
          </text>
          <title>
            {pick(cities[s.city].name, lang)} · {formatDate(s.start)}
          </title>
        </g>
      ))}
    </svg>
  );
}
