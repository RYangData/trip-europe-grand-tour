"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import React, { useEffect, useMemo, useState } from "react";
import { GDAYS, GPHOTOS, GWX, GFACTS, GDAY_COLOR, GBOARD, GTRAINS, GCHECKED, GGUIDE, GSTAY, GWALKS, type GStop, type GDay, placeQuery, cityOfLat, GZH_TITLE } from "@/lib/granada";
import "./spain.css";
import Passes, { PassStrip, PEOPLE } from "./Passes";
import TripShell, { WinLink } from "../_site/TripShell";
import { amiri } from "../_site/fonts";
import { Hidden, redact } from "../_site/Hidden";

const SpainMap = dynamic(() => import("./SpainMap"), { ssr: false, loading: () => <div className="gr-map gr-map-loading">Loading map…</div> });

const WXWORD: Record<number, string> = { 0: "clear", 1: "mostly clear", 2: "partly cloudy", 3: "overcast", 45: "fog", 48: "fog", 51: "light drizzle", 53: "drizzle", 55: "drizzle", 61: "light rain", 63: "rain", 65: "heavy rain", 80: "showers", 81: "showers", 95: "thunder" };
const cityOf = (date: string) => date <= "2026-11-06" ? "Málaga" : date <= "2026-11-08" ? "Granada" : date <= "2026-11-10" ? "Madrid" : "Barcelona";
const CITY_COLOR: Record<string, string> = { "Málaga": "#1e5a6e", "Granada": "#8d2f22", "Madrid": "#b8893a", "Barcelona": "#2f6b4f" };
const colorFor = (d: GDay) => CITY_COLOR[cityOf(d.date)] ?? GDAY_COLOR[d.label];
const fmt = (d: string, o: Intl.DateTimeFormatOptions) => new Date(d + "T12:00:00").toLocaleDateString("en-GB", o);
const keyTime = (d: GDay) => d.stops.find((s) => /→|flies|Avant|AVE|Iryo|coach|Ryanair/i.test(s.name) && /^\d/.test(s.time))?.time ?? d.stops.find((s) => /^\d/.test(s.time))?.time ?? "";
const todayISO = () => new Date().toISOString().slice(0, 10);
const modeOf = (d: GDay) => { const s = d.stops.find((x) => /→|flies|Avant|AVE|Iryo|coach|Ryanair/i.test(x.name) && /^\d/.test(x.time)); if (!s) return "Start"; return /Ryanair|flies|fly/i.test(s.name) ? "Fly" : /coach|ALSA/i.test(s.name) ? "Coach" : /Avant|AVE|Iryo|Ouigo|train/i.test(s.name) ? "Train" : "First"; };
const OPTION_LINKS: Record<string, { n: string; u: string }[]> = {
  A: [{ n: "Buy · ALSA", u: "https://www.alsa.com/en/home" }, { n: "Compare times · CheckMyBus", u: "https://www.checkmybus.com/granada/madrid" }, { n: "Movelia", u: "https://www.movelia.es/en" }],
  B: [{ n: "Iberia", u: "https://www.iberia.com/gb/" }, { n: "Google Flights AGP → MAD 8 Nov", u: "https://www.google.com/travel/flights?q=Flights%20from%20AGP%20to%20MAD%20on%202026-11-08%20one%20way" }],
};
const TRIP_START = "2026-11-05", TRIP_END = "2026-11-13";
const BOOKINGS: { id: string; what: string; when: string; url: string; label: string; urgency?: string; booked?: boolean }[] = [
  { id: "hotel_malaga", what: "Serenay Málaga Hotel — BOOKED (Booking.com [code hidden], [address hidden], [phone hidden])", when: "Thu 5", url: "https://www.google.com/maps/search/?api=1&query=Serenay+M%C3%A1laga+Hotel", label: "Map", booked: true },
  { id: "alhambra_night", what: "Alhambra night Gardens & Generalife 20:00 ×4 — BOOKED ([code hidden])", when: "Sat 7", url: "", label: "", booked: true },
  { id: "alhambra", what: "Alhambra guided tour with Nasrid tickets — Mum & Dad, Sun 09:00 — BOOKED ([code hidden])", when: "Sun 8", booked: true, url: "https://tickets.alhambra-patronato.es/en/", label: "Alhambra", urgency: "sells out" },
  { id: "avant", what: "Avant Málaga → Granada 20:20 ×4 — BOOKED ([code hidden], coach 1, seats [seats hidden])", when: "Fri 6", booked: true, url: "https://www.renfe.com/es/en", label: "Renfe" },
  { id: "alsa", what: "ALSA Supra coach Granada → Madrid 15:00 ×4 — BOOKED (Omio [code hidden], seats [seats hidden])", when: "Sun 8", booked: true, url: "https://www.alsa.com/en/", label: "ALSA" },
  { id: "bounce", what: "Bounce luggage Tue 11:15–16:00 · Bluster Souvenirs, Calle Bailén 7 — BOOKED ([price hidden], 6 bags)", when: "Tue 10", booked: true, url: "", label: "Bounce" },
  { id: "iryo", what: "iryo Tue 17:22 Atocha → Sants ×3 — BOOKED ([code hidden], [price hidden], quiet coach, car 8, seats [seats hidden])", when: "Tue 10", booked: true, url: "https://iryo.eu", label: "iryo" },
  { id: "palacio", what: "Palacio Real Tue 14:30 ×3 — BOOKED ([code hidden], Palace + Royal Collections gallery)", when: "Tue 10", booked: true, url: "https://entradas.patrimonionacional.es", label: "Palacio Real" },
  { id: "zambra", what: "Zambra Los Tarantos 21:15 + pick-up (€36.91 pp)", when: "Sat 7", url: "https://cuevaslostarantos.com", label: "Los Tarantos" },
  { id: "guell", what: "Park Güell Thu 10:00 ×3 — BOOKED ([code hidden], [price hidden], named tickets)", when: "Thu 12", booked: true, url: "https://parkguell.barcelona/en/buy-tickets", label: "Park Güell" },
  { id: "batllo", what: "Casa Batlló Blue 10:00 ×3 — BOOKED ([code hidden], Dragon's Rooftop + exhibition)", when: "Wed 11", booked: true, url: "https://www.casabatllo.es/en/tickets/", label: "Casa Batlló" },
  { id: "hotel_granada", what: "Eurostars San Antón, Granada Fri–Sun (2 rooms) — BOOKED ([address hidden])", when: "Fri 6", url: "https://www.google.com/maps/search/?api=1&query=Eurostars+San+Ant%C3%B3n+Granada", label: "Map", booked: true },
  { id: "airbnb_madrid", what: "Madrid Airbnb, Argüelles, Sun–Tue — BOOKED · DO the guest-registration form (Airbnb thread) + tell the host your arrival time", when: "Sun 8", url: "https://www.google.com/maps/search/?api=1&query=Arg%C3%BCelles%2C+Madrid", label: "Map", booked: true },
  { id: "hotel_bcn", what: "Hotel Barcelona Tue 10 → Fri 13 (Eixample, near Passeig de Gràcia)", when: "Tue 10", url: "", label: "", urgency: "not booked" },
  { id: "prado", what: "Prado Mon 13:30 ×3 General — BOOKED ([code hidden], [price hidden])", when: "Mon 9", booked: true, url: "https://www.museodelprado.es/en/visit-the-museum", label: "Prado" },
  { id: "sagrada", what: "Sagrada Família 16:45 ×3 — BOOKED (Tiqets [code hidden]; Klook no. [code hidden])", when: "Wed 11", url: "", label: "", booked: true },
  { id: "pedrera", what: "La Pedrera — not released; Open-Date ticket as hedge", when: "Thu 12", url: "https://www.lapedrera.com/en/tickets", label: "La Pedrera" },
  { id: "bernabeu", what: "Bernabéu tour — November not on sale yet (€37)", when: "Tue 10", url: "https://www.realmadrid.com/en-US/tour-bernabeu", label: "Real Madrid" },
];
// Counted from the passes, for the primary button's hover line.
const PASS_CODES = PEOPLE.reduce((n, p) => n + p.passes.length, 0);
const DAYNUM = (w: string) => parseInt(w.split(" ")[1] || "0", 10);
BOOKINGS.sort((a, b) => DAYNUM(a.when) - DAYNUM(b.when));
function useChecks() {
  const [c, setC] = useState<Record<string, boolean>>({});
  useEffect(() => { try { setC(JSON.parse(localStorage.getItem("spain-bookings") || "{}")); } catch {} }, []);
  const toggle = (id: string) => setC((p) => { const n = { ...p, [id]: !p[id] }; localStorage.setItem("spain-bookings", JSON.stringify(n)); return n; });
  return { c, toggle };
}

function Photo({ k, alt, big = false }: { k?: string | null; alt: string; big?: boolean }) {
  const p = k ? GPHOTOS[k] : null;
  if (!p) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <figure className={`gr-ph ${big ? "big" : ""}`}><img src={p.url} alt={alt} loading="lazy" /><figcaption><a href={p.page} target="_blank" rel="noopener noreferrer">Commons</a></figcaption></figure>;
}

function Chip({ kind, children }: { kind: "ok" | "warn" | "wait" | "alert" | "bus" | "neutral" | "opt" | "who-p" | "who-rt"; children: React.ReactNode }) {
  return <span className={`gr-chip ${kind}`}>{children}</span>;
}

function Stop({ s, i, zh }: { s: GStop; i: number; zh?: boolean }) {
  const alert = s.name.startsWith("⚠");
  const meta = [s.price, s.hours].filter(Boolean).join(" · ").replace(/\s*\((unverified|unverified for this [^)]*)\)/gi, "");
  const inSpain = s.lat > 35 && s.lat < 44;
  return (
    <li className={`gr-stop ${alert ? "alert" : ""} ${s.optional ? "optional" : ""} ${s.moorish ? "moor" : ""} ${s.photo && GPHOTOS[s.photo] ? "" : "nophoto"}`}>
      <Photo k={s.photo} alt={s.name} />
      <div className="gr-stop-body">
        <div className="gr-stop-head">
          <span className="gr-time">{s.time}</span>
          <h4>{i + 1}. {redact(s.name.replace(/^⚠\s*/, ""))}</h4>
        </div>
        <div className="gr-stop-chips">
          {alert && <Chip kind="alert">Disruption</Chip>}
          {s.bus && <Chip kind="bus">{/^(taxi|train|plane|coach|bus)$/i.test(s.bus) ? s.bus : `Bus ${s.bus}`}</Chip>}
          {(s.who === "parents" || s.who === "Mum & Dad") && <Chip kind="who-p">Mum &amp; Dad</Chip>}{s.who === "rt" && <Chip kind="who-rt">Richard &amp; Tessie</Chip>}{(s.who === "Richard" || s.who === "Tessie") && <Chip kind="who-rt">{s.who} only</Chip>}{s.optional && <Chip kind="opt">Optional</Chip>}<Chip kind={s.verified ? "ok" : "warn"}>{s.verified ? "Verified" : "Unverified"}</Chip>
          {inSpain && <a className="gr-gm" href={s.gmaps || placeQuery(s.name, cityOfLat(s.lat, s.lng))} target="_blank" rel="noopener noreferrer">{s.gmaps ? "Meeting point · Google Maps ↗" : "Google Maps ↗"}</a>}
        </div>
        {s.intro && <p className="gr-intro">{s.intro}</p>}
        {zh && s.zh && <p className="gr-zh" lang="zh">{redact(s.zh)}</p>}
        <p>{redact(s.why)}</p>
        {meta && <small className="gr-meta">{redact(meta)}</small>}
        {s.passes && s.passes !== "hotel" && <PassStrip kind={s.passes} />}
      </div>
    </li>
  );
}

function Options({ stops }: { stops: GStop[] }) {
  return (
    <li className="gr-options">
      <p className="gr-options-label">Choose one</p>
      <div className="gr-options-grid">
        {stops.map((s) => (
          <article key={s.time} className="gr-option">
            <span className="gr-option-letter">{s.time}</span>
            <h4>{s.name.replace(/^Option [A-C] — /, "")}</h4>
            <p>{s.why}</p>
            <small className="gr-meta">{s.price}</small>
            {OPTION_LINKS[s.time] && <div className="gr-option-links">{OPTION_LINKS[s.time].map((l) => <a key={l.u} className="gr-buy" href={l.u} target="_blank" rel="noopener noreferrer">{l.n} ↗</a>)}</div>}
          </article>
        ))}
      </div>
    </li>
  );
}

function FoodSection() {
  return (
    <section className="gr-day gr-food" id="food" style={{ "--day": "#8d2f22" } as React.CSSProperties}>
      <header className="gr-day-head">
        <div className="gr-day-when"><span className="gr-day-dow">Food</span><span className="gr-day-date">Barcelona</span><span className="gr-day-city">Tue 10 – Fri 13</span></div>
        <div className="gr-day-title">
          <h2>Where to eat in Barcelona — the Reddit thread, sorted, plus the dessert must-tries</h2>
          <p className="gr-day-base"><b>How to use</b> Filter by the tabs (Tapas · Restaurants · Fine dining · Wine &amp; vermouth · Dessert); the list is sorted by walk time from the flat; tap a row to jump to it on the map, &quot;Open in Maps&quot; for directions. Pin letters: <b>T</b> tapas · <b>E</b> restaurant · <b>F</b> fine dining (book) · <b>B</b> wine/vermouth · <b>D</b> dessert · <b>H</b> our flat. Notes are the Redditors&apos; words where quoted; hours are unverified unless stated — check before crossing town.</p>
        </div>
      </header>
      <div className="gr-day-map"><SpainMap active="food" onPick={() => {}} embedded /></div>
      <div className="gr-food-notes">
        <p className="gr-prose small"><b>Already in the plan:</b> El Xampanyet, Cal Pep, Bodega La Puntual (Thu crawl) · La Pubilla (Wed lunch) · Casa Lolea (near the flat). <b>Reddit&apos;s loudest votes:</b> Bar Cañete (×4, book), Güell Tapas (×3), Bodega La Puntual (×2), Bar Brutal (×2), Franca (×3), Berbena, Blavis, Cal Pep. <b>Flagged as tourist trap by one local:</b> Vinitus — Maleducat suggested instead. <b>Dessert rule from the thread:</b> churros are breakfast or merienda (17:00–19:00), never dessert — Petritxol street (Dulcinea, La Pallaresa) or Granja Viader is the place; the churro burger at Masia de Sabor is the viral one.</p>
      </div>
    </section>
  );
}

function Day({ d, id }: { d: GDay; id: string }) {
  const wx = GWX[d.date];
  const bcn = d.date >= "2026-11-11";
  const [zh, setZh] = useState(false);
  const hero = d.hero && GPHOTOS[d.hero] ? d.hero : d.stops.map((s) => s.photo).find((k) => k && GPHOTOS[k]);
  const col = colorFor(d);
  const rows: React.ReactNode[] = [];
  const opts = d.stops.filter((s) => ["A", "B", "C"].includes(s.time));
  let n = 0; let optsDone = false;
  // Consecutive "Richard" / "Mum & Dad" stops render side by side: Richard's detour left, the parents' plan right.
  let split: { r: React.ReactNode[]; p: React.ReactNode[] } | null = null;
  const flush = (key: string) => {
    if (!split) return;
    rows.push(<li key={key} className="gr-split"><div className="gr-split-col r"><div className="gr-split-head">Richard — away</div><ol>{split.r}</ol></div><div className="gr-split-col p"><div className="gr-split-head">Mum &amp; Dad — the plan</div><ol>{split.p}</ol></div></li>);
    split = null;
  };
  d.stops.forEach((s, i) => {
    if (["A", "B", "C"].includes(s.time)) { if (!optsDone) { rows.push(<Options key="opts" stops={opts} />); optsDone = true; } return; }
    const side = s.who === "Richard" ? "r" : s.who === "Mum & Dad" ? "p" : null;
    if (side) { if (!split) split = { r: [], p: [] }; split[side].push(<Stop key={i} s={s} i={n++} zh={bcn && zh} />); return; }
    flush(`split-${i}`);
    rows.push(<Stop key={i} s={s} i={n++} zh={bcn && zh} />);
  });
  flush("split-end");
  return (
    <section className="gr-day" id={id} style={{ "--day": col } as React.CSSProperties}>
      <header className="gr-day-head">
        <div className="gr-day-when">
          <span className="gr-day-dow">{fmt(d.date, { weekday: "long" })}</span>
          <span className="gr-day-date">{fmt(d.date, { day: "numeric", month: "long" })}</span>
          <span className="gr-day-city">{cityOf(d.date)}</span>
        </div>
        <div className="gr-day-title">
          <h2>{redact(d.title)}</h2>
          {bcn && <div className="gr-zh-bar"><button type="button" className={`gr-zh-toggle ${zh ? "on" : ""}`} onClick={() => setZh((v) => !v)} aria-pressed={zh}>{zh ? "中文说明：开" : "中文 · Chinese notes"}</button>{zh && GZH_TITLE[d.date] && <span className="gr-zh-title" lang="zh">{GZH_TITLE[d.date]}</span>}</div>}
          <p className="gr-day-base"><b>Sleep</b> {redact(d.base)}{wx && <> · <b>Weather</b> {Math.round(wx.hi)}°/{Math.round(wx.lo)}° {WXWORD[wx.code] ?? "mixed"}, rain {wx.rain}% · sunset {wx.sunset}</>}</p>
        </div>
        {hero && <Photo k={hero} alt={d.title} big />}
      </header>
      <div className="gr-day-map"><SpainMap active={d.date} onPick={() => {}} embedded /></div>
      <ol className="gr-stops">{rows}</ol>
    </section>
  );
}

export default function Spain() {
  const today = todayISO();
  const initial = today >= TRIP_START && today <= TRIP_END ? today : TRIP_START;
  const [active, setActive] = useState<string>(initial);
  const { c: checks, toggle } = useChecks();
  const todayDay = GDAYS.find((d) => d.date === initial)!;
  const done = BOOKINGS.filter((b) => checks[b.id] || b.booked).length;
  const dayIds = useMemo(() => Object.fromEntries(GDAYS.map((d) => [d.date, `day-${d.date}`])), []);

  useEffect(() => {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id.replace("day-", "")); });
    }, { rootMargin: "-40% 0px -55% 0px" });
    document.querySelectorAll(".gr-day").forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  const pick = (d: string) => {
    setActive(d);
    if (d !== "trip") window.history.replaceState(null, "", `#day-${d}`);
  };

  return (
    <TripShell current="spain" className={amiri.variable}>
    <main className="gr">
      <header className="gr-mast">
        <div className="gr-mast-top">
          <Link href="/" className="gr-back">← The Grand Tour</Link>
          <span className="gr-mast-meta">Checked {GCHECKED}</span>
        </div>
        <div className="gr-mast-grid">
          <div>
            <p className="gr-eyebrow">Spain · 5 → 13 November 2026 · Richard, Tessie, Mum &amp; Dad</p>
            <h1><span className="gr-ar" lang="ar">الأندلس</span>Málaga · Granada · Madrid · Barcelona</h1>
            <p className="gr-lede"><span className="gr-flag muted">Tonight: Serenay Málaga, booked</span> <a href="#now" className="gr-flag">{done}/{BOOKINGS.length} booked</a> <span className="gr-flag muted">Sun: coach 15:00 booked</span> <span className="gr-flag muted">2 rail legs replaced</span></p>
            <div className="gt-mast-actions">
              <WinLink href="#passes" label="Show the passes" win={`${PASS_CODES} codes · ${PEOPLE.length} people`} />
            </div>
          </div>
          <table className="gr-flights"><tbody>
            <tr><th>Out</th><td>Thu 5</td><td>STN → AGP</td><td className="num">19:50 → 23:45</td><td>FR 8162</td></tr>
            <tr><th>Mum &amp; Dad</th><td>Fri 6</td><td>BER → AGP</td><td className="num muted">TBC</td><td className="muted">easyJet / Eurowings</td></tr>
            <tr><th>Tessie</th><td>Mon 9</td><td>MAD T1 → STN</td><td className="num">21:25 → 22:55</td><td>FR 5997</td></tr>
            <tr><th>Home</th><td>Fri 13</td><td>BCN T2 → LTN (parents) · STN (Richard)</td><td className="num">13:45 → 15:10</td><td>FR7808 <Hidden what="code hidden" /> <span className="muted">· Richard FR 8217 13:40 TBC</span></td></tr>
          </tbody></table>
        </div>
      </header>

      <nav className="gr-rail" aria-label="Days">
        <a href="#map" className={`gr-rail-item util ${active === "trip" ? "on" : ""}`} onClick={() => setActive("trip")}>
          <span className="gr-rail-dow">Map</span><span className="gr-rail-city">Whole trip</span>
        </a>
        {GDAYS.map((d) => (<React.Fragment key={d.date}>
          <a href={`#${dayIds[d.date]}`} className={`gr-rail-item ${active === d.date ? "on" : ""} ${today === d.date ? "today" : ""}`} style={{ "--day": colorFor(d) } as React.CSSProperties} onClick={() => setActive(d.date)}>
            <span className="gr-rail-dow">{fmt(d.date, { weekday: "short" })} {fmt(d.date, { day: "numeric" })}</span>
            <span className="gr-rail-city">{cityOf(d.date)}</span>
            <span className="gr-rail-time">{modeOf(d)} {keyTime(d)}</span>
          </a>
          {d.date === "2026-11-10" && <a href="#food" className={`gr-rail-item util food ${active === "food" ? "on" : ""}`} onClick={() => setActive("food")}><span className="gr-rail-dow">Food</span><span className="gr-rail-city">Barcelona</span><span className="gr-rail-time">Tapas · sweets</span></a>}
        </React.Fragment>))}
        <a href="#now" className="gr-rail-item util"><span className="gr-rail-dow">Now</span><span className="gr-rail-city">Alerts · to do</span></a>
        <a href="#board" className="gr-rail-item util"><span className="gr-rail-dow">Tickets</span><span className="gr-rail-city">Board</span></a>
        <a href="#trains" className="gr-rail-item util"><span className="gr-rail-dow">Trains</span><span className="gr-rail-city">Stations</span></a>
        <a href="#guide" className="gr-rail-item util"><span className="gr-rail-dow">Guide</span><span className="gr-rail-city">See · eat</span></a>
      </nav>

      <section className="gr-now" id="now">
        <div className="gr-now-col gr-now-today">
          <p className="gr-eyebrow">{today === initial ? "Today" : "First day"} · {fmt(initial, { weekday: "long", day: "numeric", month: "long" })} · {cityOf(initial)}</p>
          <h3>{todayDay.title}</h3>
          <ol className="gr-today">
            {todayDay.stops.filter((s) => /^\d/.test(s.time)).slice(0, 5).map((s) => <li key={s.time + s.name}><span className="gr-time">{s.time}</span><span>{s.name.split(" — ")[0].replace(/^⚠\s*/, "")}</span></li>)}
          </ol>
          <p className="gr-prose small"><b>Sleep</b> {redact(todayDay.base)} · <a href={`#day-${initial}`}>Full day ↓</a></p>
          {todayDay.stops.filter((s) => s.passes && s.passes !== "hotel").map((s) => <div key={s.time} className="gr-now-strip"><p className="gr-eyebrow" style={{ marginTop: 14 }}>{s.time} · {s.name.split(" · ")[0].split(" — ")[0]}</p><PassStrip kind={s.passes!} /></div>)}
          <p className="gr-eyebrow" style={{ marginTop: 16 }}>Disruption · verified 5 Nov</p>
          <ul className="gr-legs">
            <li><Chip kind="alert">No train</Chip><span className="gr-leg-fix"><b>Sun 8 · ALSA coach Granada → Madrid ~17:30</b><small>AVE suspended since the Urda collision (28 Oct); est. reopening 14 Nov · book in the list →</small></span></li>
            <li><Chip kind="alert">Renfe strike</Chip><span className="gr-leg-fix"><b>Tue 10 · iryo 06171 Atocha 17:22 → Sants 20:42 — BOOKED, <Hidden what="code hidden" /></b><small>Renfe drivers&apos; total stoppage; Iryo/Ouigo unaffected</small></span></li>
            <li><Chip kind="wait">General strike</Chip><span className="gr-leg-fix"><b>Wed 11 · Barcelona</b><small>Metro runs; re-check sight hours that morning</small></span></li>
          </ul>
        </div>
        <div className="gr-now-col">
          <p className="gr-eyebrow">Book · {done}/{BOOKINGS.length} done</p>
          <ul className="gr-checks">
            {BOOKINGS.map((b) => (
              <li key={b.id} className={checks[b.id] || b.booked ? "done" : ""}>
                <label><input type="checkbox" checked={!!checks[b.id] || !!b.booked} disabled={!!b.booked} onChange={() => toggle(b.id)} /><span className="gr-check-when">{b.when}{b.urgency && <Chip kind="alert">{b.urgency}</Chip>}</span><span className="gr-check-what">{redact(b.what)}</span></label>
                {b.url && <a className="gr-buy" href={b.url} target="_blank" rel="noopener noreferrer">{b.label} ↗</a>}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Passes />

      <section className="gr-mapcard" id="map">
        <SpainMap active={active} onPick={pick} />
      </section>

      {GDAYS.map((d) => <React.Fragment key={d.date}><Day d={d} id={dayIds[d.date]} />{d.date === "2026-11-10" && <FoodSection />}</React.Fragment>)}

      <section className="gr-card" id="stay">
        <p className="gr-eyebrow">Granada hotel · Fri 6 → Sun 8 · 2 rooms · booked</p>
        <h3>{redact(GSTAY.zone)}</h3>
        <p className="gr-prose">{GSTAY.why}</p>
        <ul className="gr-list gr-two">
          {GSTAY.hotels.map((h) => <li key={h[0]}><b>{h[0]}</b> — {h[1]}<small>{h[2]}</small></li>)}
        </ul>
        <p className="gr-options-label" style={{ marginTop: 14 }}>On foot from the hotel (OSRM, flat city — add 20% for the parents)</p>
        <table className="gr-table gr-walks"><tbody>
          {GWALKS.map((w) => <tr key={String(w[0])} className={Number(w[1]) > 30 ? "dead" : ""}><td>{w[0]}</td><td className="num">{w[1]} min</td><td className="num">{w[2]} km</td><td>{Number(w[1]) > 30 ? "taxi ≈ €8–10" : Number(w[1]) > 20 ? "walk or C31/C32 minibus" : "walk"}</td></tr>)}
        </tbody></table>
        <p className="gr-prose small"><a href="https://www.google.com/maps/search/?api=1&query=Eurostars+San+Ant%C3%B3n+Granada" target="_blank" rel="noopener noreferrer">Hotel on Google Maps ↗</a> · <a href="https://www.google.com/maps/dir/?api=1&origin=Eurostars+San+Ant%C3%B3n+Granada&destination=Plaza+Isabel+la+Cat%C3%B3lica+Granada&travelmode=walking" target="_blank" rel="noopener noreferrer">Walk to the C30 stop ↗</a></p>
      </section>

      <section className="gr-card" id="board">
        <p className="gr-eyebrow">Booking board · 4 adults · checked {GCHECKED}</p>
        <h3>On sale, sold out, or not released yet</h3>
        <ul className="gr-board">
          {GBOARD.map((b) => {
            const st = b.status;
            const tone = /^UNVERIFIED|^PHONE/.test(st) ? "warn" : /NOT RELEASED|NOT YET/.test(st) ? "wait" : /^VERIFIED|^ON SALE|AVAILABLE/.test(st) ? "ok" : "warn";
            const label = tone === "ok" ? "On sale" : tone === "wait" ? "Not released" : /^PHONE/.test(st) ? "Phone" : "Unverified";
            return (
              <li className="gr-board-row" key={b.item}>
                <div className="gr-board-main">
                  <Chip kind={tone as "ok" | "warn" | "wait"}>{label}</Chip>
                  <span className="gr-board-city">{b.city}</span>
                  <h4>{redact(b.item)}</h4>
                  <span className="gr-board-price">{redact(b.price)}</span>
                  <a className="gr-buy" href={b.official_url} target="_blank" rel="noopener noreferrer">{b.official} ↗</a>
                </div>
                <p className="gr-board-status">{redact(b.status)}</p>
                <details className="gr-alts"><summary>{b.alts.length} alternatives checked</summary>
                  <ul>{b.alts.map((a) => <li key={a.n}>{a.u ? <a href={a.u} target="_blank" rel="noopener noreferrer">{a.n} ↗</a> : a.n}{a.p && a.p !== "—" ? ` · ${a.p}` : ""} · <i>{a.st}</i></li>)}</ul>
                </details>
              </li>
            );
          })}
        </ul>
        <p className="gr-prose small">Robots get blocked (GetYourGuide, Tiqets, Headout, Prado, Alhambra): where that happened the row says so instead of guessing. &quot;Not released&quot; means every date showed unavailable including today — inventory not opened, not sold out.</p>
      </section>

      <section className="gr-card" id="trains">
        <p className="gr-eyebrow">Trains &amp; transfers · stations · last departures</p>
        <h3>Where to go and the last one you can catch</h3>
        {GTRAINS.map((t) => (
          <div className="gr-train" key={t.leg}>
            <h4>{t.leg}</h4>
            <p className="gr-train-st"><b>From</b> {t.from} · <b>To</b> {t.to}</p>
            <table className="gr-table"><tbody>
              {t.rows.map((r) => <tr key={r[0] + r[1]} className={/~~|STRIKE RISK/.test(r[0]) ? "dead" : /LAST/.test(r[0]) ? "last" : /our pick/.test(r[0]) ? "pick" : ""}><td>{r[0].startsWith("~~") ? <s>{r[0].replace(/~~/g, "")}</s> : redact(r[0])}</td><td className="num">{r[1]}</td><td className="num">→ {r[2]}</td><td className="num">{r[3]}</td><td className="num">{redact(r[4])}</td><td className="num">{r[5] ? <a className="gr-buy" href={r[5]} target="_blank" rel="noopener noreferrer">buy ↗</a> : ""}</td></tr>)}
            </tbody></table>
            {t.links && <p className="gr-train-links"><b>Tickets:</b> {t.links.map((l, i) => <span key={l[1]}>{i > 0 && " · "}<a href={l[1]} target="_blank" rel="noopener noreferrer">{l[0]} ↗</a></span>)}</p>}
            <p className="gr-prose small">{t.note}</p>
          </div>
        ))}
      </section>

      <section className="gr-card" id="guide">
        <p className="gr-eyebrow">Must-see &amp; where to eat · by city</p>
        <div className="gr-guide">
          {GGUIDE.map((g) => (
            <article className="gr-guide-city" key={g.city}>
              <h4>{g.city} <small>{g.sub}</small></h4>
              <p className="gr-guide-label">See</p>
              <ul className="gr-list gr-guide-list">{g.see.map((r) => <li key={r[0]}>{r[3] ? <a href={r[3]} target="_blank" rel="noopener noreferrer"><b>{r[0]} ↗</b></a> : <b>{r[0]}</b>} — {r[1]}<small>{r[2]}</small></li>)}</ul>
              <p className="gr-guide-label">Eat</p>
              <ul className="gr-list gr-guide-list">{g.eat.map((r) => <li key={r[0]}><b>{r[0]}</b> — {r[1]}<small>{r[2]}</small></li>)}</ul>
            </article>
          ))}
        </div>
      </section>

      <section className="gr-card" id="tickets">
        <p className="gr-eyebrow">Alhambra · the one thing that sells out</p>
        <ul className="gr-list">
          <li><b>Alhambra General {GFACTS.alhambra.general}</b> pp — Nasrid Palaces (timed), Alcazaba, Generalife. Nasrid slot ~11:00 Saturday; 4 tickets in 4 names; passports checked at the Nasrid door.</li>
          <li><b>Dobla de Oro {GFACTS.alhambra.doblaDeOro}</b> adds Sunday&apos;s Albaicín monuments (Bañuelo, Dar al-Horra, Corral del Carbón) — worth it if you&apos;d pay for two.</li>
          <li><b>Night visit {GFACTS.alhambra.night}</b> — {GFACTS.alhambra.nightHours}; collides with the zambra, pick one.</li>
          <li>{GFACTS.alhambra.hours}. {GFACTS.alhambra.rule}. Only <a href={GFACTS.alhambra.shop} target="_blank" rel="noopener noreferrer">tickets.alhambra-patronato.es ↗</a>; if sold out, a Civitatis tour with tickets is the fallback.</li>
        </ul>
      </section>

      <p className="gr-fine">Photos: Wikimedia Commons, credited on hover, vetted for subject and quality; nothing from stock libraries. <i>Verified</i> = checked on the operator&apos;s own site on the date shown; <i>unverified</i> = plausible, check before relying on it. Austria leg: <Link href="/austria">/austria</Link>.</p>
    </main>
    </TripShell>
  );
}
