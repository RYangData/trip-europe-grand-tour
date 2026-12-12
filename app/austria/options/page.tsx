"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { hotels as allHotels } from "@/lib/austria-hotels";
import { options, mucCouple, mucSolo, closures, notes, FLIGHTS, BUDGET, PHOTOS, PHOTO_CREDITS, photoKeyFor, aud, type Option, type Stop } from "@/lib/austria";
import "../austria.css";
import TripShell from "../../_site/TripShell";
import { redact } from "../../_site/Hidden";

const DayRouteMap = dynamic(() => import("../DayRouteMap"), { ssr: false, loading: () => <div className="at-map at-map-loading" /> });
const OptionMap = dynamic(() => import("../OptionMap"), { ssr: false, loading: () => <div className="at-map at-map-loading" /> });

function Photo({ k, alt, className = "" }: { k: string | null; alt: string; className?: string }) {
  if (!k || !PHOTOS[k]) return <div className={`at-ph at-ph-empty ${className}`} aria-hidden />;
  return (
    <figure className={`at-ph ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={PHOTOS[k]} alt={alt} loading="lazy" />
    </figure>
  );
}

function StopRow({ s }: { s: Stop }) {
  const meta = [s.price, s.hours].filter(Boolean).join(" · ");
  const alt = s.time === "—";
  return (
    <li className={`at-stop ${alt ? "alt" : ""} ${s.foliage ? "foliage" : ""}`}>
      <Photo k={s.photo ?? photoKeyFor(s.name)} alt={s.name} className="at-ph-stop" />
      <div>
        <div className="at-stop-head">
          <span className="at-time">{s.time}</span>
          <b>{s.name}</b>
          <span className={`at-v ${s.verified ? "ok" : ""}`}>{s.verified ? "verified" : "unverified"}</span>
          {s.lat && s.lng ? <a className="at-gm" href={`https://www.google.com/maps?q=${s.lat},${s.lng}`} target="_blank" rel="noopener noreferrer" title="Open in Google Maps">↗ maps</a>
            : !/work from|works remotely|^drive |^leave |return car|arrive muc/i.test(s.name) ? <a className="at-gm" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.name.replace(/\s*[—–(].*$/, "") + " Austria")}`} target="_blank" rel="noopener noreferrer" title="Open in Google Maps">↗ maps</a> : null}
        </div>
        {s.why && <p>{s.why}</p>}
        {meta && <small>{meta}</small>}
      </div>
    </li>
  );
}

function OptionCard({ o }: { o: Option }) {
  const [open, setOpen] = useState(o.id === "Z");
  const HERO_PREF: Record<string, string> = { Z: "filzmoos_hofalm", A: "hohensalzburg", B: "hallstatt", D: "konigssee", E: "stwolfgang", F: "edelweissspitze", G: "achensee", H: "seegrube" };
  const heroKey = PHOTOS[HERO_PREF[o.id]] ? HERO_PREF[o.id] : (o.pins.filter((p) => !/Munich|MUC|airport/i.test(p.n)).map((p) => photoKeyFor(p.n)).find((k) => k && PHOTOS[k]) ?? null);
  const moves = new Set(o.days.filter((d) => ["Fri", "Sat", "Sun"].includes(d.label)).map((d) => d.base)).size - 1;
  return (
    <section className="at-opt" id={`opt${o.id}`}>
      <div className="at-hero" style={heroKey ? { backgroundImage: `url(${PHOTOS[heroKey]})` } : undefined}>
        <div className="at-hero-in">
          <span className="at-letter">{o.id}{o.id === "Z" ? " · OUR PICK" : ""}</span>
          <h2>{o.name}</h2>
          <p>{o.tagline}</p>
        </div>
      </div>
      {o.routeGeom ? <DayRouteMap pins={o.pins} routes={o.routeGeom} photos={PHOTOS} photoKeyFor={photoKeyFor} /> : <OptionMap pins={o.pins} photos={PHOTOS} photoKeyFor={photoKeyFor} />}
      <div className="at-legend">
        <span><i style={{ background: "#8a8273" }} />Thu</span><span><i style={{ background: "#172d3b" }} />Fri</span><span><i style={{ background: "#9f783e" }} />Sat</span><span><i style={{ background: "#315a4f" }} />Sun</span><span><i style={{ background: "#4b2935" }} />Mon</span>
        <span>· numbered in visiting order · tap a pin for its photo</span>
      </div>
      <div className="at-body">
        <p className="at-verdict">{o.verdict}</p>
        {o.id === "Z" && <p className="at-foliage-note">🍁 <b>Autumn colour for Tessie</b> — seven stops are flagged with the leaf and shaded gold in the day-by-day: Filzmoos Hofalm (the big one — amber larch hillsides, Almsee reflection), Ramsau plateau, Gosausee at dusk, Hallstatt's lake road maples, Mirabell's chestnuts, Maria Alm's larch slopes, the Krimml woods. Peak larch is mid–late October; Saturday's forecast dusting of snow on gold larches would be the photo of the trip.</p>}
        <div className="at-cols">
          <div><h5>Suits</h5><p>{o.suits}</p></div>
          <div><h5>Pros</h5><ul>{o.pros.map((p) => <li key={p}>{p}</li>)}</ul></div>
          <div><h5>Cons</h5><ul className="con">{o.cons.map((p) => <li key={p}>{p}</li>)}</ul></div>
        </div>
        <p className="at-drive">≈ {o.drivingHours} h at the wheel Fri→Mon · hotel moves: {Math.max(moves, 0)} · weather risk: {o.weather}</p>
        {o.forecast && (
          <div className="at-wx">
            <h5 className="at-h5">Weather &amp; what to wear — forecast pulled {o.forecast.checkedAt}</h5>
            {o.days.filter((d) => o.forecast!.days[d.date]).map((d) => { const w = o.forecast!.days[d.date]; return (
              <div className="at-wx-day" key={d.date}>
                <p className="at-wx-head"><b>{d.label} {d.date.slice(8)} Oct</b> — {w.headline}</p>
                <div className="at-wx-places">
                  {w.places.map((pl) => (
                    <div key={pl.where}><small>{pl.where}</small><ul>{pl.slots.map((sl) => <li key={sl}>{sl}</li>)}</ul></div>
                  ))}
                </div>
                <p className="at-wx-wear">{w.wear}</p>
              </div>
            ); })}
            <p className="at-fine">Hourly from Open-Meteo at each stop's own altitude (model elevation in brackets). Mountain forecasts 3 days out are indicative — re-check grossglockner.at and bergfex the night before. 🍁 marks the autumn-colour stops.</p>
          </div>
        )}
        <button className="at-toggle" onClick={() => setOpen(!open)}>{open ? "Hide day by day" : "Show day by day"}</button>
        {open && (
          <div className="at-days">
            {o.days.map((d) => (
              <div className="at-day" key={d.date}>
                <h4>{d.label} {d.date.slice(8)} Oct <span>stay: {d.base}</span></h4>
                <ul>{d.stops.map((s, i) => <StopRow key={i} s={s} />)}</ul>
              </div>
            ))}
          </div>
        )}
        <h5 className="at-h5">Where to stay — {o.id === "Z" ? "Zell am See & Kaprun, 4 adults, 2 separate rooms" : `2 rooms, ≤ A$${BUDGET.capAUD.toLocaleString()} (≈ €${BUDGET.capEUR})`} for Fri 23 → Mon 26 Oct</h5>
        {o.id === "Z" ? (
          <>
            <table className="at-table"><tbody>
              {allHotels.filter((h) => h.region === "Zell am See / Kaprun" && h.twoRooms).sort((a, b) => a.total - b.total).slice(0, 8).map((h) => (
                <tr key={h.name}>
                  <td><a href={h.url} target="_blank" rel="noopener noreferrer">{h.name}</a><br /><small>{h.town} · {h.score} · {h.why}{h.breakfast ? " · breakfast incl." : ""}</small></td>
                  <td className="num"><b style={h.fits ? { color: "var(--green)" } : undefined}>€{h.total.toLocaleString()}</b><br /><small>≈ A${aud(h.total).toLocaleString()}</small></td>
                  <td><small>{h.roomPriced.slice(0, 60)}</small></td>
                </tr>
              ))}
            </tbody></table>
            <p className="at-fine">Live Booking.com, 20 Oct, 4 adults / 2 rooms / 3 nights. Nothing in Zell am See itself with two 4★ rooms came in under €900 — the cheapest is Upside Down Town Hotel Neue Post at €964 (breakfast incl.). Full list with map: <Link href="/austria/hotels">/austria/hotels</Link>.</p>
          </>
        ) : o.hotels.length ? (
          <table className="at-table"><tbody>
            {o.hotels.map((h) => (
              <tr key={h.name}>
                <td><a href={h.url} target="_blank" rel="noopener noreferrer">{h.name}</a><br /><small>{h.where} · {h.score} · {h.kind === "hotel" ? "hotel" : "apartment, 2 bedrooms"}</small></td>
                <td className="num">€{h.total.toLocaleString()}<br /><small>≈ A${aud(h.total).toLocaleString()}</small></td>
                <td><small>{h.cfg.slice(0, 70)}</small></td>
              </tr>
            ))}
          </tbody></table>
        ) : <p className="at-nohotel">{o.noHotel}</p>}
      </div>
    </section>
  );
}

export default function AustriaOptions() {
  const ranked = options.filter((o) => o.id !== "Z");
  return (
    <TripShell current="austria">
    <main className="at">
      <header className="at-top">
        <Link href="/austria" className="at-back">← Back to the plan (Option Z)</Link>
        <p className="eyebrow">ARCHIVE · THE OTHER SIX OPTIONS · NOT THE PLAN</p>
        <h1>Options we didn't pick<br /><em>kept for reference</em></h1>
        <p className="at-lede">These were the alternatives considered before settling on Zell am See (Option Z). Prices and hours were verified 19–20 Oct 2026 and are not being kept up to date. The live plan is <Link href="/austria">here</Link>.</p>
        <div className="at-flights">
          <div><small>OUT · {FLIGHTS.out.date.toUpperCase()} · {FLIGHTS.airline.toUpperCase()} · REF {redact(FLIGHTS.ref)}</small><b>{FLIGHTS.out.from} → {FLIGHTS.out.to}</b><small>{FLIGHTS.out.dur} nonstop · {FLIGHTS.fare}</small></div>
          <div><small>BACK · {FLIGHTS.back.date.toUpperCase()}</small><b>{FLIGHTS.back.from} → {FLIGHTS.back.to}</b><small>{FLIGHTS.back.dur} · be at MUC by ~18:00 · {redact(FLIGHTS.price)} total</small></div>
        </div>
        <p className="at-hotels-link"><Link href="/austria/hotels">→ hotel map (66 four-star options)</Link></p>
      </header>

      <section className="at-card">
        <h3>At a glance — ranked</h3>
        <table className="at-table"><thead><tr><th>Option</th><th>2 rooms ≤ A$1.5k</th><th>Driving</th><th>Weather risk</th></tr></thead><tbody>
          {ranked.map((o) => (
            <tr key={o.id}><td><a href={`#opt${o.id}`}><b>{o.id}</b> {o.name}</a><br /><small>{o.verdict.split(" — ")[0]}</small></td><td>{o.inBudget ? "✓" : "✗ over"}</td><td>{o.drivingHours} h</td><td>{o.weather.split(" — ")[0]}</td></tr>
          ))}
        </tbody></table>
      </section>

      <section className="at-card">
        <h3>Thursday night — Richard &amp; Tessie land 23:20, sleep by the airport, car Friday morning</h3>
        <table className="at-table"><thead><tr><th>Hotel (2 adults)</th><th>Price</th><th>Score</th></tr></thead><tbody>
          {mucCouple.map((h) => <tr key={h.name}><td><a href={h.url} target="_blank" rel="noopener noreferrer">{h.name}</a><br /><small>{h.dist}</small></td><td className="num">{h.total ? `€${h.total}` : "check link"}</td><td>{h.score}</td></tr>)}
        </tbody></table>
        <p className="at-fine">Live Booking.com, 19 Oct, review ≥ 8.0. All need a shuttle or €15–25 taxi after a late landing — confirm the shuttle runs at midnight. Collect the hire car Friday morning, not at 23:30. If you'd rather walk from the terminal: {mucSolo[0]?.name} ({mucSolo[0]?.total ? `€${mucSolo[0].total}` : ""}).</p>
      </section>

      {ranked.map((o) => <OptionCard key={o.id} o={o} />)}

      <section className="at-card">
        <h3>What's open — and what isn't — on 22–26 Oct (verified 19 Oct)</h3>
        <ul className="at-plain">{closures.map((c) => <li key={c}>{c}</li>)}</ul>
      </section>
      <section className="at-card">
        <h3>Things worth knowing</h3>
        <ul className="at-plain">{notes.map((n) => <li key={n}>{n}</li>)}</ul>
      </section>
      <footer className="at-foot">
        Opening hours and prices from official operator sites on 19 Oct 2026 unless marked unverified. Hotel prices are live Booking.com card totals, same day. Drive times OSRM free-flow — add 20–30% Fri/Mon. Photos: Wikimedia Commons unless credited: {Object.entries(PHOTO_CREDITS).filter(([, c]) => c !== "Wikimedia Commons").map(([k, c]) => `${k.replace(/_/g, " ")} — ${c}`).join("; ")}. Nothing is booked.
      </footer>
    </main>
    </TripShell>
  );
}
