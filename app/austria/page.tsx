"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { options, mucCouple, FLIGHTS, PHOTOS, PHOTO_CREDITS, photoKeyFor, aud, type Stop, type Day } from "@/lib/austria";
import { hotels as allHotels } from "@/lib/austria-hotels";
import "./austria.css";
import TripShell, { WinLink } from "../_site/TripShell";
import { Hidden, redact } from "../_site/Hidden";
import { richardList, tessieList } from "@/lib/austria-packing";

const DayRouteMap = dynamic(() => import("./DayRouteMap"), { ssr: false, loading: () => <div className="at-map at-map-loading" /> });

const Z = options.find((o) => o.id === "Z")!;
// Counted from the two lists, for the primary button's hover line.
const PACK_ITEMS = [...richardList, ...tessieList].reduce((n, g) => n + g.items.length, 0);
const DAY_COLOR: Record<string, string> = { Thu: "#8a8273", Fri: "#172d3b", Sat: "#9f783e", Sun: "#315a4f", Mon: "#4b2935" };
const WX_ICON: Record<string, string> = { clear: "☀️", "mostly clear": "🌤", "partly cloudy": "⛅", overcast: "☁️", fog: "🌫", "light rain": "🌦", rain: "🌧", showers: "🌦", "light snow": "🌨", snow: "❄️" };

function Photo({ k, url, alt, className = "" }: { k?: string | null; url?: string; alt: string; className?: string }) {
  const src = url ?? (k && PHOTOS[k]) ?? null;
  if (!src) return <div className={`at-ph at-ph-empty ${className}`} aria-hidden />;
  // eslint-disable-next-line @next/next/no-img-element
  return <figure className={`at-ph ${className}`}><img src={src} alt={alt} loading="lazy" /></figure>;
}

function wxIcon(sky: string) { for (const k in WX_ICON) if (sky.includes(k)) return WX_ICON[k]; return "·"; }

function StopRow({ s, i }: { s: Stop; i: number }) {
  const meta = [s.price, s.hours].filter(Boolean).join(" · ");
  const alt = s.time === "—";
  const walk = s.why.match(/🚶[^.]*(\.[^.]*)?/)?.[0];
  const why = s.why.replace(/🚶.*$/, "").replace(/^🍁[^.]*\.\s*/, "");
  const leaf = s.why.match(/^🍁([^.]*\.)/)?.[1];
  return (
    <li className={`at-stop at-stop-xl ${alt ? "alt" : ""} ${s.foliage ? "foliage" : ""}`} id={`stop-${s.lat}-${s.lng}`}>
      <Photo k={s.photo ?? photoKeyFor(s.name)} alt={s.name} className="at-ph-xl" />
      <div>
        <div className="at-stop-head">
          <span className="at-time">{s.time}</span>
          <b>{i + 1}. {s.name}</b>
          <span className={`at-v ${s.verified ? "ok" : ""}`}>{s.verified ? "verified" : "unverified"}</span>
          {s.lat && s.lng && <a className="at-gm" href={`https://www.google.com/maps?q=${s.lat},${s.lng}`} target="_blank" rel="noopener noreferrer">↗ maps</a>}
        </div>
        {leaf && <p className="at-leaf">🍁 {leaf}</p>}
        {why && <p>{why}</p>}
        {walk && <p className="at-walk">{walk}</p>}
        {meta && <small>{meta}</small>}
      </div>
    </li>
  );
}

type Walk = { name: string; km?: number; min?: number; gainM?: number; surface?: string; parentsOK?: boolean; autumn?: boolean; lat?: number; lng?: number; photo?: { url: string; credit?: string } | null };
type Food = { name: string; what: string; address?: string; hours?: string; lat?: number; lng?: number };
type Enriched = { summary?: string; wear?: string; walks?: Record<string, Walk[]>; food?: Food[] };

function DayDeepDive({ d, idx }: { d: Day; idx: number }) {
  const fc = Z.forecast?.days[d.date];
  const en = (Z as unknown as { enriched?: Record<string, Enriched> }).enriched?.[d.label] ?? {};
  const [showWx, setShowWx] = useState(false);
  const hero = d.stops.map((s) => s.photo ?? photoKeyFor(s.name)).find((k) => k && PHOTOS[k] && !/muc|work/.test(k));
  return (
    <section className="at-dd" id={`day-${d.label}`} style={{ borderTopColor: DAY_COLOR[d.label] }}>
      <div className="at-dd-hero" style={hero ? { backgroundImage: `url(${PHOTOS[hero]})` } : undefined}>
        <div className="at-dd-hero-in">
          <span className="at-letter" style={{ borderColor: DAY_COLOR[d.label] }}>{d.label.toUpperCase()} {d.date.slice(8)} OCT</span>
          <h2>{d.label === "Thu" ? "Fly in" : d.label === "Fri" ? "Salzburg, then 30 min to the Airbnb" : d.label === "Sat" ? "The autumn day — Gosausee, Hallstatt, the Filzmoos larches" : d.label === "Sun" ? "Castle, Zell, then the Grossglockner in the afternoon window" : "Work, the Golling waterfall, home"}</h2>
          <p>sleep: {d.base}{Z.routeGeom?.[d.label] ? ` · ${Math.floor(Z.routeGeom[d.label].min / 60)}h${String(Z.routeGeom[d.label].min % 60).padStart(2, "0")} driving · ${Z.routeGeom[d.label].km} km` : ""}</p>
        </div>
      </div>
      <div className="at-dd-body">
        {en.summary && <p className="at-dd-summary">{en.summary}</p>}
        {fc && (
          <div className="at-dd-wx">
            <div className="at-dd-wx-row">
              <b>{fc.headline.split(" — ")[0]}</b>
              <span>{fc.headline.split(" — ").slice(1).join(" — ")}</span>
              <button className="at-mini" onClick={() => setShowWx(!showWx)}>{showWx ? "hide hourly" : "hourly by stop"}</button>
            </div>
            <p className="at-dd-wear">{en.wear ?? fc.wear}</p>
            {showWx && (
              <div className="at-wx-places">
                {fc.places.map((pl) => (
                  <div key={pl.where}><small>{pl.where}</small><ul>{pl.slots.map((sl) => <li key={sl}>{wxIcon(sl)} {sl}</li>)}</ul></div>
                ))}
              </div>
            )}
          </div>
        )}
        <ul className="at-dd-stops">{d.stops.map((s, i) => <StopRow key={i} s={s} i={i} />)}</ul>
        {en.walks && Object.keys(en.walks).length > 0 && (
          <div className="at-walks">
            <h5 className="at-h5">Walk options — pick by legs and weather</h5>
            {Object.entries(en.walks).map(([place, ws]) => (
              <div className="at-walk-group" key={place}>
                <h6>{place}</h6>
                <div className="at-walk-cards">
                  {ws.map((w) => (
                    <div className={`at-walk-card ${w.parentsOK === false ? "hard" : ""}`} key={w.name}>
                      <Photo url={w.photo?.url} alt={w.name} className="at-ph-walk" />
                      <b>{w.autumn ? "🍁 " : ""}{w.name}</b>
                      <small>{[w.km && `${w.km} km`, w.min && `${w.min} min`, w.gainM != null && `${w.gainM} m up`, w.surface].filter(Boolean).join(" · ")}</small>
                      <span className={`at-tag ${w.parentsOK === false ? "" : "ok"}`}>{w.parentsOK === false ? "for the fit ones" : "parents OK"}</span>
                      {w.lat && w.lng && <a className="at-gm" href={`https://www.google.com/maps?q=${w.lat},${w.lng}`} target="_blank" rel="noopener noreferrer">↗ maps</a>}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
        {en.food && en.food.length > 0 && (
          <div className="at-food">
            <h5 className="at-h5">Eat &amp; drink</h5>
            <ul>{en.food.map((f) => <li key={f.name}><b>{f.name}</b> — {f.what}{f.address ? ` · ${f.address}` : ""}{f.hours ? ` · ${f.hours}` : ""}{f.lat && f.lng && <a className="at-gm" href={`https://www.google.com/maps?q=${f.lat},${f.lng}`} target="_blank" rel="noopener noreferrer">↗ maps</a>}</li>)}</ul>
          </div>
        )}
      </div>
    </section>
  );
}

export default function Austria() {
  const days = Z.days.filter((d) => d.label !== "Thu");
  return (
    <TripShell current="austria">
    <main className="at">
      <header className="at-top">
        <Link href="/" className="at-back">← The Grand Tour</Link>
        <p className="eyebrow">ACTUAL TRIP · AUSTRIA · THU 22 → MON 26 OCT 2026</p>
        <h1>The Austrian Alps<br /><em>with Mum and Dad</em></h1>
        <p className="at-lede">One base, nothing repacked: an Airbnb under the Tennengebirge at Scheffau, 30 minutes from Salzburg and under 45 from Hallstatt and Gosausee. Friday: Salzburg for the famous bites and dinner. Saturday: the Salzkammergut–Dachstein loop — Gosausee, Hallstatt, Ramsau, the Filzmoos larches — ordered to the weather. Sunday: the Grossglockner High Alpine Road, early. Monday: work, the Golling waterfall, Munich. Car-first, short walks, famous bites.</p>

        <div className="gt-mast-actions">
          <WinLink href="/austria/packing" label="Open the packing lists" win={`${PACK_ITEMS} items · 2 lists`} />
        </div>

        <nav className="at-quick" aria-label="Quick links">
          <span className="at-quick-label">JUMP TO</span>
          <a href="#passes">Boarding passes</a><a href="#flights">Flights</a><a href="#stays">Airbnb</a><a href="#card">🎫 Tennengau card</a><a href="#tolls">🛣️ Tolls</a><a href="#glance">Days at a glance</a><a href="#map">Route map</a><a href="#sun-options">Sun · 3 ways</a>
          <a href="#day-Fri" style={{ borderColor: DAY_COLOR.Fri }}>Fri</a><a href="#day-Sat" style={{ borderColor: DAY_COLOR.Sat }}>Sat</a><a href="#day-Sun" style={{ borderColor: DAY_COLOR.Sun }}>Sun</a><a href="#day-Mon" style={{ borderColor: DAY_COLOR.Mon }}>Mon</a>
          <span className="at-quick-label">OPEN</span>
          <Link href="/austria/packing">Packing lists</Link>
          <a href="https://www.google.com/maps/search/?api=1&query=Scheffau+am+Tennengebirge" target="_blank" rel="noopener noreferrer">Airbnb in Maps ↗</a>
          <a href="https://shop.asfinag.at/en/toll-products/digital-vignette/10-day-vignette-car" target="_blank" rel="noopener noreferrer">Buy vignette ↗</a>
          <a href="https://www.grossglockner.at/en/shop/tickets" target="_blank" rel="noopener noreferrer">Grossglockner ticket ↗</a>
          <a href="https://www.grossglockner.at/en/for-your-visit/webcam-weather" target="_blank" rel="noopener noreferrer">Pass webcams ↗</a>
          <Link href="/austria/options">Other options (archive)</Link>
          <Link href="/spain">Next leg: Spain →</Link>
        </nav>

        <div className="at-passes" id="passes">
          {[
            { who: "Richard", img: "/austria/boarding/boarding-p1.png" },
            { who: "Tessie", img: "/austria/boarding/boarding-p2.png" },
          ].map((pz) => (
            <section className="at-pass" key={pz.who}>
              <div className="at-pass-code">
                <a href={pz.img} target="_blank" rel="noopener noreferrer">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={pz.img} alt={`Boarding pass barcode for ${pz.who}, blurred for privacy`} />
                </a>
                <small>Barcode blurred for privacy</small>
              </div>
              <div className="at-pass-body">
                <p className="eyebrow">BOARDING PASS · LUFTHANSA LH 2481 · THU 22 OCT 2026</p>
                <h3>{pz.who}</h3>
                <div className="at-pass-grid">
                  <div><small>FROM · TERMINAL 2</small><b>LHR T2</b><span>Heathrow Terminal 2 (The Queen's Terminal) — Star Alliance</span></div>
                  <div><small>TO · TERMINAL 2</small><b>MUC T2</b><span>Munich Terminal 2 — Lufthansa hub; SOLLER hotel 4 km</span></div>
                  <div><small>DEPARTS</small><b>20:25</b><span>arrives 23:20</span></div>
                  <div><small>SEAT</small><b><Hidden what="seat hidden" /></b><span>Economy · Group 3</span></div>
                  <div><small>BOARDING</small><b>20:00</b><span>gate closes 20:10</span></div>
                  <div><small>BAG DROP</small><b>D1–D10</b><span>until 19:40 · carry-on 8 kg + personal item</span></div>
                </div>
                <small className="at-pass-foot">Booking <Hidden what="code hidden" /> · Eco Basic · API sec. no. <Hidden what="number hidden" /></small>
              </div>
            </section>
          ))}
        </div>

        <div className="at-flights" id="flights">
          <div><small>OUT · {FLIGHTS.out.date.toUpperCase()} · {FLIGHTS.airline.toUpperCase()} · REF {redact(FLIGHTS.ref)}</small><b>{FLIGHTS.out.from} T2 → {FLIGHTS.out.to} T2</b><small>{FLIGHTS.out.dur} nonstop · {FLIGHTS.fare} · bag drop D1–D10 until 19:40</small></div>
          <div><small>BACK · {FLIGHTS.back.date.toUpperCase()}</small><b>{FLIGHTS.back.from} T2 → {FLIGHTS.back.to} T2</b><small>{FLIGHTS.back.dur} · Lufthansa flies from MUC Terminal 2 · return the car by 18:00 · {redact(FLIGHTS.price)} total</small></div>
        </div>

        <section className="at-stays" id="stays">
          <h3>Stays &amp; practicals</h3>

          <div className="at-stay booked">
            <div className="at-stay-head"><span className="at-tag ok">BOOKED</span><b>Thu 22 Oct · 1 night</b><span>SOLLER Business Hotel — Munich Airport</span></div>
            <ul className="at-list">
              <li><b>Room:</b> Business Comfort Double · <Hidden what="price hidden" />, paid, non-refundable · breakfast €25 pp extra</li>
              <li><b>Address:</b> Hallbergmoos, by Munich Airport <a className="at-gm" href="https://www.google.com/maps/search/?api=1&query=SOLLER+Business+Hotel+Hallbergmoos" target="_blank" rel="noopener noreferrer">↗ maps</a> · <Hidden what="street address hidden" /> <Hidden what="phone hidden" /></li>
              <li><b>Check-in</b> 15:00–00:00 — we land 23:20, so go straight there · conf. <Hidden what="code hidden" /></li>
            </ul>
          </div>

          <div className="at-stay">
            <div className="at-stay-head"><span className="at-tag ok">BOOKED</span><b>Fri 23 → Mon 26 Oct · 3 nights</b><span>Airbnb — Scheffau am Tennengebirge</span></div>
            <ul className="at-list">
              <li><b>Address:</b> Scheffau am Tennengebirge <Hidden what="street address hidden" /> <a className="at-gm" href="https://www.google.com/maps/search/?api=1&query=Scheffau+am+Tennengebirge" target="_blank" rel="noopener noreferrer">↗ maps</a></li>
              <li><b>Getting there:</b> A10 Tauern motorway → exit Golling/Abtenau → B162 towards Abtenau ≈ 4 km</li>
              <li><b>Drive times from the door</b>
                <ul>
                  <li>Salzburg 30 min · Munich Airport 2h05</li>
                  <li>Gosausee 34 min · Hallstatt 42 min · Filzmoos Hofalm 1h02</li>
                  <li>Grossglockner toll 1h19 · Königssee 36 min · Hohenwerfen 19 min</li>
                  <li>Golling — Spar, Döllerer, waterfall — 8–10 min</li>
                </ul>
              </li>
              <li><b>To do</b>
                <ul>
                  <li><b>Fri:</b> shop at the <b>Spar in Golling</b> on the way in — thermos, breakfast things, car snacks. Open Sat; <b>shut Mon</b> (National Day)</li>
                  <li><b>Before you lose signal:</b> copy check-in time, host contact and door code from the Airbnb app</li>
                  <li><b>Ask the host today</b> for the Tennengau card email (below)</li>
                </ul>
              </li>
            </ul>
          </div>

          <div className="at-stay" id="card">
            <div className="at-stay-head"><span className="at-tag">FREE FROM THE HOST</span><b>🎫 Tennengau+ Card &amp; Guest Mobility Ticket</b><span>show at the till</span></div>
            <ul className="at-list">
              <li><b>How it arrives:</b> the host emails a link with two tabs. <b>Open it from the email</b> — screenshots are rejected</li>
              <li><b>Free public transport</b> across all of Salzburg state, arrival → departure day
                <ul>
                  <li>S3 Golling-Abtenau ↔ Salzburg every 30 min, ~30 min; last train back after midnight</li>
                  <li>Golling station 8 min from the Airbnb, free parking</li>
                  <li>We're driving — but it's there if anyone wants a Salzburg beer without a designated driver</li>
                  <li><b>Not valid</b> in Upper Austria (Hallstatt, Gosau) or Germany (Königssee)</li>
                </ul>
              </li>
              <li><b>Discounts on this plan</b> (marked 🎫 in the days)
                <ul>
                  <li>Golling waterfall €7 → <b>€6</b> · Lammerklamm gorge, Scheffau €10 → <b>€9</b></li>
                  <li>Hohenwerfen castle + falconry — reduced · Salzachöfen gorge — reduced</li>
                  <li>Salzburg Zoo €17 → €15.50 · Keltenmuseum Hallein €9.50 → €8.50 · hiking map €8 → €6.50</li>
                  <li>Salzwelten <i>Salzburg</i> (Hallein, 25 min) — code <b>Tennengau25</b>. Not Hallstatt's mine</li>
                </ul>
              </li>
              <li><b>Not covered:</b> Hallstatt Salzwelten · Gosaukammbahn · Hofalm toll · Grossglockner toll · Königssee boat</li>
            </ul>
          </div>

          <div className="at-stay" id="tolls">
            <div className="at-stay-head"><span className="at-tag">THREE SEPARATE PAYMENTS</span><b>🛣️ Tolls</b><span>≈ €54.80 total · €12.80 + €5.50 + €36.50</span></div>
            <ul className="at-list">
              <li><b>1 · Austrian 10-day digital vignette, car — €12.80</b> <a href="https://shop.asfinag.at/en/toll-products/digital-vignette/10-day-vignette-car" target="_blank" rel="noopener noreferrer">↗ buy</a>
                <ul>
                  <li><b>Where it's needed:</b> A1 from the Walserberg border, and the A10 Salzburg ↔ Golling ↔ Bischofshofen — <b>Fri, Sun, Mon</b></li>
                  <li><b>When to buy:</b> at MUC once you have the hire-car plate, before the border. 1-day and 10-day are <b>valid immediately</b>; the 18-day wait only applies to 2-month/annual</li>
                  <li>Hire cars from Munich don't include it · 3 × 1-day would be €28.80</li>
                  <li>No Sondermaut on your route — the Tauern/Katschberg tolled section starts at Flachau, south of your exit · Germany's A8 is free</li>
                </ul>
              </li>
              <li><b>2 · Hofalm toll road, Filzmoos — €5.50 per car</b> <a href="https://filzmoos.at/en/services/toll-road-hofalm.html" target="_blank" rel="noopener noreferrer">↗</a>
                <ul><li><b>Sat</b> · pay at the barrier, no pre-buy</li></ul>
              </li>
              <li><b>3 · Grossglockner High Alpine Road day ticket — €36.50 per car</b> (autumn rate from 15 Oct; €46.50 in summer) <a href="https://www.grossglockner.at/en/shop/tickets" target="_blank" rel="noopener noreferrer">↗ buy</a>
                <ul>
                  <li><b>Sun</b> · card at the Ferleiten booth, or pre-buy online · covers every car park on the road incl. KFJ-Höhe · <b>open 06:00–19:30, last entry 18:45</b> on the 25th (08–17 only from the 27th)</li>
                  <li>Check it's open at breakfast: <a href="https://www.grossglockner.at/en/for-your-visit/webcam-weather" target="_blank" rel="noopener noreferrer">live webcams &amp; weather ↗</a></li>
                </ul>
              </li>
              <li><b>Free roads:</b> B162 · Pass Gschütt · Hallstatt · Ramsau · B166 · B311</li>
              <li><b>Parking to expect:</b> Salzburg garage ≈ €20 · Hallstatt P1 ≈ €10 · Gosausee a few euros · Königssee ≈ €8</li>
            </ul>
          </div>

          <p className="at-fine"><Link href="/austria/packing"><b>→ Packing lists</b> (Richard &amp; Tessie, shared ticks, built for the forecast)</Link> · Hotel research archive (62 four-star options, no longer needed): <Link href="/austria/hotels">/austria/hotels</Link> · The six options we didn't pick: <Link href="/austria/options">archive</Link>.</p>
        </section>
      </header>

      {/* Day summary strip */}
      <section className="at-card" id="glance">
        <h3>The four days at a glance</h3>
        <div className="at-strip">
          {days.map((d) => {
            const fc = Z.forecast?.days[d.date];
            const en = (Z as unknown as { enriched?: Record<string, Enriched> }).enriched?.[d.label];
            const r = Z.routeGeom?.[d.label];
            return (
              <a className="at-strip-day" href={`#day-${d.label}`} key={d.label} style={{ borderTopColor: DAY_COLOR[d.label] }}>
                <b>{d.label} {d.date.slice(8)} Oct</b>
                <p>{en?.summary ?? d.stops.filter((s) => s.time !== "—").slice(1, 5).map((s) => s.name.split(" — ")[0]).join(" → ")}</p>
                <small>{r ? `${Math.floor(r.min / 60)}h${String(r.min % 60).padStart(2, "0")} driving · ` : ""}sleep {d.base}{fc ? ` · ${fc.headline.split(" — ")[1]?.split(".")[0]}` : ""}</small>
              </a>
            );
          })}
        </div>
        <p className="at-foliage-note">🍁 <b>Autumn colour for Tessie</b> — Filzmoos Hofalm is the big one (amber larches, Almsee reflection); then Ramsau, Gosausee at dusk, Hallstatt's lake-road maples, Mirabell's chestnuts, the Golling beech woods. Leaf-marked and shaded gold below.</p>
      </section>

      <section className="at-card at-card-map" id="map">
        <h3>The route, day by day</h3>
        {Z.routeGeom && <DayRouteMap pins={Z.pins} routes={Z.routeGeom} photos={PHOTOS} photoKeyFor={photoKeyFor} />}
      </section>

      <section className="at-card" id="sun-options">
        <p className="eyebrow">SUNDAY 25 OCT · THREE WAYS TO RUN IT</p>
        <h2>Pick at breakfast</h2>
        <p className="at-fine">Same ingredients — <b>BILLA PLUS Bischofshofen first on all three</b> (<a href={Z.billaUrl} target="_blank" rel="noopener noreferrer">↗ maps</a>), Hohenwerfen, Zell am See, the Grossglockner — in three orders. B is what the day pages show. Decide with the <a href="https://www.grossglockner.at/en/for-your-visit/webcam-weather" target="_blank" rel="noopener noreferrer">pass webcams ↗</a> open.</p>
        <div className="at-sun3">
          {(Z.sundayOptions ?? []).map((o) => (
            <article className={`at-sun3-card ${o.id === "B" ? "live" : ""}`} key={o.id}>
              <div className="at-sun3-head"><span className="at-tag">{o.tag}</span>{o.id === "B" && <span className="at-tag ok">ON THE DAY PAGE</span>}</div>
              <h4>{o.id} · {o.title}</h4>
              <p className="at-sun3-drive"><b>{o.drive}</b> driving</p>
              <p className="at-sun3-verdict">{o.verdict}</p>
              <ol className="at-sun3-steps">
                {o.steps.map((st, k) => (
                  <li key={k}><span className="t">{st.t}</span><span className="w">{st.w}{st.note && <small>{st.note}</small>}</span></li>
                ))}
              </ol>
              <p className="at-sun3-miss"><b>You miss:</b> {o.miss}</p>
            </article>
          ))}
        </div>
      </section>

      {days.map((d, i) => <DayDeepDive key={d.label} d={d} idx={i} />)}

      <footer className="at-foot">
        Hours and prices from operator sites 19–22 Oct 2026 unless marked unverified. Forecast Open-Meteo hourly at each stop's altitude, pulled {Z.forecast?.checkedAt} — re-check grossglockner.at the night before. Drive times OSRM. Photos Wikimedia Commons unless credited: {Object.entries(PHOTO_CREDITS).filter(([, c]) => c !== "Wikimedia Commons").map(([k, c]) => `${k.replace(/_/g, " ")} — ${c}`).join("; ")}. Nothing booked except the Munich airport hotel.
      </footer>
    </main>
    </TripShell>
  );
}
