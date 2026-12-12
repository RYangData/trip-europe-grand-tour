"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { hotels, REGION_COLOR } from "@/lib/austria-hotels";
import { BUDGET, aud } from "@/lib/austria";
import "../austria.css";
import TripShell from "../../_site/TripShell";

const HotelMap = dynamic(() => import("./HotelMap"), { ssr: false, loading: () => <div className="at-map at-hmap at-map-loading">Loading map…</div> });

type Filter = "all" | "fits" | "near";

export default function Hotels() {
  const [filter, setFilter] = useState<Filter>("all");
  const [region, setRegion] = useState<string>("all");
  const [onlyTwo, setOnlyTwo] = useState(true);
  const [showSights, setShowSights] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);
  const regions = useMemo(() => Array.from(new Set(hotels.map((h) => h.region))), []);
  const list = useMemo(() => hotels.filter((h) => (filter === "all" || (filter === "fits" ? h.fits : !h.fits)) && (region === "all" || h.region === region) && (!onlyTwo || h.twoRooms)), [filter, region, onlyTwo]);
  const onSelect = useCallback((n: string) => setSelected(n), []);
  const fits = hotels.filter((h) => h.fits).length;

  return (
    <TripShell current="austria">
    <main className="at">
      <header className="at-top">
        <Link href="/austria" className="at-back">← Austria options</Link>
        <p className="eyebrow">ACTUAL TRIP · WHERE TO SLEEP · FRI 23 → MON 26 OCT 2026</p>
        <h1>Four-star hotels<br /><em>in the Austrian mountains</em></h1>
        <p className="at-lede">{hotels.length} real 4★ hotels with live Booking.com prices for <b>4 adults, 2 rooms</b>, 3 nights (Richard, Tessie, Mum and Dad). Only {fits} fit the A${BUDGET.capAUD.toLocaleString()} (≈ €{BUDGET.capEUR}) budget at four people; most land at €900–1,250 — the honest price of two 4★ rooms in the Alps in late October. Every hotel has parking and a Booking review ≥ 8.3. Small teal dots are the sights from the seven itineraries, so you can see which hotels sit near what you want to do. Tap a pin or a row.</p>
      </header>

      <div className="at-filters">
        <div className="at-seg">
          {(["all", "fits", "near"] as Filter[]).map((f) => <button key={f} className={filter === f ? "on" : ""} onClick={() => setFilter(f)}>{f === "all" ? `All ${hotels.length}` : f === "fits" ? "Fits budget" : "Narrowly misses"}</button>)}
        </div>
        <select value={region} onChange={(e) => setRegion(e.target.value)} className="at-select" aria-label="Region">
          <option value="all">All regions</option>
          {regions.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
        <label className="at-check"><input type="checkbox" checked={onlyTwo} onChange={(e) => setOnlyTwo(e.target.checked)} /> two separate rooms only</label>
        <label className="at-check"><input type="checkbox" checked={showSights} onChange={(e) => setShowSights(e.target.checked)} /> show sights <i className="at-dot" /></label>
        <span className="at-count">{list.length} shown</span>
      </div>

      <HotelMap hotels={list} selected={selected} onSelect={onSelect} showSights={showSights} />
      <div className="at-legend">
        {regions.map((r) => <span key={r}><i style={{ background: REGION_COLOR[r] || "#8a8273" }} />{r}</span>)}
        <span>· filled = fits budget · outlined = narrowly misses · colour = region · small teal dots = sights from the itineraries (hover for name, tap for photo) · small squares = hotels over budget (zoom in for prices)</span>
      </div>

      <section className="at-card">
        <table className="at-table at-htable"><thead><tr><th>Hotel</th><th>Where</th><th>Score</th><th>3 nights</th><th>Room priced</th></tr></thead><tbody>
          {list.map((h) => (
            <tr key={h.name} className={`${h.name === selected ? "sel" : ""} ${h.fits ? "fits" : ""}`} onClick={() => setSelected(h.name)}>
              <td><a href={h.url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>{h.name}</a> <a className="at-gm" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(h.name + " " + h.town)}`} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} title="Open in Google Maps">↗ maps</a><br /><small>{h.why}{h.breakfast ? " · breakfast incl." : ""}</small></td>
              <td><small>{h.town}<br />{h.region}</small></td>
              <td className="num">{h.score}</td>
              <td className="num"><b>€{h.total.toLocaleString()}</b><br /><small>≈ A${aud(h.total).toLocaleString()}{h.twoRooms ? "" : " · one suite"}</small></td>
              <td><small>{h.roomPriced.slice(0, 60)}</small></td>
            </tr>
          ))}
        </tbody></table>
        <p className="at-fine">Prices are the Booking.com card total for 4 adults / 2 rooms / 3 nights as shown on 20 Oct 2026 (taxes included as displayed); A$ at ~1.66. "One suite" means Booking's cheapest option for four was a single family room or suite rather than two rooms — untick the filter to see those. {hotels.filter((h) => h.coordsApprox).length} pins sit on the village centre rather than the exact building. German-side hotels (Berchtesgaden) are flagged by region. Nothing is booked.</p>
      </section>
    </main>
    </TripShell>
  );
}
