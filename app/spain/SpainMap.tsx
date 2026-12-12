"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { GDAYS, GROUTES, GLEGS, GCITIES, GDAY_COLOR, GPHOTOS, GHOTELS, GEXTRAS, placeQuery } from "@/lib/granada";

const colorFor = (d: { label: string; date: string }) => GDAY_COLOR[d.date === "2026-11-12" ? "Thu2" : d.date === "2026-11-13" ? "Fri2" : d.label];
const short = (date: string) => new Date(date + "T12:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric" });
const cityOf = (date: string) => date <= "2026-11-06" ? "Málaga" : date <= "2026-11-08" ? "Granada" : date <= "2026-11-10" ? "Madrid" : "Barcelona";

const gmapsQ = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
const cityOfPoint = (lat: number, lng = 0): string => (lng > 0 ? "Barcelona" : lat > 39.5 ? "Madrid" : lat > 37.5 ? "Granada" : lat > 37.0 && lat < 37.5 ? "Granada" : "Málaga");
const extraGm = (x: { gmaps?: string; name: string; lat: number; lng: number }) => x.gmaps || gmapsQ(x.name.replace(/\s*\(.*?\)/g, "").replace(" — inside ", " ").replace(" — ", " ") + ", " + cityOfPoint(x.lat, x.lng));

export default function SpainMap({ active, onPick, embedded = false }: { active: string; onPick: (d: string) => void; embedded?: boolean }) {
  const el = useRef<HTMLDivElement>(null);
  const [focus, setFocus] = useState<string>("");
  const [cities, setCities] = useState<string[]>([]);
  const [cat, setCat] = useState<string>("all");
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  useEffect(() => { setFocus(""); setCat("all"); }, [active]);
  const KINDS: [string, string][] = active === "food"
    ? [["all", "Everything"], ["tapas", "Tapas bars"], ["eat", "Restaurants"], ["fine", "Fine dining · book"], ["bar", "Wine & vermouth"], ["sweet", "Dessert & sweets"], ["stay", "Our flat"]]
    : [["all", "Everything"], ["shop", "Shopping"], ["eat", "Eat"], ["bar", active === "2026-11-08" ? "Bars · the match" : "Bars"], ["see", "Sights"], ["wet", "Wet-weather options"], ["stay", "Stay"]];
  const kindColor = (k: string) => k === "eat" ? "#8d2f22" : k === "tapas" ? "#c2541f" : k === "fine" ? "#5a3d7a" : k === "sweet" ? "#b8456e" : k === "shop" ? "#b8893a" : k === "bar" ? "#2f6b4f" : k === "stay" ? "#2a1f1a" : k === "wet" ? "#4a5a8a" : "#1e5a6e";
  const d0 = GDAYS.find((x) => x.date === active);
  const extras = (GEXTRAS[active] || []).filter((x) => !focus || cityOfPoint(x.lat, x.lng) === focus);
  const stays = GHOTELS.filter((h) => h.dates.includes(active === "food" ? "2026-11-11" : active) && (!focus || cityOfPoint(h.lat, h.lng) === focus));
  const [origin, setOrigin] = useState<string>("all");
  const listed = (cat === "stay" ? [] : extras.filter((x) => cat === "all" || x.kind === cat)).filter((x) => cat !== "shop" || origin === "all" || (x.origin || "").startsWith(origin)).slice().sort((a, b) => (a.min ?? 999) - (b.min ?? 999));
  const nES = extras.filter((x) => x.kind === "shop" && (x.origin || "").startsWith("Spanish")).length, nIN = extras.filter((x) => x.kind === "shop" && (x.origin || "").startsWith("International")).length;
  const showPanel = (!!d0 || active === "food") && extras.length > 0 && (cities.length <= 1 || !!focus);
  const select = (key: string, lat: number, lng: number) => { const mk = markersRef.current.get(key); const map = mapRef.current; if (!map) return; map.setView([lat, lng], Math.max(map.getZoom(), 16), { animate: true }); if (mk) mk.openPopup(); };
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const [ready, setReady] = useState(false);
  const meRef = useRef<{ dot: L.CircleMarker; ring: L.Circle } | null>(null);
  const [locating, setLocating] = useState<"off" | "on" | "denied">("off");
  const locate = () => {
    const map = mapRef.current; if (!map || !("geolocation" in navigator)) return;
    setLocating("on");
    navigator.geolocation.watchPosition((pos) => {
      const ll: [number, number] = [pos.coords.latitude, pos.coords.longitude];
      if (!meRef.current) {
        const ring = L.circle(ll, { radius: pos.coords.accuracy, color: "#1e5a6e", weight: 1, fillColor: "#1e5a6e", fillOpacity: 0.12 }).addTo(map);
        const dot = L.circleMarker(ll, { radius: 8, color: "#fff", weight: 3, fillColor: "#1e5a6e", fillOpacity: 1 }).bindTooltip("You are here", { direction: "top", offset: L.point(0, -8) }).addTo(map);
        meRef.current = { dot, ring }; map.setView(ll, Math.max(map.getZoom(), 15));
      } else { meRef.current.dot.setLatLng(ll); meRef.current.ring.setLatLng(ll).setRadius(pos.coords.accuracy); }
    }, () => setLocating("denied"), { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 });
  };

  useEffect(() => {
    if (!el.current || mapRef.current) return;
    const map = L.map(el.current, { scrollWheelZoom: false, attributionControl: true, zoomControl: true });
    mapRef.current = map;
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    setReady(true);
    return () => { map.remove(); mapRef.current = null; };
  }, []);

  useEffect(() => {
    const map = mapRef.current, layer = layerRef.current;
    if (!map || !layer || !ready) return;
    layer.clearLayers(); markersRef.current.clear();
    const mw = Math.max(200, Math.min(300, (el.current?.clientWidth || 360) - 56));
    const POP = { maxWidth: mw, minWidth: Math.min(mw, 220), autoPanPadding: L.point(24, 24), className: "gr-popup" };
    const bounds: L.LatLngExpression[] = [];
    if (active === "trip") {
      GLEGS.forEach((lg) => {
        const path = lg.path.map((p) => [p[0], p[1]] as [number, number]);
        L.polyline(path, { color: "#2a1f1a", weight: 3, opacity: 0.75, dashArray: lg.mode === "coach" ? "2 8" : undefined }).bindTooltip(lg.label, { sticky: true }).addTo(layer);
        path.forEach((p) => bounds.push(p));
      });
      GCITIES.forEach((c) => {
        const days = GDAYS.filter((d) => cityOf(d.date) === c.n);
        const icon = L.divIcon({ className: "gr-city", html: `<div class="gr-city-pill"><b>${c.n}</b><span>${c.d}</span></div>`, iconSize: [0, 0], iconAnchor: [0, 0] });
        const m = L.marker([c.lat, c.lng], { icon }).addTo(layer);
        m.on("click", () => days[0] && onPick(days[0].date));
        L.circleMarker([c.lat, c.lng], { radius: 7, color: "#fff", weight: 2, fillColor: "#8d2f22", fillOpacity: 1 }).addTo(layer);
        bounds.push([c.lat, c.lng]);
      });
    } else {
      const d = GDAYS.find((x) => x.date === active);
      if (!d && !GEXTRAS[active]) return;
      const col = d ? colorFor(d) : "#8d2f22";
      const r = GROUTES[active];
      if (r) {
        const path = r.path.map((p) => [p[0], p[1]] as [number, number]);
        L.polyline(path, { color: col, weight: 4, opacity: 0.85, dashArray: "1 7", lineCap: "round" }).addTo(layer);
      }
      const stops = (d ? d.stops : []).filter((s) => s.lat > 35 && s.lat < 44 && !["A", "B", "C", "—"].includes(s.time));
      const allPts: { lat: number; lng: number }[] = stops.map((s) => ({ lat: s.lat, lng: s.lng }));
      const placed: { lat: number; lng: number }[] = [];
      stops.forEach((s, i) => {
        let lat = s.lat, lng = s.lng;
        const near = placed.filter((p) => Math.hypot(p.lat - s.lat, (p.lng - s.lng) * 0.8) < 0.0009);
        if (near.length) { const a = (near.length * 2 * Math.PI) / 6; lat += 0.0008 * Math.cos(a); lng += 0.0011 * Math.sin(a); }
        placed.push({ lat: s.lat, lng: s.lng });
        const icon = L.divIcon({ className: "gr-pin", html: `<span style="background:${col}">${i + 1}</span>`, iconSize: [26, 26], iconAnchor: [13, 13] });
        const ph = s.photo && GPHOTOS[s.photo] ? `<img src="${GPHOTOS[s.photo].url}" alt="" />` : "";
        L.marker([lat, lng], { icon }).bindPopup(`<div class="gr-pop">${ph}<b>${s.time} · ${s.name.split(" — ")[0]}</b><a href="${(s as { gmaps?: string }).gmaps || placeQuery(s.name, cityOfPoint(s.lat, s.lng))}" target="_blank" rel="noopener noreferrer">Open in Google Maps ↗</a></div>`, POP).addTo(layer);
        bounds.push([s.lat, s.lng]);
      });
      GHOTELS.filter((h) => h.dates.includes(active === "food" ? "2026-11-11" : active)).forEach((hotel) => {
        const icon = L.divIcon({ className: "gr-pin gr-pin-hotel", html: `<span style="background:#2a1f1a">H</span>`, iconSize: [26, 26], iconAnchor: [13, 13] });
        const mk = L.marker([hotel.lat, hotel.lng], { icon }).bindPopup(`<div class="gr-pop"><b>Stay · ${hotel.name}</b><span class="gr-pop-hours" style="color:#2a1f1a">${hotel.addr}</span><small>${hotel.conf}</small><br/><a href="${gmapsQ(hotel.name.replace(/^Airbnb — /, "") + ", " + hotel.addr)}" target="_blank" rel="noopener noreferrer">Open in Google Maps ↗</a></div>`, POP).addTo(layer);
        markersRef.current.set("stay:" + hotel.name, mk);
        if (d) stops.push({ ...d.stops[0], lat: hotel.lat, lng: hotel.lng });
        allPts.push({ lat: hotel.lat, lng: hotel.lng });
      });
      (GEXTRAS[active] || []).filter((x) => cat === "all" || cat === "stay" || x.kind === cat).forEach((x) => {
        const colr = kindColor(x.kind);
        const letter = x.kind === "eat" ? "E" : x.kind === "tapas" ? "T" : x.kind === "fine" ? "F" : x.kind === "sweet" ? "D" : x.kind === "shop" ? "S" : x.kind === "bar" ? "B" : x.kind === "wet" ? "W" : "•";
        const icon = L.divIcon({ className: "gr-pin gr-pin-extra", html: `<span style="border-color:${colr};color:${colr}">${letter}</span>`, iconSize: [22, 22], iconAnchor: [11, 11] });
        const gm = extraGm(x);
        const mk = L.marker([x.lat, x.lng], { icon }).bindPopup(`<div class="gr-pop">${x.photo ? `<img src="${x.photo}" alt="" />` : ""}${x.img ? `<img class="gr-pop-logo" src="${x.img}" alt="" />` : ""}<b>${x.name}</b>${x.origin ? `<span class="gr-origin ${x.origin.startsWith("Spanish") ? "es" : "intl"}">${x.origin}</span>` : ""}<span class="gr-pop-hours" style="color:${colr}">${x.hours}${x.verified || /unverified/i.test(x.hours) ? "" : " · unverified"}</span>${x.min ? `${x.min} min on foot from the flat` : ""}<br/>${x.note}<br/><a href="${gm}" target="_blank" rel="noopener noreferrer">Open in Google Maps ↗</a></div>`, POP).addTo(layer);
        markersRef.current.set("x:" + x.name, mk);
        allPts.push({ lat: x.lat, lng: x.lng });
      });
      const cs = Array.from(new Set(allPts.map((p) => cityOfPoint(p.lat, p.lng))));
      setCities(cs.length > 1 ? cs : []);
      if (focus && cs.includes(focus)) {
        // user picked a city: frame everything in it (stops, hotel, extras)
        bounds.length = 0; allPts.filter((p) => cityOfPoint(p.lat, p.lng) === focus).forEach((p) => bounds.push([p.lat, p.lng]));
      } else {
      // keep the city framed, not the airport 40 km away
        const lat0 = stops.map((s) => s.lat).sort()[Math.floor(stops.length / 2)], lng0 = stops.map((s) => s.lng).sort()[Math.floor(stops.length / 2)];
        const near = stops.filter((s) => Math.abs(s.lat - lat0) < 0.12 && Math.abs(s.lng - lng0) < 0.12);
        if (near.length >= 2) { bounds.length = 0; near.forEach((s) => bounds.push([s.lat, s.lng])); }
        if (!stops.length) { bounds.length = 0; allPts.forEach((p) => bounds.push([p.lat, p.lng])); }
      }
    }
    if (bounds.length) map.fitBounds(L.latLngBounds(bounds), { padding: [36, 36], maxZoom: 15 });
  }, [active, ready, onPick, focus, cat]);

  return (
    <div className={`gr-mapwrap ${embedded ? "embedded" : ""}`}>
      {!embedded && <div className="gr-daytabs" role="tablist">
        <button role="tab" className={active === "trip" ? "on" : ""} style={{ borderColor: "#2a1f1a" }} onClick={() => onPick("trip")}>Whole trip <small>Spain</small></button>
        {GDAYS.map((d) => (
          <button role="tab" key={d.date} className={active === d.date ? "on" : ""} style={{ borderColor: colorFor(d) }} onClick={() => onPick(d.date)}>
            {short(d.date)} <small>{cityOf(d.date)}</small>
          </button>
        ))}
      </div>}
      {cities.length > 1 && <div className="gr-focus" role="group" aria-label="Recentre map">
        <span>Recentre</span>
        {cities.map((c) => <button key={c} type="button" className={focus === c ? "on" : ""} onClick={() => setFocus(focus === c ? "" : c)}>{c}</button>)}
      </div>}
      {showPanel && <div className="gr-cats">
        <div className="gr-cat-tabs" role="tablist">
          {KINDS.map(([k, lbl]) => { const n = k === "all" ? extras.length : k === "stay" ? stays.length : extras.filter((x) => x.kind === k).length; return n ? <button key={k} role="tab" type="button" className={cat === k ? "on" : ""} style={{ borderLeftColor: kindColor(k) }} onClick={() => setCat(k)}>{lbl} <small>{n}</small></button> : null; })}
        </div>
        {cat === "shop" && <div className="gr-origin-tabs" role="group" aria-label="Spanish or international">
          {[["all", `All ${nES + nIN}`], ["Spanish", `Spanish brands ${nES}`], ["International", `International ${nIN}`]].map(([k, lbl]) => <button key={k} type="button" className={origin === k ? "on" : ""} onClick={() => setOrigin(k)}>{lbl}</button>)}
        </div>}
        <ul className="gr-cat-list">
          {(cat === "all" || cat === "stay") && stays.map((h) => (
            <li key={h.name}><button type="button" onClick={() => select("stay:" + h.name, h.lat, h.lng)}><i style={{ background: "#2a1f1a", color: "#fff" }}>H</i><span><b>{h.name}</b><em>{h.addr}</em></span><small>stay</small></button><a className="gr-row-gm" href={gmapsQ(h.name.replace(/^Airbnb — /, "") + ", " + h.addr)} target="_blank" rel="noopener noreferrer">Open in Maps ↗</a></li>
          ))}
          {listed.map((x) => (
            <li key={x.name}><button type="button" onClick={() => select("x:" + x.name, x.lat, x.lng)}>{x.img ? <img className="gr-logo" src={x.img} alt="" /> : <i style={{ borderColor: kindColor(x.kind), color: kindColor(x.kind) }}>{x.kind === "eat" ? "E" : x.kind === "shop" ? "S" : x.kind === "bar" ? "B" : "•"}</i>}<span><b>{x.name}</b>{x.origin && <u className={`gr-origin ${x.origin.startsWith("Spanish") ? "es" : "intl"}`}>{x.origin}</u>}<em style={{ color: kindColor(x.kind) }}>{x.hours}{x.verified || /unverified/i.test(x.hours) ? "" : " · unverified"}</em></span><small>{x.min ? `${x.min} min` : ""}</small></button><a className="gr-row-gm" href={extraGm(x)} target="_blank" rel="noopener noreferrer">Open in Maps ↗</a></li>
          ))}
        </ul>
        {listed.some((x) => x.photo) && <div className="gr-photos">
          <p className="gr-photos-label">What the shops look like — tap a photo to find it on the map</p>
          <div className="gr-photo-grid">
            {listed.filter((x) => x.photo).map((x) => (
              <div className="gr-photo-card" key={x.name}><button type="button" onClick={() => select("x:" + x.name, x.lat, x.lng)}>
                <img src={x.photo} alt={x.name} />
                <span><b>{x.name.split(" — ")[0]}</b><em>{x.photoNote}</em><small style={{ color: kindColor(x.kind) }}>{x.hours}</small></span>
              </button>
              <a className="gr-row-gm" href={extraGm(x)} target="_blank" rel="noopener noreferrer">Open in Maps ↗</a></div>
            ))}
          </div>
          <p className="gr-photos-credit">Photos: Wikimedia Commons contributors (CC BY-SA).</p>
        </div>}
      </div>}
      <div className="gr-maptools">
        <button type="button" className={`gr-locate ${locating}`} onClick={locate} aria-pressed={locating === "on"}>{locating === "on" ? "● Following you" : locating === "denied" ? "Location blocked — allow it in the browser" : "◎ Show my location"}</button>
        {meRef.current && <button type="button" className="gr-locate" onClick={() => { const map = mapRef.current; if (map && meRef.current) map.setView(meRef.current.dot.getLatLng(), Math.max(map.getZoom(), 15)); }}>Centre on me</button>}
      </div>
      <div ref={el} className="gr-map" />
      {!embedded && <p className="gr-map-note">{active === "trip" ? "Solid lines are trains, the dotted line is the Sunday coach (the Madrid–Andalucía AVE is suspended). Click a city to open its first day." : "Numbered pins follow the day's order; tap one for the photo and a Google Maps link. Dotted line is the walking route between stops; where the day says minibus or taxi, ride."}</p>}
      {embedded && <p className="gr-map-note">Numbered pins = the day's stops in order · H = your hotel · hollow pins = optional, unconnected (S shop · E eat · B bar with the match · • sight) — tap for closing time + Google Maps · tap a pin for Google Maps.</p>}
    </div>
  );
}
