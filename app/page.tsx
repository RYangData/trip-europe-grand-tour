"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  CalendarDays,
  Check,
  CheckCheck,
  ChevronDown,
  Coffee,
  Compass,
  Download,
  Heart,
  MapPin,
  Menu,
  Mountain,
  Music2,
  NotebookPen,
  Plane,
  ShieldCheck,
  Sparkles,
  TrainFront,
  X,
} from "lucide-react";
import {
  buildDays,
  chapters,
  dateLabel,
  legs,
  pick,
  tasks,
  w,
  type Lang,
  type Words,
} from "@/lib/journey";
import { siteFonts } from "./_site/fonts";
import "./home.css";

const NAV = [
  ["journey", "The journey", "旅程"],
  ["itinerary", "Day by day", "每日行程"],
  ["concerts", "The music", "音乐会"],
  ["essentials", "Travel notes", "旅行笔记"],
];
const TRIPS = [
  ["/austria", "Actual trip · Austria", "实际行程 · 奥地利"],
  ["/spain", "Spain · Málaga → Barcelona", "西班牙"],
];
const stops = [
  { name: w("Florence", "佛罗伦萨"), x: 38, y: 87, chapter: "italy", n: "01" },
  { name: w("Milan", "米兰"), x: 19, y: 76, chapter: "italy", n: "02" },
  {
    name: w("St. Moritz", "圣莫里茨"),
    x: 30,
    y: 65,
    chapter: "swiss",
    n: "03",
  },
  { name: w("Chur", "库尔"), x: 26, y: 54, chapter: "swiss", n: "04" },
  { name: w("Lucerne", "卢塞恩"), x: 11, y: 43, chapter: "swiss", n: "05" },
  { name: w("Vienna", "维也纳"), x: 68, y: 54, chapter: "vienna", n: "06" },
  {
    name: w("Budapest", "布达佩斯"),
    x: 83,
    y: 69,
    chapter: "budapest",
    n: "07",
  },
  { name: w("Prague", "布拉格"), x: 65, y: 32, chapter: "prague", n: "08" },
  { name: w("Munich", "慕尼黑"), x: 43, y: 44, chapter: "munich", n: "09" },
  { name: w("Berlin", "柏林"), x: 57, y: 11, chapter: "berlin", n: "10" },
];
function Crest({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="30"
      height="36"
      viewBox="0 0 54 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <path d="M9 51V28a18 18 0 0 1 36 0v23M15 51V28a12 12 0 0 1 24 0v23M4 52h46M6 57h42M27 2v9M22 6h10M21 36l6-9 6 9-6 9-6-9Z" />
      <path d="M19 17 14 12M35 17l5-5M9 31H3m42 0h6" />
    </svg>
  );
}
function Photo({
  name,
  alt,
  className = "",
  priority = false,
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 60vw, 700px",
}: {
  name: string;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  return (
    <div className={`gt-photo ${className}`}>
      <Image
        src={`/images/${name}.jpg`}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
      />
    </div>
  );
}
function Tag({
  children,
  confirmed = false,
}: {
  children: React.ReactNode;
  confirmed?: boolean;
}) {
  return (
    <span className={`gt-tag t-label ${confirmed ? "is-confirmed" : ""}`}>
      {confirmed ? <CheckCheck size={14} /> : <span className="gt-dot" />}
      {children}
    </span>
  );
}

export default function Home() {
  const [lang, setLang] = useState<Lang>("en");
  const [menu, setMenu] = useState(false);
  const [trips, setTrips] = useState(false);
  const [early, setEarly] = useState(false);
  const [chapterId, setChapterId] = useState("italy");
  const [selectedDate, setSelectedDate] = useState("2026-10-12");
  const [allDays, setAllDays] = useState(false);
  const [checked, setChecked] = useState<number[]>([]);
  const [notes, setNotes] = useState("");
  const [storageOK, setStorageOK] = useState(true);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState("");
  const [sticky, setSticky] = useState(false);
  const tripsRef = useRef<HTMLDivElement>(null);
  const t = (en: string, zh: string) => (lang === "en" ? en : zh);
  const p = (words: Words) => pick(words, lang);
  useEffect(() => {
    // Restore browser-only preferences after hydration, without publishing family notes.
    /* eslint-disable react-hooks/set-state-in-effect */
    try {
      const saved = JSON.parse(
        localStorage.getItem("grand-tour:preferences") || "{}",
      );
      if (saved.lang === "en" || saved.lang === "zh") setLang(saved.lang);
      if (typeof saved.early === "boolean") setEarly(saved.early);
      if (typeof saved.notes === "string") setNotes(saved.notes);
      if (Array.isArray(saved.checked))
        setChecked([
          ...new Set<number>(
            saved.checked.filter(
              (n: unknown): n is number =>
                typeof n === "number" &&
                Number.isInteger(n) &&
                n >= 0 &&
                n < tasks.length,
            ),
          ),
        ]);
    } catch {
      setStorageOK(false);
    }
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang === "en" ? "en" : "zh-CN";
    if (!ready) return;
    try {
      localStorage.setItem(
        "grand-tour:preferences",
        JSON.stringify({ lang, early, checked, notes }),
      );
    } catch {
      // Storage can be disabled in private browsing. Keep the app usable in memory.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStorageOK(false);
    }
  }, [lang, early, checked, notes, ready]);
  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenu(false);
        setTrips(false);
      }
    };
    const outside = (event: MouseEvent) => {
      if (!tripsRef.current?.contains(event.target as Node)) setTrips(false);
    };
    document.addEventListener("keydown", close);
    document.addEventListener("click", outside);
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("click", outside);
    };
  }, []);
  useEffect(() => {
    // Mark the section in view in the nav, and show the phone's sticky action
    // once the hero has gone and until the journal itself is on screen.
    const seen = new Map<string, boolean>();
    const spy = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target.id, e.isIntersecting);
        setActive(NAV.map(([id]) => id).find((id) => seen.get(id)) ?? "");
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    NAV.forEach(([id]) => {
      const el = document.getElementById(id);
      if (el) spy.observe(el);
    });
    const shown = new Map<string, boolean>();
    const bar = new IntersectionObserver((entries) => {
      for (const e of entries) shown.set(e.target.id, e.isIntersecting);
      setSticky(!shown.get("top") && !shown.get("itinerary"));
    });
    ["top", "itinerary"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) bar.observe(el);
    });
    return () => {
      spy.disconnect();
      bar.disconnect();
    };
  }, []);
  const itinerary = buildDays(early);
  const chapter = chapters.find((c) => c.id === chapterId)!;
  const chapterDays = itinerary.filter((d) => d.chapter === chapterId);
  const selected =
    chapterDays.find((d) => d.date === selectedDate) ?? chapterDays[0];
  const dayIndex = itinerary.findIndex((d) => d.date === selected.date);
  // The primary button's hover line: counted from the itinerary and the route, never typed in.
  const win = t(
    `${itinerary.length} days · ${stops.length} stops`,
    `${itinerary.length}天 · ${stops.length}座城市`,
  );
  function selectChapter(id: string, scroll = false) {
    setChapterId(id);
    setSelectedDate(itinerary.find((d) => d.chapter === id)!.date);
    if (scroll)
      document
        .getElementById("itinerary")
        ?.scrollIntoView({ behavior: "auto" });
  }
  function stepDay(delta: number) {
    const day = itinerary[dayIndex + delta];
    if (day) {
      setChapterId(day.chapter);
      setSelectedDate(day.date);
    }
  }
  function chapterDates(id: string) {
    const subset = itinerary.filter((d) => d.chapter === id);
    return `${dateLabel(subset[0].date, lang)} – ${dateLabel(subset[subset.length - 1].date, lang)}`;
  }
  function download() {
    const body = [
      t(
        "THE GRAND TOUR · 12 OCTOBER – 6 NOVEMBER 2026",
        "欧洲慢旅行 · 2026年10月12日–11月6日",
      ),
      t(
        "PROPOSED PLAN. Only concerts on 21 October (Vienna) and 5 November (Berlin) are booked. All transport, hotels and sightseeing remain unconfirmed.",
        "拟定计划。仅10月21日维也纳及11月5日柏林的音乐会已购票。交通、酒店与景点均未确认。",
      ),
      t(
        `Munich arrival: ${early ? "30" : "31"} October.`,
        `慕尼黑抵达日：10月${early ? "30" : "31"}日。`,
      ),
      ...itinerary.map(
        (d) =>
          `\n${dateLabel(d.date, lang, true)} · ${p(d.city)}\n${p(d.title)}${d.concert ? " [" + t("CONCERT BOOKED", "音乐会已购票") + "]" : ""}\n${d.moments.map((m) => "- " + p(m)).join("\n")}\n${t("Note", "提示")}: ${p(d.tip)}`,
      ),
      "\n" +
        t(
          "Planning notes (saved on this device):",
          "旅行笔记（保存在本设备）：",
        ),
      notes || t("No notes yet.", "暂无笔记。"),
    ].join("\n");
    const url = URL.createObjectURL(
      new Blob(["\ufeff", body], { type: "text/plain;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `grand-tour-2026-${lang}.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const journalButton = (
    <a className="gt-btn gt-btn-primary gt-btn-win t-caption" href="#itinerary">
      <span className="gt-swap">
        <span className="gt-swap-a">
          {t("Open the travel journal", "打开旅行手记")}
        </span>
        <span className="gt-swap-b" aria-hidden="true">
          {win}
        </span>
      </span>
      <ArrowRight size={18} className="gt-arrow" />
    </a>
  );

  return (
    <div className={`gt ${siteFonts}`}>
      <a className="skip" href="#main">
        {t("Skip to main content", "跳转到主要内容")}
      </a>
      <header className="gt-header">
        <div className="gt-shell gt-bar">
          <a
            href="#"
            className="gt-brand"
            aria-label={t("The Grand Tour home", "欧洲慢旅行首页")}
          >
            <Crest />
            <span>
              <span className="gt-wordmark t-h3">grand tour.</span>
              <small className="t-label">
                {t("A European travel journal", "欧洲慢旅行手记")}
              </small>
            </span>
          </a>
          <nav className="gt-nav" aria-label={t("Main navigation", "主导航")}>
            {NAV.map(([id, en, zh]) => (
              <a
                key={id}
                href={`#${id}`}
                className="t-caption"
                aria-current={active === id ? "true" : undefined}
              >
                {t(en, zh)}
              </a>
            ))}
            <div className="gt-trips" ref={tripsRef}>
              <button
                className="t-caption"
                aria-expanded={trips}
                aria-controls="other-trips"
                onClick={() => setTrips(!trips)}
              >
                {t("Other trips", "其他行程")}
                <ChevronDown size={16} />
              </button>
              {trips && (
                <div id="other-trips" className="gt-trips-menu gt-glass">
                  {TRIPS.map(([href, en, zh]) => (
                    <a key={href} href={href} className="t-caption">
                      {t(en, zh)}
                      <ArrowUpRight size={16} />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </nav>
          <div className="gt-actions">
            <button
              className="gt-btn gt-btn-quiet gt-header-download t-caption"
              onClick={download}
            >
              <Download size={16} />
              {t("Download the plan", "下载计划")}
            </button>
            <button
              className="gt-lang t-caption"
              onClick={() => setLang(lang === "en" ? "zh" : "en")}
              aria-label={t("Switch to Chinese", "Switch to English")}
            >
              <span lang="en" className={lang === "en" ? "is-on" : ""}>
                EN
              </span>
              <span aria-hidden="true">/</span>
              <span lang="zh-CN" className={lang === "zh" ? "is-on" : ""}>
                中文
              </span>
            </button>
            <button
              className="gt-menu-toggle"
              aria-label={
                menu ? t("Close menu", "关闭菜单") : t("Open menu", "打开菜单")
              }
              aria-controls="mobile-nav"
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
        {menu && (
          <nav
            id="mobile-nav"
            className="gt-mobile-nav"
            aria-label={t("Mobile navigation", "移动导航")}
          >
            <p className="t-label">{t("This journey", "这段旅程")}</p>
            {NAV.map(([id, en, zh]) => (
              <a
                key={id}
                href={`#${id}`}
                className="t-h3"
                aria-current={active === id ? "true" : undefined}
                onClick={() => setMenu(false)}
              >
                {t(en, zh)}
                <ArrowRight size={18} />
              </a>
            ))}
            <p className="t-label">{t("Other trips", "其他行程")}</p>
            {TRIPS.map(([href, en, zh]) => (
              <a
                key={href}
                href={href}
                className="t-h3"
                onClick={() => setMenu(false)}
              >
                {t(en, zh)}
                <ArrowUpRight size={18} />
              </a>
            ))}
            <button
              className="gt-btn gt-btn-quiet t-caption"
              onClick={() => {
                setMenu(false);
                download();
              }}
            >
              <Download size={16} />
              {t("Download the plan", "下载计划")}
            </button>
          </nav>
        )}
      </header>

      <main id="main">
        <section id="top" className="gt-hero" aria-labelledby="hero-title">
          <div className="gt-hero-bg" aria-hidden="true">
            <Image
              src="/images/primavera.jpg"
              alt=""
              fill
              priority
              sizes="100vw"
            />
          </div>
          <div className="gt-shell gt-hero-grid">
            <div className="gt-hero-copy gt-glass">
              <p className="t-label gt-accent">
                {t("Autumn in Europe · 2026", "2026 · 欧洲之秋")}
              </p>
              <h1 id="hero-title" className="t-display">
                {t("A grand tour.", "一场欧洲漫游。")}
                <br />
                <em>
                  {t("At your ", "循着心意，")}
                  <span className="gt-nowrap">
                    {t("own tempo.", "慢慢走。")}
                  </span>
                </em>
              </h1>
              <p className="t-h3 gt-lede">
                {t(
                  "From the art of Florence to the music of Berlin. Six countries, two extraordinary evenings, and all the beautiful moments in between.",
                  "从佛罗伦萨的艺术，到柏林的音乐。六个国家，两场非凡的音乐会，还有沿途无数美好时光。",
                )}
              </p>
              <div className="gt-hero-buttons">
                {journalButton}
                <a className="gt-link t-caption" href="#journey">
                  {t("Trace the route", "看看路线")}
                  <ArrowUpRight size={16} />
                </a>
              </div>
              <div className="gt-hero-meta">
                <CalendarDays size={20} />
                <div>
                  <strong className="t-caption">
                    {t("12 October — 6 November", "10月12日 — 11月6日")}
                  </strong>
                  <span className="t-caption">
                    {t("26 days · Made for Mum & Dad", "26天 · 为爸爸妈妈而作")}
                  </span>
                </div>
                <Heart size={18} className="gt-accent" />
              </div>
            </div>
            <div className="gt-hero-art">
              <div className="gt-arch">
                <Photo
                  name="budapest"
                  alt={t(
                    "Fairytale towers of Fisherman’s Bastion and Matthias Church in Budapest",
                    "布达佩斯渔人堡与马加什教堂的童话塔楼",
                  )}
                  priority
                />
                <div className="gt-arch-caption gt-glass">
                  <span className="t-label gt-accent">
                    {t("Europe, slowly", "欧洲，慢慢看")}
                  </span>
                  <p className="t-h3">
                    {t("A world worth lingering in.", "值得慢慢停留的世界。")}
                  </p>
                </div>
              </div>
              <div className="gt-postcard">
                <Photo
                  name="landwasser"
                  alt={t(
                    "A red train crosses Switzerland’s Landwasser Viaduct",
                    "红色列车穿越瑞士兰德瓦瑟高架桥",
                  )}
                  priority
                  sizes="240px"
                />
                <p className="t-caption">
                  {t("Take the scenic route.", "走风景最美的那条路。")}
                </p>
              </div>
            </div>
          </div>
          <div className="gt-shell">
            <div className="gt-hero-foot gt-glass">
            <span className="t-label">
              {t("Less rushing. More remembering.", "少一点匆忙，多一点回忆。")}
            </span>
            <a href="#journey" className="gt-link t-caption">
              {t("The journey unfolds below", "旅程，从这里展开")}
              <ChevronDown size={16} />
            </a>
            </div>
          </div>
        </section>

        <div
          className="gt-countries"
          role="group"
          aria-label={t("Six countries", "六个国家")}
        >
          <div className="gt-shell gt-country-list">
            {[
              ["IT", "Italia", "意大利"],
              ["CH", "Schweiz", "瑞士"],
              ["AT", "Österreich", "奥地利"],
              ["HU", "Magyarország", "匈牙利"],
              ["CZ", "Česko", "捷克"],
              ["DE", "Deutschland", "德国"],
            ].map(([code, name, zh]) => (
              <div key={code} className="t-h3">
                <span className={`gt-flag gt-flag-${code}`} aria-hidden="true" />
                <span>{t(name, zh)}</span>
              </div>
            ))}
          </div>
        </div>

        <section
          id="journey"
          className="gt-section gt-shell"
          aria-labelledby="journey-title"
        >
          <div className="gt-heading">
            <div>
              <p className="t-label gt-accent">
                {t("The big picture", "旅程全貌")}
              </p>
              <h2 id="journey-title" className="t-h1">
                {t("Seven chapters.", "七个篇章。")}
                <br />
                <em>{t("One beautiful journey.", "一段美好旅程。")}</em>
              </h2>
            </div>
            <div className="gt-heading-note">
              <p>
                {t(
                  "A thread through Europe’s great cities, with the Alps in the middle and music at its heart.",
                  "串起欧洲名城，穿越阿尔卑斯，让音乐成为旅行的心跳。",
                )}
              </p>
              <Tag>{t("A draft to shape together", "一起完善的草案")}</Tag>
            </div>
          </div>
          <div className="gt-route">
            <div className="gt-card gt-map-card">
              <div className="gt-card-head">
                <Compass size={22} />
                <span className="t-label">
                  {t("The grand tour, charted", "欧洲旅程 · 路线图")}
                </span>
              </div>
              <div
                className="gt-map"
                role="group"
                aria-label={t(
                  "Interactive schematic route: select a city to open its itinerary",
                  "互动示意路线：点击城市查看行程",
                )}
              >
                <div className="gt-map-country t-label is-italy">Italia</div>
                <div className="gt-map-country t-label is-swiss">
                  Switzerland
                </div>
                <div className="gt-map-country t-label is-germany">Germany</div>
                <div className="gt-map-country t-label is-austria">Austria</div>
                <svg
                  className="gt-map-lines"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 71Q16 58 31 63T58 62"
                    stroke="#b6b9a0"
                    strokeWidth="3.5"
                    fill="none"
                    opacity=".3"
                  />
                  <path
                    d="M38 87L19 76L30 65L26 54L11 43L68 54L83 69L65 32L43 44L57 11"
                    fill="none"
                    stroke="#8a6630"
                    strokeWidth=".45"
                    strokeDasharray="1.1 1"
                  />
                </svg>
                {stops.map((stop) => (
                  <button
                    key={stop.n}
                    className={`gt-stop ${stop.x > 75 ? "is-flipped-label" : ""} ${chapterId === stop.chapter ? "is-selected" : ""}`}
                    style={{ left: `${stop.x}%`, top: `${stop.y}%` }}
                    onClick={() => selectChapter(stop.chapter, true)}
                    aria-label={t(
                      `Open ${stop.name[0]} itinerary`,
                      `查看${stop.name[1]}行程`,
                    )}
                  >
                    <span className="gt-pin t-label">
                      {stop.chapter === "vienna" ||
                      stop.chapter === "berlin" ? (
                        <Music2 size={13} />
                      ) : (
                        stop.n
                      )}
                    </span>
                    <span className="gt-stop-name t-caption">
                      {p(stop.name)}
                    </span>
                  </button>
                ))}
              </div>
              <div className="gt-legend t-caption">
                <span>
                  <span className="gt-legend-dot" />
                  {t("Proposed stop", "拟定停留")}
                </span>
                <span>
                  <Music2 size={14} />
                  {t("Concert city", "音乐会城市")}
                </span>
              </div>
              <p className="t-caption gt-soft">
                {t(
                  "Schematic, not a navigation map or exact railway track. Select a city to explore its chapter.",
                  "此为示意图，非导航地图或实际铁路线。点击城市查看对应篇章。",
                )}
              </p>
            </div>
            <div className="gt-card gt-chapters">
              {chapters.map((c, i) => (
                <button
                  key={c.id}
                  className={`gt-chapter ${chapterId === c.id ? "is-selected" : ""}`}
                  onClick={() => selectChapter(c.id, true)}
                  style={{ "--chapter": c.color } as CSSProperties}
                >
                  <span className="gt-chapter-n t-label">0{i + 1}</span>
                  <span className="gt-chapter-body">
                    <span className="t-label gt-soft">
                      {p(c.country)}
                      {(c.id === "vienna" || c.id === "berlin") && (
                        <Music2 size={13} />
                      )}
                    </span>
                    <span className="t-h2">{p(c.subtitle)}</span>
                    <span className="t-caption gt-soft">
                      {chapterDates(c.id)}
                    </span>
                  </span>
                  <ArrowUpRight size={18} />
                </button>
              ))}
            </div>
          </div>
          <div className="gt-facts">
            {[
              ["26", "unhurried days", "天，慢慢享受"],
              ["6", "countries to discover", "个国家，细细发现"],
              ["10", "places to call home", "座城市，暂作归处"],
              ["2", "unmissable concerts", "场不可错过的音乐会"],
            ].map(([n, en, zh]) => (
              <div key={en}>
                <span className="t-h1">{n}</span>
                <p className="t-caption gt-soft">{t(en, zh)}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="gt-band" aria-labelledby="gallery-title">
          <div className="gt-shell gt-section">
            <div className="gt-heading is-centred">
              <div>
                <p className="t-label gt-accent">
                  {t("Collect moments, not miles", "收藏片刻，而非里程")}
                </p>
                <h2 id="gallery-title" className="t-h1">
                  {t(
                    "A little of everything you love.",
                    "一路上，都是你们喜欢的。",
                  )}
                </h2>
              </div>
            </div>
            <div className="gt-gallery">
              {[
                {
                  id: "italy",
                  image: "florence",
                  tag: w("Art & architecture", "艺术与建筑"),
                  title: w("Beauty around every corner", "转角，遇见美"),
                  alt: w("The Duomo rising over Florence", "佛罗伦萨大教堂"),
                },
                {
                  id: "swiss",
                  image: "landwasser",
                  tag: w("The scenic way", "沿途皆风景"),
                  title: w("Let the world come to you", "让世界来到窗前"),
                  alt: w(
                    "A train crossing the Landwasser Viaduct",
                    "列车驶过兰德瓦瑟高架桥",
                  ),
                },
                {
                  id: "vienna",
                  image: "vienna",
                  tag: w("Cafés & concerts", "咖啡与音乐会"),
                  title: w("Find your own rhythm", "找到自己的节奏"),
                  alt: w(
                    "Vienna’s skyline in the evening",
                    "晚间的维也纳天际线",
                  ),
                },
              ].map((card) => (
                <button
                  className="gt-gallery-item"
                  key={card.id}
                  onClick={() => selectChapter(card.id, true)}
                >
                  <span className="gt-gallery-frame">
                    <Photo name={card.image} alt={p(card.alt)} />
                    <span className="gt-gallery-open">
                      <ArrowUpRight size={20} />
                    </span>
                  </span>
                  <span className="t-label gt-accent">{p(card.tag)}</span>
                  <span className="t-h2">{p(card.title)}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section
          id="itinerary"
          className="gt-section gt-shell"
          aria-labelledby="itinerary-title"
        >
          <div className="gt-heading">
            <div>
              <p className="t-label gt-accent">
                {t("Your travel journal", "你们的旅行手记")}
              </p>
              <h2 id="itinerary-title" className="t-h1">
                {t("A lovely plan.", "美好的计划。")}
                <br />
                <em>{t("Room to be spontaneous.", "也留一点随心。")}</em>
              </h2>
            </div>
            <div className="gt-heading-note">
              <p>
                {t(
                  "One or two lovely things each day. Time for a coffee, a detour, or simply doing nothing.",
                  "每天一两件美好的事，再留时间喝咖啡、绕路走走，或什么都不做。",
                )}
              </p>
              <button
                className="gt-btn gt-btn-quiet t-caption"
                onClick={download}
              >
                <Download size={16} />
                {t("Download the full plan", "下载完整计划")}
              </button>
            </div>
          </div>
          <p className="gt-notice">
            <ShieldCheck size={20} />
            <span>
              <strong>
                {t("Only two things are fixed.", "只有两件事已确定。")}
              </strong>{" "}
              {t(
                "Vienna concert · 21 Oct. Berlin concert · 5 Nov. All other dates, stays and transport are proposed and can change.",
                "维也纳音乐会 · 10月21日。柏林音乐会 · 11月5日。其他日期、住宿和交通都为草案，可以调整。",
              )}
            </span>
          </p>
          <div
            className="gt-tabs"
            role="group"
            aria-label={t("Choose a chapter", "选择篇章")}
          >
            {chapters.map((c, i) => (
              <button
                key={c.id}
                className="t-caption"
                onClick={() => selectChapter(c.id)}
                aria-pressed={c.id === chapterId}
              >
                <span className="t-label">0{i + 1}</span>
                {c.id === "italy" || c.id === "swiss"
                  ? p(c.country)
                  : p(c.subtitle)}
              </button>
            ))}
          </div>
          <div
            className="gt-card gt-journal"
            style={{ "--chapter": chapter.color } as CSSProperties}
          >
            <aside className="gt-journal-side">
              <div className="gt-journal-chapter">
                <span className="t-label gt-accent">
                  {t("Chapter", "篇章")}{" "}
                  {String(chapters.indexOf(chapter) + 1).padStart(2, "0")}
                </span>
                <h3 className="t-h2">{p(chapter.name)}</h3>
                <p className="t-caption gt-soft">{p(chapter.note)}</p>
              </div>
              <div
                className="gt-days"
                role="group"
                aria-label={t("Choose a day", "选择日期")}
              >
                {chapterDays.map((d) => (
                  <button
                    key={d.date}
                    className="t-caption"
                    aria-pressed={selected.date === d.date}
                    onClick={() => setSelectedDate(d.date)}
                  >
                    <span className="gt-day-date">
                      {dateLabel(d.date, lang)}
                    </span>
                    <span>{p(d.city)}</span>
                    {d.concert ? (
                      <Music2 size={16} />
                    ) : d.travel ? (
                      <TrainFront size={16} />
                    ) : (
                      <ArrowRight size={16} />
                    )}
                  </button>
                ))}
              </div>
              <p className="gt-side-foot t-caption gt-soft">
                <Coffee size={18} />
                <span>
                  {t(
                    "The best days leave a little space.",
                    "最美好的一天，总有一点留白。",
                  )}
                </span>
              </p>
            </aside>
            <article className="gt-day" aria-labelledby="day-title">
              <div className="gt-day-figure">
                <Photo name={chapter.image} alt={p(chapter.alt)} />
                <div className="gt-day-place gt-glass t-caption">
                  <MapPin size={14} />
                  {p(chapter.subtitle)}
                </div>
              </div>
              <div className="gt-day-body">
                <div className="gt-day-top">
                  <span className="t-label gt-accent">
                    {dateLabel(selected.date, lang, true)}
                  </span>
                  <Tag confirmed={!!selected.concert}>
                    {selected.concert
                      ? t("Concert booked", "音乐会已购票")
                      : t("Proposed day", "拟定行程")}
                  </Tag>
                </div>
                <h3 id="day-title" className="t-h1">
                  {p(selected.title)}
                </h3>
                <ol className="gt-moments">
                  {selected.moments.map((m, i) => (
                    <li key={i}>
                      <span className="t-label gt-accent">0{i + 1}</span>
                      <p>{p(m)}</p>
                    </li>
                  ))}
                </ol>
                <p className="gt-tip t-caption">
                  <Sparkles size={18} />
                  <span>{p(selected.tip)}</span>
                </p>
                <div className="gt-day-bottom">
                  <a
                    className="gt-link t-caption"
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selected.city[0])}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t("Open city map", "打开城市地图")}
                    <ArrowUpRight size={16} />
                  </a>
                  <div className="gt-step">
                    <button
                      onClick={() => stepDay(-1)}
                      disabled={dayIndex === 0}
                      aria-label={t("Previous day", "前一天")}
                    >
                      <ArrowLeft size={18} />
                    </button>
                    <span className="t-caption">
                      {dayIndex + 1} / {itinerary.length}
                    </span>
                    <button
                      onClick={() => stepDay(1)}
                      disabled={dayIndex === itinerary.length - 1}
                      aria-label={t("Next day", "后一天")}
                    >
                      <ArrowRight size={18} />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          </div>
          <div className="gt-card gt-munich">
            <CalendarDays size={24} className="gt-accent" />
            <div>
              <h3 className="t-h2">
                {t("A little more time in Munich?", "想在慕尼黑多待一天？")}
              </h3>
              <p className="t-caption gt-soft">
                {t(
                  "Dad suggested arriving on Friday 30 October. Compare it with the original Saturday arrival.",
                  "爸爸建议10月30日周五抵达。可以与原定周六抵达的方案比较。",
                )}
              </p>
            </div>
            <div
              className="gt-switch"
              role="group"
              aria-label={t("Munich arrival date", "慕尼黑抵达日期")}
            >
              <button
                className="t-caption"
                aria-pressed={!early}
                onClick={() => setEarly(false)}
              >
                <strong>{t("31 Oct", "10月31日")}</strong>
                <small className="t-label">{t("Original", "原计划")}</small>
              </button>
              <button
                className="t-caption"
                aria-pressed={early}
                onClick={() => setEarly(true)}
              >
                <strong>{t("30 Oct", "10月30日")}</strong>
                <small className="t-label">
                  {t("Dad’s idea", "爸爸的建议")}
                </small>
              </button>
            </div>
            <p className="gt-munich-result t-caption" role="status">
              {early
                ? t(
                    "Earlier Munich selected: 2 Prague nights + 4 Munich nights. The dedicated Prague Castle day is removed; see 29 October for the trade-off. Both concerts stay fixed.",
                    "已选提前到慕尼黑：布拉格2晚 + 慕尼黑4晚。取消专门的布拉格城堡日，取舍建议请见10月29日。两场音乐会不变。",
                  )
                : t(
                    "Original plan: 3 Prague nights + 3 Munich nights. Keep 30 October for Prague Castle and Golden Lane. Both concerts stay fixed.",
                    "原计划：布拉格3晚 + 慕尼黑3晚。10月30日保留布拉格城堡与黄金巷。两场音乐会不变。",
                  )}
            </p>
          </div>
          <button
            className="gt-btn gt-btn-quiet gt-all-toggle t-caption"
            onClick={() => setAllDays(!allDays)}
            aria-expanded={allDays}
            aria-controls="full-plan"
          >
            <NotebookPen size={16} />
            {allDays
              ? t("Close the full itinerary", "收起完整行程")
              : t("See all 26 days at a glance", "一览全部26天行程")}
            <ChevronDown
              size={16}
              className={allDays ? "is-flipped" : undefined}
            />
          </button>
          {allDays && (
            <div id="full-plan" className="gt-card gt-rows gt-full">
              {itinerary.map((d) => (
                <details key={d.date}>
                  <summary>
                    <time dateTime={d.date} className="t-caption gt-soft">
                      {dateLabel(d.date, lang)}
                    </time>
                    <strong className="t-h3">{p(d.city)}</strong>
                    <span className="t-caption gt-soft">{p(d.title)}</span>
                    {d.concert ? (
                      <Music2 size={16} />
                    ) : (
                      <ChevronDown size={16} className="gt-chevron" />
                    )}
                  </summary>
                  <div className="gt-row-body">
                    {d.concert && (
                      <Tag confirmed>{t("Concert booked", "音乐会已购票")}</Tag>
                    )}
                    {d.moments.map((m, i) => (
                      <p key={i}>{p(m)}</p>
                    ))}
                    <p className="t-caption gt-soft">{p(d.tip)}</p>
                  </div>
                </details>
              ))}
            </div>
          )}
        </section>

        <section
          id="concerts"
          className="gt-band"
          aria-labelledby="concert-title"
        >
          <div className="gt-shell gt-section">
            <div className="gt-heading">
              <div>
                <p className="t-label gt-accent">
                  {t("The heart of the journey", "旅程的心跳")}
                </p>
                <h2 id="concert-title" className="t-h1">
                  {t("Two cities.", "两座城市。")}
                  <br />
                  <em>
                    {t("Two unforgettable evenings.", "两个难忘的夜晚。")}
                  </em>
                </h2>
              </div>
              <div className="gt-heading-note">
                <p>
                  {t(
                    "The tickets are bought. The rest of the journey can find its rhythm around these two nights.",
                    "票已经买好，接下来的旅程，就围绕这两个夜晚慢慢展开。",
                  )}
                </p>
              </div>
            </div>
            <div className="gt-concerts">
              {[
                {
                  city: "Vienna",
                  zh: "维也纳",
                  day: "21",
                  month: w("October", "十月"),
                  dow: w("Wednesday", "星期三"),
                  title: w("An evening in the city of music", "音乐之都的一晚"),
                  copy: w(
                    "Your first confirmed concert. Keep the afternoon gentle and allow time to dress, dine and arrive without a rush.",
                    "第一场已购票的音乐会。下午轻松安排，留时间换装、用餐，从容抵达。",
                  ),
                  chapter: "vienna",
                  date: "2026-10-21",
                },
                {
                  city: "Berlin",
                  zh: "柏林",
                  day: "05",
                  month: w("November", "十一月"),
                  dow: w("Thursday", "星期四"),
                  title: w(
                    "The Berlin Philharmonic finale",
                    "柏林爱乐 · 压轴之夜",
                  ),
                  copy: w(
                    "The final flourish of the trip. A leisurely day, then the concert you have been looking forward to.",
                    "旅程的华彩乐章。白天悠闲度过，晚上欣赏期待已久的音乐会。",
                  ),
                  chapter: "berlin",
                  date: "2026-11-05",
                },
              ].map((c) => (
                <article className="gt-card gt-concert" key={c.city}>
                  <div className="gt-concert-date">
                    <span className="t-label">{p(c.month)}</span>
                    <strong className="t-display">{c.day}</strong>
                    <span className="t-caption">{p(c.dow)}</span>
                    <small className="t-label gt-soft">
                      {t("Keep this date", "请保留此日")}
                    </small>
                  </div>
                  <div className="gt-concert-main">
                    <div className="gt-day-top">
                      <span className="t-label gt-accent">
                        {t(c.city, c.zh)} · 2026
                      </span>
                      <Tag confirmed>{t("Tickets booked", "已购票")}</Tag>
                    </div>
                    <h3 className="t-h2">{p(c.title)}</h3>
                    <p>{p(c.copy)}</p>
                    <p className="t-caption gt-soft">
                      {t(
                        "Venue & start time: check your ticket.",
                        "场馆与开始时间：请核对票面。",
                      )}
                    </p>
                    <button
                      className="gt-link t-caption"
                      onClick={() => {
                        setChapterId(c.chapter);
                        setSelectedDate(c.date);
                        document
                          .getElementById("itinerary")
                          ?.scrollIntoView({ behavior: "auto" });
                      }}
                    >
                      {t("See the concert day", "查看音乐会当天安排")}
                      <ArrowUpRight size={16} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
            <p className="gt-notice">
              <ShieldCheck size={20} />
              <span>
                {t(
                  "Only these two concerts are confirmed. No train, flight, hotel or sightseeing tickets are recorded as booked.",
                  "仅以上两场音乐会已确认。尚无火车、航班、酒店或景点的已预订记录。",
                )}
              </span>
            </p>
          </div>
        </section>

        <section
          id="essentials"
          className="gt-section gt-shell"
          aria-labelledby="essentials-title"
        >
          <div className="gt-heading">
            <div>
              <p className="t-label gt-accent">
                {t("The practical little things", "实用小事")}
              </p>
              <h2 id="essentials-title" className="t-h1">
                {t("Travel light.", "轻装上路。")}
                <br />
                <em>{t("Feel well prepared.", "心里有底。")}</em>
              </h2>
            </div>
            <div className="gt-heading-note">
              <p>
                {t(
                  "A calm place for the decisions still to make. Check services directly before booking; this journal is a starting point, not a live timetable.",
                  "在这里从容整理待办事项。预订前请向运营方核实；本手记是规划起点，并非实时列车时刻表。",
                )}
              </p>
            </div>
          </div>
          <div className="gt-essentials">
            <div className="gt-card">
              <div className="gt-card-head">
                <TrainFront size={22} />
                <div>
                  <h3 className="t-h2">
                    {t("The journeys between", "城市之间的旅程")}
                  </h3>
                  <p className="t-caption gt-soft">
                    {t(
                      "10 connections · all still to book",
                      "10段交通 · 均待预订",
                    )}
                  </p>
                </div>
              </div>
              <p className="t-caption gt-soft">
                {t(
                  "Durations below are rough planning estimates, not verified October–November 2026 timetables. Connections, works and seasonal services may change them. Inbound travel to Florence also needs arranging.",
                  "以下时长仅供规划参考，非已核实的2026年10–11月时刻表。换乘、施工和季节班次均可能影响时长。前往佛罗伦萨的去程也需安排。",
                )}
              </p>
              <div className="gt-rows gt-legs">
                {legs.map((leg, i) => (
                  <details key={leg.route[0]}>
                    <summary>
                      <span className="t-label gt-accent">
                        {i === 7 && early
                          ? t("30 Oct", "10月30日")
                          : lang === "zh"
                            ? leg.date
                                .replace(" Oct", "日10月")
                                .replace(" Nov", "日11月")
                                .replace(/^(\d+)日(\d+)月$/, "$2月$1日")
                            : leg.date}
                      </span>
                      <span className="gt-leg-text">
                        <strong className="t-h3">{p(leg.route)}</strong>
                        <span className="t-caption gt-soft">
                          {p(leg.detail)}
                        </span>
                      </span>
                      <ChevronDown size={16} className="gt-chevron" />
                    </summary>
                    <div className="gt-row-body">
                      <p className="t-caption">{p(leg.note)}</p>
                      <div className="gt-operators">
                        <a
                          className="gt-link t-caption"
                          href={leg.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {leg.operator}
                          <ArrowUpRight size={14} />
                        </a>
                        {leg.extraUrl && (
                          <a
                            className="gt-link t-caption"
                            href={leg.extraUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {leg.extraOperator}
                            <ArrowUpRight size={14} />
                          </a>
                        )}
                      </div>
                    </div>
                  </details>
                ))}
              </div>
            </div>
            <div className="gt-card">
              <div className="gt-card-head">
                <CheckCheck size={22} />
                <div>
                  <h3 className="t-h2">
                    {t("Before the first departure", "出发前的小清单")}
                  </h3>
                  <p className="t-caption gt-soft">
                    {t(
                      `${checked.length} of ${tasks.length} planning tasks checked`,
                      `已完成 ${checked.length} / ${tasks.length} 项规划任务`,
                    )}
                  </p>
                </div>
              </div>
              <div
                className="gt-progress"
                role="progressbar"
                aria-label={t("Planning checklist progress", "规划清单进度")}
                aria-valuenow={checked.length}
                aria-valuemin={0}
                aria-valuemax={tasks.length}
              >
                <span
                  style={{ width: `${(checked.length / tasks.length) * 100}%` }}
                />
              </div>
              <div className="gt-checklist">
                {tasks.map((task, i) => (
                  <label
                    key={i}
                    className={checked.includes(i) ? "is-checked" : ""}
                  >
                    <input
                      type="checkbox"
                      checked={checked.includes(i)}
                      onChange={() =>
                        setChecked(
                          checked.includes(i)
                            ? checked.filter((v) => v !== i)
                            : [...checked, i],
                        )
                      }
                    />
                    <span className="gt-box" aria-hidden="true">
                      {checked.includes(i) && <Check size={14} />}
                    </span>
                    <span>{p(task)}</span>
                  </label>
                ))}
              </div>
              <p className="t-caption gt-soft">
                {t(
                  "Checklist ticks are personal reminders, not booking confirmations.",
                  "勾选仅为个人提醒，不代表预订确认。",
                )}
              </p>
              <div className="gt-notes">
                <label htmlFor="family-notes" className="t-h3">
                  <NotebookPen size={18} />
                  {t("A note for the journey", "旅途随手记")}
                </label>
                <textarea
                  id="family-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  maxLength={5000}
                  rows={4}
                  placeholder={t(
                    "A hotel to look at, a café to remember, a question for Dad…",
                    "想看看哪家酒店、记住哪间咖啡馆，或想问爸爸的问题……",
                  )}
                />
                <span className="t-caption gt-soft" role="status">
                  {storageOK
                    ? t(
                        "Notes, checklist and preferences save on this browser only. They do not sync between devices.",
                        "笔记、清单与偏好仅保存在当前浏览器，不会跨设备同步。",
                      )
                    : t(
                        "Browser storage is unavailable. Download your plan to keep your notes before leaving.",
                        "浏览器存储不可用。离开前请下载计划，以保留笔记。",
                      )}
                </span>
              </div>
              <button
                className="gt-btn gt-btn-primary t-caption"
                onClick={download}
              >
                <Download size={16} />
                {t("Keep an offline copy", "下载离线副本")}
              </button>
            </div>
          </div>
          <div className="gt-practical">
            <article>
              <Mountain size={24} strokeWidth={1.5} className="gt-accent" />
              <h3 className="t-h2">
                {t("Dress for two seasons", "为两个季节准备")}
              </h3>
              <p className="gt-soft">
                {t(
                  "Autumn cities and Alpine heights can feel very different. Bring layers, a waterproof outer layer and comfortable shoes.",
                  "秋日城市与阿尔卑斯高处温差明显。准备叠穿衣物、防水外套与舒适鞋子。",
                )}
              </p>
            </article>
            <article>
              <Coffee size={24} strokeWidth={1.5} className="gt-accent" />
              <h3 className="t-h2">
                {t("Rest is part of the itinerary", "休息也是行程的一部分")}
              </h3>
              <p className="gt-soft">
                {t(
                  "This route still has several hotel changes and long rail days. Keep the one-night Swiss stops only if the packing feels manageable.",
                  "此路线仍有多次换酒店和长途列车。瑞士的一晚一城安排，请根据搬运行李的负担决定是否保留。",
                )}
              </p>
            </article>
            <article>
              <Plane size={24} strokeWidth={1.5} className="gt-accent" />
              <h3 className="t-h2">
                {t("Check the essentials early", "提早核实重要事项")}
              </h3>
              <p className="gt-soft">
                {t(
                  "Check entry rules for your passports, insurance, medication supplies and roaming. Keep tickets and maps available offline.",
                  "按所持护照核实入境规定、保险、常用药品及漫游套餐。将车票、门票与地图保存在离线可用的位置。",
                )}
              </p>
            </article>
          </div>
        </section>

        <section className="gt-closing" aria-labelledby="closing-title">
          <Photo name="prague" alt="" sizes="100vw" />
          <div className="gt-shell">
            <div className="gt-closing-panel gt-glass">
              <Crest className="gt-accent" />
              <p className="t-label gt-accent">
                {t(
                  "The best souvenirs are the stories",
                  "最好的纪念品，是一路的故事",
                )}
              </p>
              <h2 id="closing-title" className="t-h1">
                {t("Here’s to the long way round.", "敬每一段慢慢走过的路。")}
              </h2>
              <p>
                {t(
                  "A little art. A little music. A lot of time together.",
                  "一点艺术，一点音乐，许多相伴的时光。",
                )}
              </p>
              <a
                className="gt-btn gt-btn-primary t-caption"
                href="#itinerary"
              >
                {t("Back to the journey", "回到旅程")}
                <ArrowRight size={16} />
              </a>
            </div>
          </div>
        </section>
      </main>
      <footer className="gt-footer">
        <div className="gt-shell">
          <div className="gt-footer-top">
            <a href="#" className="gt-brand">
              <Crest />
              <span className="gt-wordmark t-h3">grand tour.</span>
            </a>
            <p className="t-h3 gt-footer-line">
              {t("Made with love, for Mum & Dad.", "带着爱，为爸爸妈妈而作。")}
            </p>
            <span className="t-label gt-soft">Europe · Autumn 2026</span>
          </div>
          <div className="gt-footer-bottom t-caption gt-soft">
            <span>
              {t(
                "A family draft, not a booking service. Plans remain flexible.",
                "家庭旅行草案，非预订服务。行程可灵活调整。",
              )}
            </span>
            <div>
              <button className="gt-link" onClick={() => window.print()}>
                {t("Print itinerary", "打印行程")}
              </button>
              <a className="gt-link" href="/credits">
                {t("Art & image credits", "艺术与图片来源")}
              </a>
            </div>
          </div>
        </div>
      </footer>
      <div
        className={`gt-sticky gt-glass ${sticky ? "is-shown" : ""}`}
        aria-hidden={!sticky}
      >
        <a
          className="gt-btn gt-btn-primary t-caption"
          href="#itinerary"
          tabIndex={sticky ? 0 : -1}
        >
          {t("Open the travel journal", "打开旅行手记")}
          <ArrowRight size={16} />
        </a>
        <button
          className="gt-btn gt-btn-quiet gt-btn-icon"
          onClick={download}
          tabIndex={sticky ? 0 : -1}
          aria-label={t("Download the plan", "下载计划")}
        >
          <Download size={18} />
        </button>
      </div>
      <div className="print-itinerary">
        <h1>{t("The Grand Tour · Europe 2026", "欧洲慢旅行 · 2026")}</h1>
        <p>
          {t(
            "12 October–6 November. Only Vienna concert (21 Oct) and Berlin concert (5 Nov) are booked. All other plans are provisional.",
            "10月12日–11月6日。仅维也纳（10月21日）与柏林（11月5日）音乐会已购票。其他安排均为草案。",
          )}
        </p>
        {itinerary.map((d) => (
          <article key={d.date}>
            <h2>
              {dateLabel(d.date, lang, true)} · {p(d.city)}
            </h2>
            <h3>
              {p(d.title)}
              {d.concert ? t(" · CONCERT BOOKED", " · 音乐会已购票") : ""}
            </h3>
            {d.moments.map((m, i) => (
              <p key={i}>{p(m)}</p>
            ))}
            <p>{p(d.tip)}</p>
          </article>
        ))}
        {notes && (
          <article>
            <h2>{t("Planning notes", "规划笔记")}</h2>
            <p style={{ whiteSpace: "pre-wrap" }}>{notes}</p>
          </article>
        )}
      </div>
    </div>
  );
}
