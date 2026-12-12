"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Pin } from "@/lib/austria";
import { DAY_COLOR } from "@/lib/austria";

type Props = { pins: Pin[]; photos: Record<string, string>; photoKeyFor: (name: string) => string | null };

/** Fan out pins that share almost the same coordinates so every number stays legible. */
function spread(pins: Pin[]): Pin[] {
  const g: Record<string, Pin[]> = {};
  const out = pins.map((p) => ({ ...p }));
  out.forEach((p) => {
    const k = `${p.lat.toFixed(2)},${p.lng.toFixed(2)}`;
    (g[k] = g[k] || []).push(p);
  });
  Object.values(g).forEach((arr) => {
    if (arr.length < 2) return;
    const r = 0.012 + 0.004 * Math.min(arr.length, 6);
    arr.forEach((p, i) => {
      const a = (2 * Math.PI * i) / arr.length - Math.PI / 2;
      p.lat += r * Math.cos(a);
      p.lng += r * Math.sin(a) * 1.4;
    });
  });
  return out;
}

export default function OptionMap({ pins, photos, photoKeyFor }: Props) {
  const el = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!el.current || mapRef.current || !pins.length) return;
    const map = L.map(el.current, { scrollWheelZoom: false, attributionControl: false });
    mapRef.current = map;
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}", {
      maxZoom: 17,
      maxNativeZoom: 16,
    }).addTo(map);

    const pts = spread(pins);
    const path = pts.map((p) => [p.lat, p.lng] as [number, number]);
    L.polyline(path, { color: "#172d3b", weight: 2.5, opacity: 0.6, dashArray: "3 7" }).addTo(map);

    pts.forEach((p, i) => {
      const color = DAY_COLOR[p.d] || DAY_COLOR[p.d.slice(0, 3)] || "#8a8273";
      const icon = L.divIcon({
        className: "",
        html: `<div class="at-pin" style="background:${color}"><span>${i + 1}</span></div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 24],
        popupAnchor: [0, -22],
      });
      const key = photoKeyFor(p.n);
      const img = key && photos[key] ? `<img src="${photos[key]}" alt="" loading="lazy" />` : "";
      L.marker([p.lat, p.lng], { icon })
        .addTo(map)
        .bindPopup(`<div class="at-pop">${img}<b>${i + 1}. ${p.n}</b><small>${p.d}</small><a class="at-gm at-gm-block" href="https://www.google.com/maps?q=${pins[i].lat},${pins[i].lng}" target="_blank" rel="noopener noreferrer">Google Maps ↗</a></div>`, {
          autoPan: false,
          closeButton: false,
          maxWidth: 260,
          minWidth: 220,
        });
    });

    const core = pts.filter((p) => p.d !== "Thu" && p.d !== "Mon" && !/Munich|MUC|Chiemsee/i.test(p.n));
    const bounds = L.latLngBounds((core.length ? core : pts).map((p) => [p.lat, p.lng] as [number, number]));
    const fit = () => {
      map.invalidateSize();
      map.fitBounds(bounds, { padding: [48, 48], maxZoom: 10 });
    };
    const t = setTimeout(fit, 120);
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && fit()), { threshold: 0.2 });
    io.observe(el.current);
    return () => {
      clearTimeout(t);
      io.disconnect();
      map.remove();
      mapRef.current = null;
    };
  }, [pins, photos, photoKeyFor]);

  return <div ref={el} className="at-map" />;
}
