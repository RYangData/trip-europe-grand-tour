"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { geoMercator } from "d3-geo";
import {
  ArrowUpRight,
  ArrowRight,
  Leaf,
  Menu,
  X,
  Plane,
  TrainFront,
  Music2,
  Download,
  Check,
  Compass,
} from "lucide-react";
import {
  core,
  endings,
  flights,
  flightLink,
  routeStops,
  selectedFlights,
  totalsByCurrency,
  type Ending,
} from "../../lib/autumn";
import { pick, type Lang, type Words } from "../../lib/journey";
import { exchangeRates, toGBP, totalGBP } from "../../lib/exchange-rates";
import "./autumn.css";

type Country = { code: string; name: string; d: string };
const money = (value: number, currency: string) =>
  new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "HUF" ? 0 : 2,
  }).format(value);
const ids: Ending[] = ["portugal", "spain", "netherlands", "norway"];
const gbp = (amount: number, currency: "HUF" | "GBP" | "EUR") =>
  `${currency === "GBP" ? "" : "≈ "}${money(toGBP(amount, currency), "GBP")}`;

export default function AutumnJourney({
  countries,
  initialEnding,
  initialVia,
  initialLang,
}: {
  countries: Country[];
  initialEnding: Ending;
  initialVia: boolean;
  initialLang: Lang;
}) {
  const [lang, setLang] = useState<Lang>(initialLang);
  const [ending, setEnding] = useState<Ending>(initialEnding);
  const [viaLondon, setViaLondon] = useState(initialVia);
  const [menu, setMenu] = useState(false);
  const [copied, setCopied] = useState(false);
  const t = (en: string, zh: string) => (lang === "en" ? en : zh);
  const p = (words: Words) => pick(words, lang);
  function choose(id: Ending) {
    setEnding(id);
    const q = new URLSearchParams(window.location.search);
    q.set("ending", id);
    window.history.replaceState(null, "", `${window.location.pathname}?${q}`);
  }
  const selected = endings[ending];
  const stops = routeStops(ending, viaLondon);
  const quotes = selectedFlights(ending, viaLondon);
  const projection = geoMercator()
    .center([8, 49])
    .scale(900)
    .translate([480, 370]);
  const project = (point: [number, number]) =>
    projection(point)!.map((v) => Math.round(v * 1000) / 1000);
  const points = stops.map((s) => project(s.point));
  const home = project([0.235, 51.885]);
  const visited = new Set([...stops.map((s) => s.country), "GBR"]);
  const departure =
    ending === "portugal" ? flights.directLisbon : flights.directMadrid;
  const isIberia = ending === "portugal" || ending === "spain";
  function download() {
    const text = [
      t("AN AUTUMN GRAND TOUR - V2", "秋日欧洲之旅 - V2"),
      p(selected.subtitle),
      t(
        "PROPOSAL ONLY. Vienna 21 Oct booked; Berlin 5 Nov conflicts with this ending. Nothing cancelled.",
        "仅为提案。维也纳10月21日已订；柏林11月5日与此方案冲突。未取消任何预订。",
      ),
      ...stops.map(
        (s) => `${s.dates} | ${p(s.city)} | ${s.nights} nights\n${p(s.note)}`,
      ),
      "6 Nov | Return to London",
      ...quotes.map(
        (f) =>
          `${f.date} | ${f.from} -> ${f.to} | ${f.number} | ${f.time} | ${gbp(f.price, f.currency)} per adult (${money(f.price, f.currency)} original fare)\n${flightLink(f)}`,
      ),
      ...(quotes.length
        ? [
            `Estimated flights for two adults: ${money(totalGBP(quotes), "GBP")}`,
          ]
        : []),
      `FX snapshot: ECB ${exchangeRates.rateDate}, checked ${exchangeRates.checkedAt}. EUR 1 = GBP 0.85898; EUR 1 = HUF 363.95. Latest published reference rates available at the time of checking, not a live card rate. Total rounded once; displayed legs may differ by a penny. ${exchangeRates.sourcePage}`,
      "Fares checked 10 Sep 2026, 2-adult searches. Basic fares only, not held. All times local. Bags, seats, trains, transfers and hotels extra.",
      "https://europe-grand-tour.vercel.app/v2",
    ].join("\n\n");
    const url = URL.createObjectURL(
      new Blob([text], { type: "text/plain;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `autumn-${ending}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }
  async function share() {
    const url = new URL(window.location.href);
    url.searchParams.set("ending", ending);
    url.searchParams.set("via", viaLondon ? "london" : "direct");
    url.searchParams.set("lang", lang);
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt(t("Copy this link", "复制链接"), url.toString());
    }
  }
  return (
    <div className="autumn-v2" lang={lang === "en" ? "en" : "zh-CN"}>
      <a className="a-skip" href="#a-main">
        {t("Skip to itinerary", "跳至行程")}
      </a>
      <header className="a-header">
        <a href="/v2" className="a-brand">
          <span className="a-brand-mark">
            <Leaf size={22} />
          </span>
          <span>
            The Grand Tour<small>AUTUMN EDITION / 2026</small>
          </span>
        </a>
        <nav
          className={menu ? "a-nav a-open" : "a-nav"}
          aria-label={t("Main navigation", "主导航")}
        >
          <a href="#a-endings" onClick={() => setMenu(false)}>
            {t("The possibilities", "旅程选择")}
          </a>
          <a href="#a-map" onClick={() => setMenu(false)}>
            {t("The route", "路线")}
          </a>
          <a href="#a-flights" onClick={() => setMenu(false)}>
            {t("Flight notebook", "航班手记")}
          </a>
          <Link href="/">
            {t("Original journey", "原版行程")} <ArrowUpRight size={13} />
          </Link>
        </nav>
        <button
          className="a-lang"
          onClick={() => setLang(lang === "en" ? "zh" : "en")}
          aria-label={t("Switch to Chinese", "切换为英文")}
        >
          {lang === "en" ? "中文" : "EN"}
        </button>
        <button
          className="a-menu"
          onClick={() => setMenu(!menu)}
          aria-expanded={menu}
          aria-label={t("Toggle navigation", "切换导航")}
        >
          {menu ? <X /> : <Menu />}
        </button>
      </header>
      <main id="a-main">
        <section className="a-hero">
          <div className="a-hero-art" aria-hidden="true" />
          <div className="a-wrap a-hero-inner">
            <div className="a-hero-copy">
              <div className="a-eyebrow">
                <span />{" "}
                {t(
                  "A little less rush. A little more wonder.",
                  "少一分匆忙，多一分惊喜。",
                )}
              </div>
              <h1>
                {t("Europe, in its", "欧洲，正值")}
                <br />
                <em>{t("golden season.", "金色季节。")}</em>
              </h1>
              <p>
                {t(
                  "Palaces in the morning. Coffee as the leaves turn. And a last chapter written somewhere a little warmer. A new autumn journey, made for Mum & Dad.",
                  "清晨漫步宫殿，秋叶下喝杯咖啡，再把旅程的最后一章写在温暖一点的地方。为爸爸妈妈定制的秋日新旅程。",
                )}
              </p>
              <div className="a-hero-actions">
                <a href="/planner" className="a-button a-gold">
                  {t("Open the flexible planner", "打开灵活规划器")}{" "}
                  <ArrowRight size={18} />
                </a>
                <a href="#a-map" className="a-text-link">
                  {t("Unfold the map", "展开地图")} <ArrowUpRight size={16} />
                </a>
              </div>
              <div className="a-hero-facts">
                <span>
                  12 OCT - 06 NOV
                  <small>
                    {t("26 days to make our own", "26天，自由安排")}
                  </small>
                </span>
                <span>
                  02 {t("TRAVELLERS", "位旅人")}
                  <small>
                    {t("A family plan, not a booking", "家庭提案，尚未预订")}
                  </small>
                </span>
              </div>
            </div>
            <figure className="a-portrait">
              <div className="a-portrait-frame">
                <Image
                  width={1200}
                  height={800}
                  sizes="(max-width: 540px) 270px, 430px"
                  src="/images/lisbon.jpg"
                  alt={t(
                    "Porto's Ribeira waterfront along the Douro",
                    "波尔图杜罗河畔的里贝拉街区",
                  )}
                  fetchPriority="high"
                />
              </div>
              <figcaption>
                <span>PORTO, PORTUGAL</span>
                <em>
                  {t("Perhaps we end by the river.", "也许，在河畔结束旅程。")}
                </em>
              </figcaption>
              <span className="a-seal" aria-hidden="true">
                A SLOWER
                <br />
                KIND OF
                <br />
                <i>beautiful</i>
              </span>
            </figure>
          </div>
          <div className="a-art-caption">
            {t(
              "Autumn Effect at Argenteuil, Claude Monet, 1873. A mood, not a stop on the route.",
              "莫奈《阿让特伊的秋景》，1873年。作为秋日意境，非本次行程地点。",
            )}
          </div>
        </section>
        <div className="a-booking-note a-wrap">
          <Music2 size={22} />
          <p>
            <strong>
              {t("One important family decision.", "一个重要的家庭决定。")}
            </strong>{" "}
            {t(
              "Vienna on 21 October stays. These alternative endings miss the booked Berlin concert on 5 November. Nothing has been cancelled; agree on that trade-off before buying flights.",
              "保留10月21日维也纳音乐会。这些收尾方案会错过11月5日已订的柏林音乐会。未取消任何预订，购票前请先全家确认取舍。",
            )}
          </p>
          <Link href="/">
            {t("Keep both concerts", "保留两场音乐会")}{" "}
            <ArrowUpRight size={16} />
          </Link>
        </div>

        <section className="a-wrap a-section" id="a-endings">
          <div className="a-section-heading">
            <div>
              <span className="a-kicker">
                01 / {t("CHOOSE THE LAST CHAPTER", "选择最后一章")}
              </span>
              <h2>
                {t("Four ways to", "四种方式，")}{" "}
                <em>{t("follow the season.", "拥抱秋天。")}</em>
              </h2>
            </div>
            <p>
              {t(
                "Two bases. Eight nights. No need to collect cities. Iberia has the flight research; the northern options are ideas to compare.",
                "两座城市，八晚时光。不必赶着打卡。伊比利亚已查航班，北方路线供比较。",
              )}
            </p>
          </div>
          <div className="a-choice-grid">
            {ids.map((id, i) => (
              <button
                className={`a-choice ${id === ending ? "a-selected" : ""}`}
                key={id}
                onClick={() => choose(id)}
                aria-pressed={id === ending}
              >
                <div className="a-choice-image">
                  <Image
                    width={1200}
                    height={800}
                    sizes="(max-width: 800px) 45vw, 280px"
                    src={`/images/${endings[id].image}.jpg`}
                    alt={p(endings[id].alt)}
                    loading="lazy"
                  />
                  <span>0{i + 1}</span>
                  {id === ending && (
                    <span className="a-choice-check">
                      <Check size={17} />
                    </span>
                  )}
                </div>
                <div className="a-choice-copy">
                  <small>{p(endings[id].badge)}</small>
                  <h3>{p(endings[id].subtitle)}</h3>
                  <p>
                    {p(endings[id].title)} <ArrowUpRight size={17} />
                  </p>
                </div>
              </button>
            ))}
          </div>
          <div className="a-editor-note">
            <Leaf size={19} />
            <p>
              {t(
                "My vote: Lisbon, then Porto. One train between two cities, four nights in each, and a return from Porto so you never retrace your steps. Spain is an excellent art-and-architecture alternative.",
                "我的推荐：里斯本，再到波尔图。两城之间乘一次火车，各住四晚，从波尔图回伦敦，不走回头路。喜欢艺术与建筑，也可选西班牙。",
              )}
            </p>
          </div>
        </section>

        <section className="a-map-section" id="a-map">
          <div className="a-wrap">
            <div className="a-section-heading">
              <div>
                <span className="a-kicker">
                  02 / {t("A REAL MAP, A FLEXIBLE PLAN", "真实地图，灵活计划")}
                </span>
                <h2>
                  {t("Let the journey", "让旅程")}{" "}
                  <em>{t("make sense.", "顺路而行。")}</em>
                </h2>
              </div>
              <p>
                {t(
                  "Prague before Vienna. Budapest after the concert. Then choose whether London is a family visit or an unnecessary detour.",
                  "先布拉格，再维也纳。音乐会后到布达佩斯，再决定伦敦是探亲一站，还是可以省去的绕路。",
                )}
              </p>
            </div>
            <div
              className="a-route-controls"
              role="group"
              aria-label={t("Travel via London or direct", "经伦敦或直飞")}
            >
              <button
                aria-pressed={viaLondon}
                onClick={() => setViaLondon(true)}
              >
                {t("Via London / family stop", "经伦敦 / 探亲中停")}
              </button>
              <button
                aria-pressed={!viaLondon}
                onClick={() => setViaLondon(false)}
              >
                {t("Direct / fewer flights", "直飞 / 少坐一次飞机")}
              </button>
            </div>
            <div className="a-map-layout">
              <div className="a-map-paper">
                <div className="a-map-title">
                  <Compass size={24} />
                  <span>
                    EUROPA<small>{t("An autumn atlas", "秋日地图册")}</small>
                  </span>
                  <span className="a-map-north">
                    N<br />↑
                  </span>
                </div>
                <svg
                  viewBox="0 0 960 710"
                  role="img"
                  aria-label={t(
                    `Map with country boundaries: ${stops.map((s) => s.city[0]).join(", ")}, returning to London.`,
                    `带国界的地图：${stops.map((s) => s.city[1]).join("、")}，最后返回伦敦。`,
                  )}
                >
                  <defs>
                    <pattern
                      id="a-grid"
                      width="48"
                      height="48"
                      patternUnits="userSpaceOnUse"
                    >
                      <path
                        d="M48 0H0V48"
                        fill="none"
                        stroke="#bfb298"
                        strokeWidth=".5"
                        opacity=".35"
                      />
                    </pattern>
                  </defs>
                  <rect width="960" height="710" fill="url(#a-grid)" />
                  {countries.map((c) => (
                    <path
                      key={c.code + c.name}
                      d={c.d}
                      fill={visited.has(c.code) ? "#d9b580" : "#e6ddc9"}
                      stroke="#a18e70"
                      strokeWidth="1.1"
                    >
                      <title>{c.name}</title>
                    </path>
                  ))}
                  {points.slice(1).map((point, i) => (
                    <path
                      key={i}
                      d={`M${points[i][0]},${points[i][1]} L${point[0]},${point[1]}`}
                      fill="none"
                      stroke={i < 6 ? "#7b392b" : "#3d6558"}
                      strokeWidth="3"
                      strokeDasharray={i === 3 || i >= 6 ? "7 5" : undefined}
                    />
                  ))}
                  <path
                    d={`M${points[points.length - 1].join(",")} Q${home[0] - 140},${home[1] + 100} ${home.join(",")}`}
                    fill="none"
                    stroke="#3d6558"
                    strokeWidth="2.5"
                    strokeDasharray="7 5"
                  />
                  {stops.map((s, i) => (
                    <g
                      key={s.city[0]}
                      transform={`translate(${points[i].join(",")})`}
                    >
                      <circle
                        r="12"
                        fill="#75372a"
                        stroke="#fff7e6"
                        strokeWidth="2"
                      />
                      <text
                        textAnchor="middle"
                        dy="4"
                        fill="#fff7e6"
                        fontSize="11"
                        fontWeight="700"
                      >
                        {i + 1}
                      </text>
                      <title>{p(s.city)}</title>
                    </g>
                  ))}
                  {!viaLondon && (
                    <g transform={`translate(${home.join(",")})`}>
                      <circle
                        r="7"
                        fill="#3d6558"
                        stroke="#fff7e6"
                        strokeWidth="2"
                      />
                      <text x="12" y="-5" className="a-map-label">
                        London
                      </text>
                    </g>
                  )}
                  {(
                    [
                      ["France", 2, 46],
                      ["Spain", -4, 38],
                      ["Portugal", -11, 39],
                      ["Italy", 13, 42],
                      ["Germany", 10, 52],
                      ["Norway", 9, 61.2],
                      ["Poland", 21, 53],
                      ["UK", -4, 54],
                    ] as [string, number, number][]
                  ).map(([label, x, y]) => {
                    const q = project([x, y]);
                    return (
                      <text
                        key={label}
                        x={q[0]}
                        y={q[1]}
                        textAnchor="middle"
                        className="a-map-country"
                      >
                        {label}
                      </text>
                    );
                  })}
                </svg>
                <p className="a-map-foot">
                  {t(
                    "Natural Earth country boundaries. Connectors show stop order, not exact tracks or flight paths. Numbered stops are listed alongside.",
                    "Natural Earth 国界数据。连线表示行程顺序，并非实际铁路线或航线。数字对应旁边的停留站。",
                  )}
                </p>
              </div>
              <div className="a-map-stops">
                <span className="a-kicker">{p(selected.subtitle)}</span>
                <ol>
                  {stops.map((s, i) => (
                    <li key={s.city[0]}>
                      <span>{String(i + 1).padStart(2, "0")}</span>
                      <div>
                        <strong>{p(s.city)}</strong>
                        <small>
                          {s.dates} · {s.nights} {t("nights", "晚")}
                        </small>
                      </div>
                    </li>
                  ))}
                </ol>
                <div className="a-map-return">
                  <Plane size={17} />
                  {t("6 Nov / home to London", "11月6日 / 返回伦敦")}
                </div>
              </div>
            </div>
            <details className="a-details">
              <summary>
                {t(
                  "What changed from the original journey?",
                  "与原版相比，调整了什么？",
                )}
              </summary>
              <p>
                {t(
                  "The Swiss chapter is shorter: two nights instead of four, Chur becomes a change of train, and the dedicated Lucerne mountain day is removed. Prague moves to 18-20 October, before Vienna. The Zurich-Prague flight is still unverified. This is a trade-off to achieve the new order, not an invitation to squeeze every original activity into fewer days. All original content remains in V1.",
                  "瑞士由四晚减为两晚，库尔改为换乘站，取消独立的卢塞恩登山日。布拉格移到10月18日至20日、维也纳之前。苏黎世至布拉格航班尚未核实。这是调整顺序的取舍，不是把所有活动硬塞进更短时间。原版 V1 保留全部内容。",
                )}
              </p>
            </details>
          </div>
        </section>

        <section className="a-wrap a-section" id="a-flights">
          <div className="a-section-heading">
            <div>
              <span className="a-kicker">
                03 / {t("THE FLIGHT NOTEBOOK", "航班手记")}
              </span>
              <h2>
                {t("A good fare.", "好票价，")}
                <br />
                <em>{t("An even better plan.", "更要好安排。")}</em>
              </h2>
            </div>
            <div>
              <p>
                {t(
                  "Real Ryanair search results for two adults, checked 10 September 2026. These are a snapshot, not live prices or held seats.",
                  "2026年9月10日查询的瑞安航空两位成人结果。价格为查询快照，不是实时票价，也未锁定座位。",
                )}
              </p>
              <a
                href="https://www.ryanair.com/gb/en/lp/promotion/flash-sale"
                target="_blank"
                rel="noopener noreferrer"
                className="a-source"
              >
                {t("Open the flash sale", "打开限时促销")}{" "}
                <ArrowUpRight size={14} />
              </a>
            </div>
          </div>
          <div className="a-sale-strip">
            <span>{t("SALE WINDOW", "促销时间")}</span>
            <p>
              {t(
                "Book by 11 Sep. Travel 11 Sep-31 Oct 2026. The November return is outside the sale window.",
                "9月11日前预订，适用出行期为2026年9月11日至10月31日。11月返程不在促销出行期内。",
              )}
            </p>
          </div>
          {isIberia ? (
            <>
              <div className="a-flight-intro">
                <h3>
                  {t(
                    viaLondon
                      ? "A family stop, then " + selected.subtitle[0]
                      : "The simpler route to " + selected.subtitle[0],
                    viaLondon
                      ? "经伦敦探亲，再去" + selected.subtitle[1]
                      : "直接前往" + selected.subtitle[1],
                  )}
                </h3>
                <span>{t("Comfortable-time shortlist", "优先舒适时刻")}</span>
              </div>
              <div className="a-flight-grid">
                {quotes.map((f, i) => (
                  <article className="a-flight" key={f.from + f.to}>
                    <div className="a-flight-top">
                      <span>
                        0{i + 1} /{" "}
                        {new Intl.DateTimeFormat("en-GB", {
                          day: "numeric",
                          month: "short",
                          timeZone: "UTC",
                        }).format(new Date(f.date + "T12:00:00Z"))}
                      </span>
                      <Plane size={17} />
                    </div>
                    <div className="a-airports">
                      <strong>{f.from}</strong>
                      <span>→</span>
                      <strong>{f.to}</strong>
                    </div>
                    <p>
                      {f.time} <small>{t("local time", "当地时间")}</small>
                    </p>
                    <small>{f.number} · Ryanair</small>
                    <div className="a-price">
                      <strong>{gbp(f.price, f.currency)}</strong>
                      <span>{t("per adult / Basic", "每成人 / 基础票价")}</span>
                    </div>
                    {f.currency !== "GBP" && (
                      <small>
                        {t("Original fare: ", "原币票价：")}
                        {money(f.price, f.currency)}
                      </small>
                    )}
                    <p className="a-cheaper">
                      {f.cheaper ? (
                        <>
                          {t("Lower-fare timing: ", "较低票价时刻：")}
                          {f.cheaper.time}: {gbp(f.cheaper.price, f.currency)}
                          {f.currency !== "GBP" && (
                            <> ({money(f.cheaper.price, f.currency)})</>
                          )}
                        </>
                      ) : (
                        t(
                          "A daytime direct flight, with no UK stop.",
                          "白天直飞，无需英国中停。",
                        )
                      )}
                    </p>
                    <a href={flightLink(f)} target="_blank" rel="noopener noreferrer">
                      {t("Recheck this flight", "重新查询此航班")}{" "}
                      <ArrowUpRight size={16} />
                    </a>
                  </article>
                ))}
              </div>
              <div className="a-total">
                <div>
                  <span className="a-kicker">
                    {t(
                      "FLIGHT-ONLY SUBTOTAL / TWO ADULTS",
                      "仅航班小计 / 两位成人",
                    )}
                  </span>
                  <p>≈ {money(totalGBP(quotes), "GBP")}</p>
                  <small>
                    {totalsByCurrency(quotes)
                      .map((f) => money(f.amount, f.currency))
                      .join(" + ")}
                  </small>
                </div>
                <small>
                  {t(
                    "Estimated GBP equivalent, not a checkout total. Excludes added bags, seats, payment/FX charges, trains, hotels and airport transfers. Total rounded once; rounded individual fares may differ by a penny.",
                    "估算英镑金额，并非结账总价。不含额外行李、选座、支付或换汇费用、火车、酒店与机场交通。总额仅在最后四舍五入，与逐项舍入可能相差一便士。",
                  )}
                </small>
              </div>
              <div className="a-editor-note">
                <p>
                  {t(
                    "Exchange-rate snapshot: ECB rates dated 9 September 2026, checked 10 September at 11:11 UTC. Latest published rates available at that check; not live. EUR 1 = GBP 0.85898; HUF 1,000 ≈ GBP 2.36016. Card and airline conversion rates may differ.",
                    "汇率快照：欧洲央行2026年9月9日参考汇率，9月10日11:11 UTC核对，为当时最新已发布汇率，并非实时。1欧元 = 0.85898英镑；1,000福林 ≈ 2.36016英镑。银行卡及航空公司换汇价格可能不同。",
                  )}{" "}
                  <a
                    className="a-source"
                    href={exchangeRates.sourcePage}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t("ECB source", "欧洲央行来源")} <ArrowUpRight size={13} />
                  </a>
                </p>
              </div>
              <div className="a-direct">
                <div>
                  <span className="a-kicker">
                    {t("THE IMPORTANT COMPARISON", "重要对比")}
                  </span>
                  <h3>
                    {t(
                      "London is a visit. Not a saving.",
                      "伦敦是探亲，不是省钱中转。",
                    )}
                  </h3>
                  <p>
                    {t(
                      `On 29 October, ${departure.from} to ${departure.to} directly is ${gbp(departure.price, departure.currency)} (${money(departure.price, departure.currency)}) per adult at ${departure.time}. That is less than the comfortable Budapest-London leg alone, before adding a second flight.`,
                      `10月29日，${departure.from} 直飞 ${departure.to}，每成人 ${gbp(departure.price, departure.currency)}（${money(departure.price, departure.currency)}），时刻 ${departure.time}。比舒适时刻的布达佩斯至伦敦单段还便宜，且无需另加一段航班。`,
                    )}
                  </p>
                  <p>
                    {t(
                      "If seeing family is the point, keep London. If the point is value and less fatigue, fly direct and stay one more night in Budapest.",
                      "若目的是探亲，就保留伦敦；若重视性价比与少劳累，建议直飞，在布达佩斯多住一晚。",
                    )}
                  </p>
                </div>
                <button
                  className="a-button a-green"
                  onClick={() => setViaLondon(!viaLondon)}
                >
                  {viaLondon
                    ? t("Compare direct", "比较直飞")
                    : t("Keep the London visit", "保留伦敦探亲")}{" "}
                  <ArrowRight size={17} />
                </button>
              </div>
            </>
          ) : (
            <div className="a-direct">
              <div>
                <h3>
                  {t(
                    "An idea, not a flight quote.",
                    "这是备选构想，非航班报价。",
                  )}
                </h3>
                <p>
                  {t(
                    "The researched fares are for Spain and Portugal. For this northern ending, check onward flights, rail connections and the 6 November London return before committing.",
                    "已查询的票价限于西班牙与葡萄牙。北方路线需另查后续航班、火车衔接及11月6日返伦敦交通。",
                  )}
                </p>
              </div>
              <button
                className="a-button a-green"
                onClick={() => choose("portugal")}
              >
                {t("See Portugal fares", "查看葡萄牙票价")}{" "}
                <ArrowRight size={16} />
              </button>
            </div>
          )}
          <div className="a-practical-grid">
            <article>
              <span>01</span>
              <h3>{t("Protect the stopover", "留好中停缓冲")}</h3>
              <p>
                {t(
                  "Separate tickets are not a protected connection. With London selected, collect bags and stay overnight. Add airport transfers and accommodation; Stansted is not central London.",
                  "分开买票并非受保护的联程。经伦敦时需取行李并过夜。计入机场交通与住宿；斯坦斯特德并不在伦敦市中心。",
                )}
              </p>
            </article>
            <article>
              <span>02</span>
              <h3>{t("Check entry permissions", "核对入境许可")}</h3>
              <p>
                {t(
                  "A UK stop leaves Schengen and Iberia re-enters it. Check UK entry/re-entry permission and, if visas are required, Schengen entries and validity. Do not assume a single-entry visa works.",
                  "英国中停意味着离开申根区，去伊比利亚又重新入境。核对英国入境/再次入境许可；若需签证，核实申根次数与有效期，单次签证未必可行。",
                )}
              </p>
            </article>
            <article>
              <span>03</span>
              <h3>{t("Book the whole picture", "看全程，不只看低价")}</h3>
              <p>
                {t(
                  "Compare both adults with the same baggage and seats. Recheck every leg before paying. Return quotes are separate one-way fares in EUR, not the GBP return-calendar prices.",
                  "按两位成人相同行李与座位需求比较。付款前重查每一段。这里返程为欧元单程报价，并非往返日历显示的英镑报价。",
                )}
              </p>
            </article>
          </div>
          <details className="a-details">
            <summary>
              {t(
                "Other dates and airport traps worth knowing",
                "其他日期与机场选择提醒",
              )}
            </summary>
            <p>
              {t(
                "Budapest-Stansted on 27 October: 15:00-16:35 at HUF 28,155 per adult (FR 1659). Cheaper than the 28 October afternoon flight, but it cuts Budapest short and adds a London night if departing on the 29th. Count that extra night before calling it a saving.",
                "10月27日布达佩斯至斯坦斯特德：15:00-16:35，FR 1659，每成人 HUF 28,155。比28日下午便宜，但会缩短布达佩斯停留，若29日再出发，则多一晚伦敦住宿。需计入该成本。",
              )}
            </p>
            <p>
              {t(
                "29 October outbound calendars: Stansted-Porto GBP 27.99, Stansted-Valencia (VLC) GBP 24.99, Stansted-Barcelona (BCN) GBP 26.19, Stansted-Faro GBP 19.99. These were checked in return searches, not retained as one-way quotes. Faro is the Algarve, not Lisbon or Porto. Castellon is not VLC; Girona and Reus are not BCN.",
                "10月29日往返搜索的去程日历：斯坦斯特德至波尔图 GBP 27.99、瓦伦西亚 VLC 24.99、巴塞罗那 BCN 26.19、法鲁 19.99。它们来自往返查询，未作为单程报价保留。法鲁位于阿尔加维，并非里斯本或波尔图；CDT 不是 VLC，赫罗纳和雷乌斯也不是 BCN。",
              )}
            </p>
            <p>
              {t(
                "Madrid-London on 6 November was much dearer than Barcelona-London in the checked return search. That is why the Spain plan runs Madrid first, Barcelona last. Moving the return to 7 November may change the comparison, but extends the trip.",
                "查询中，11月6日马德里返伦敦明显贵于巴塞罗那返伦敦，所以西班牙安排先马德里、后巴塞罗那。改为7日返程可能改变对比，但会延长旅程。",
              )}
            </p>
          </details>
        </section>

        <section className="a-journal-section" id="a-journal">
          <div className="a-wrap">
            <div className="a-section-heading">
              <div>
                <span className="a-kicker">
                  04 / {t("ROOM TO BE HERE", "留时间，感受当下")}
                </span>
                <h2>
                  {t("Days to", "值得")}{" "}
                  <em>{t("linger over.", "慢慢度过的日子。")}</em>
                </h2>
              </div>
              <p>{p(selected.caution)}</p>
            </div>
            <div className="a-journal">
              <figure>
                <Image
                  width={1200}
                  height={800}
                  sizes="(max-width: 540px) 340px, 500px"
                  src={`/images/${selected.image}.jpg`}
                  alt={p(selected.alt)}
                  loading="lazy"
                />
                <figcaption>{p(selected.title)}</figcaption>
              </figure>
              <div>
                {selected.stops.map((s, i) => (
                  <article key={s.city[0]}>
                    <span className="a-kicker">
                      {s.dates} / {s.nights} {t("NIGHTS", "晚")}
                    </span>
                    <h3>{p(s.city)}</h3>
                    <p>{p(s.note)}</p>
                    {i === 0 && (
                      <div className="a-rail">
                        <TrainFront size={17} />
                        {t(
                          "2 November / move once, then settle in again",
                          "11月2日 / 换一次城市，再安心住下",
                        )}
                      </div>
                    )}
                  </article>
                ))}
                <a
                  className="a-source"
                  href={selected.source}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t("Official destination inspiration", "官方目的地指南")}{" "}
                  <ArrowUpRight size={15} />
                </a>
              </div>
            </div>
            <div className="a-activity-grid">
              {selected.activities.map((a, i) => (
                <div key={a[0]}>
                  <span>0{i + 1}</span>
                  <p>{p(a)}</p>
                </div>
              ))}
            </div>
            <details className="a-details">
              <summary>
                {t(
                  "Read the earlier chapters: Florence to Budapest",
                  "查看前半程：佛罗伦萨至布达佩斯",
                )}
              </summary>
              <div className="a-core-grid">
                {core.map((s) => (
                  <article key={s.city[0]}>
                    <small>{s.dates}</small>
                    <h3>{p(s.city)}</h3>
                    <p>{p(s.note)}</p>
                  </article>
                ))}
              </div>
            </details>
          </div>
        </section>
        <section className="a-wrap a-handoff">
          <Leaf size={31} />
          <span className="a-kicker">
            {t("A PLAN TO MAKE TOGETHER", "一起商量，一起出发")}
          </span>
          <h2>
            {t("The best part?", "最美好的部分？")}{" "}
            <em>{t("Nothing is rushed.", "不必匆忙。")}</em>
          </h2>
          <p>
            {t(
              "Choose the ending. Agree about Berlin. Check the flights together. Then leave a little space for the unexpected.",
              "选择收尾路线，商定柏林取舍，一起核对航班，再留一点空间给不期而遇。",
            )}
          </p>
          <div>
            <button className="a-button a-green" onClick={download}>
              <Download size={16} />
              {t("Download this plan", "下载此方案")}
            </button>
            <button className="a-button a-outline" onClick={share}>
              {copied ? <Check size={16} /> : <ArrowUpRight size={16} />}
              <span aria-live="polite">
                {copied
                  ? t("Link copied", "链接已复制")
                  : t("Share this version", "分享此版本")}
              </span>
            </button>
          </div>
        </section>
      </main>
      <footer className="a-footer">
        <div className="a-wrap">
          <a className="a-brand" href="/v2">
            <Leaf size={22} /> The Grand Tour
          </a>
          <p>
            {t(
              "For Mum & Dad. With room for a little wonder.",
              "献给爸爸妈妈，留一份空间给惊喜。",
            )}
          </p>
          <div>
            <Link href="/">{t("Original itinerary", "原版行程")}</Link>
            <a href="/v2/credits">
              {t("Art, map & research credits", "艺术、地图与资料来源")}
            </a>
          </div>
          <small>
            {t(
              "Private planning page. No booking service. Prices checked 10 Sep 2026; availability can change.",
              "私人规划页面，非预订服务。票价查询于2026年9月10日，余票随时变化。",
            )}
          </small>
        </div>
      </footer>
    </div>
  );
}
