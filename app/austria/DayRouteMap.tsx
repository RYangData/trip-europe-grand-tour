"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { DAY_COLOR, type Pin } from "@/lib/austria";

export type DayRoute = { km: number; min: number; path: [number, number][] };
type Props = { pins: Pin[]; routes: Record<string, DayRoute>; photos: Record<string, string>; photoKeyFor: (n: string) => string | null };

const ORDER = ["Fri", "Sat", "Sun", "Mon"];
// Where each day starts (home) and where you sleep (bed). Driving time shown on the markers.
// Village-level position only: the address and exact pin are hidden for privacy.
const AIRBNB = { n: "Airbnb — Scheffau am Tennengebirge", lat: 47.58, lng: 13.23 };
const ENDS: Record<string, { start: { n: string; lat: number; lng: number }; sleep: { n: string; lat: number; lng: number } }> = {
  Fri: { start: { n: "SOLLER hotel, Munich Airport", lat: 48.3538, lng: 11.7861 }, sleep: AIRBNB },
  Sat: { start: AIRBNB, sleep: AIRBNB },
  Sun: { start: AIRBNB, sleep: AIRBNB },
  Mon: { start: AIRBNB, sleep: { n: "Munich Airport — fly 21:55", lat: 48.3538, lng: 11.7861 } },
};
const HOME = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M3 11 12 3l9 8"/><path d="M5 10v10h14V10"/></svg>`;
const BED = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M3 18V8"/><path d="M3 12h18v6"/><path d="M3 16h18"/><path d="M7 12V9h5v3"/></svg>`;
const fmt = (min: number) => `${Math.floor(min / 60)}h${String(min % 60).padStart(2, "0")}`;

export default function DayRouteMap({ pins, routes, photos, photoKeyFor }: Props) {
  const el = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const [day, setDay] = useState<string>("all");

  useEffect(() => {
    if (!el.current || mapRef.current) return;
    const map = L.map(el.current, { scrollWheelZoom: false, attributionControl: false });
    mapRef.current = map;
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}", { maxZoom: 17, maxNativeZoom: 16 }).addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    return () => { map.remove(); mapRef.current = null; };
  }, []);

  useEffect(() => {
    const map = mapRef.current, layer = layerRef.current;
    if (!map || !layer) return;
    layer.clearLayers();
    const days = day === "all" ? ORDER : [day];
    const bounds: [number, number][] = [];
    // real road geometry per day
    days.forEach((d) => {
      const r = routes[d]; if (!r) return;
      const color = DAY_COLOR[d] || "#8a8273";
      L.polyline(r.path, { color: "#fffaf0", weight: 7, opacity: 0.9 }).addTo(layer);
      L.polyline(r.path, { color, weight: 4, opacity: 0.95 }).addTo(layer);
      r.path.forEach((p) => bounds.push(p));
    });
    // pins for the shown day(s), numbered in order
    const shown = pins.filter((p) => days.includes(p.d) || (day === "all" && p.d === "Thu"));
    shown.forEach((p, i) => {
      const color = DAY_COLOR[p.d] || "#8a8273";
      const icon = L.divIcon({ className: "", html: `<div class="at-pin" style="background:${color}"><span>${i + 1}</span></div>`, iconSize: [24, 24], iconAnchor: [12, 24], popupAnchor: [0, -22] });
      const k = photoKeyFor(p.n);
      const img = k && photos[k] ? `<img src="${photos[k]}" alt="" loading="lazy" />` : "";
      L.marker([p.lat, p.lng], { icon, zIndexOffset: 1000 }).addTo(layer)
        .bindPopup(`<div class="at-pop">${img}<b>${i + 1}. ${p.n}</b><small>${p.d}</small><a class="at-gm at-gm-block" href="https://www.google.com/maps?q=${p.lat},${p.lng}" target="_blank" rel="noopener noreferrer">Google Maps ↗</a></div>`, { autoPan: false, closeButton: false, maxWidth: 240, minWidth: 200 });
      bounds.push([p.lat, p.lng]);
    });
    // start (home) and sleep (bed) markers. Single day: full labels. All days: compact chips, one per unique place.
    const compact = day === "all";
    const seen = new Map<string, { kinds: Set<string>; days: string[]; n: string; lat: number; lng: number }>();
    days.forEach((d) => {
      const e = ENDS[d]; if (!e || !routes[d]) return;
      ([["start", e.start], ["sleep", e.sleep]] as const).forEach(([kind, pt]) => {
        const key = `${pt.lat},${pt.lng}`;
        const cur = seen.get(key) || { kinds: new Set<string>(), days: [], n: pt.n, lat: pt.lat, lng: pt.lng };
        cur.kinds.add(kind); cur.days.push(`${d} ${kind}`); seen.set(key, cur);
      });
    });
    seen.forEach((v) => {
      const hasSleep = v.kinds.has("sleep"), hasStart = v.kinds.has("start");
      const d0 = v.days[0].split(" ")[0]; const color = DAY_COLOR[d0] || "#8a8273";
      const r = routes[d0];
      const label = compact ? "" : (hasSleep && hasStart ? `Start &amp; sleep · ${fmt(r.min)} loop · ${r.km} km` : hasSleep ? `Sleep tonight · ${fmt(r.min)} · ${r.km} km` : `Start here`);
      const icons = `${hasStart ? `<i class="h">${HOME}</i>` : ""}${hasSleep ? `<i class="b">${BED}</i>` : ""}`;
      // start-only pills go ABOVE the anchor so they don't sit on the stop cluster; sleep pills go below
      const above = hasStart && !hasSleep;
      const html = `<div class="at-end${compact ? " compact" : ""}${above ? " above" : ""}" style="--c:${color}">${icons}${label ? `<b>${label}</b>` : ""}</div>`;
      const icon = L.divIcon({ className: "", html, iconSize: [0, 0], iconAnchor: [0, above ? 30 : (compact ? -14 : -18)] });
      const list = v.days.map((x) => { const [dd, k] = x.split(" "); const rr = routes[dd]; return `<small>${dd}: ${k} · ${rr.km} km · ${fmt(rr.min)} driving</small>`; }).join("");
      L.marker([v.lat, v.lng], { icon, zIndexOffset: 2000, title: v.n }).addTo(layer)
        .bindPopup(`<div class="at-pop"><b>${v.n}</b>${list}</div>`, { autoPan: false, closeButton: false, maxWidth: 260, minWidth: 190 });
      bounds.push([v.lat, v.lng]);
    });
    if (bounds.length) { map.invalidateSize(); map.fitBounds(L.latLngBounds(bounds), { padding: [36, 36], maxZoom: 11 }); }
  }, [day, pins, routes, photos, photoKeyFor]);

  const r = day !== "all" ? routes[day] : null;
  const total = ORDER.reduce((a, d) => a + (routes[d]?.min || 0), 0);
  return (
    <div className="at-dayroute">
      <div className="at-daytabs">
        <button className={day === "all" ? "on" : ""} onClick={() => setDay("all")}>All days · {Math.round(total / 60)} h</button>
        {ORDER.map((d) => routes[d] && (
          <button key={d} className={day === d ? "on" : ""} onClick={() => setDay(d)} style={{ borderBottomColor: DAY_COLOR[d] }}>
            {d} · {Math.floor(routes[d].min / 60)}h{String(routes[d].min % 60).padStart(2, "0")} · {routes[d].km} km
          </button>
        ))}
      </div>
      <div ref={el} className="at-map" />
      <p className="at-routenote">{r ? `${day}: ${r.km} km, ${Math.floor(r.min / 60)}h${String(r.min % 60).padStart(2, "0")} at the wheel (OSRM free-flow; add 15–25% for stops and mountain roads).` : "Real road routes (OSRM), not straight lines. Pick a day to isolate its loop."} Pins numbered in visiting order — tap for a photo. <span className="at-end-key"><i className="h"></i> where the day starts · <i className="b"></i> where you sleep</span></p>
    </div>
  );
}
