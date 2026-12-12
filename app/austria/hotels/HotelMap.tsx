"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { REGION_COLOR, type Hotel } from "@/lib/austria-hotels";
import { SIGHTS, PHOTOS, photoKeyFor } from "@/lib/austria";

const gmaps = (name: string, lat: number, lng: number) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name)}&query_place_id=&center=${lat},${lng}`;
const gmapsPin = (lat: number, lng: number) => `https://www.google.com/maps?q=${lat},${lng}`;

type Props = { hotels: Hotel[]; selected: string | null; onSelect: (name: string) => void; showSights: boolean };

export default function HotelMap({ hotels, selected, onSelect, showSights }: Props) {
  const el = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const markers = useRef<Record<string, L.Marker>>({});
  const sightsRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!el.current || mapRef.current) return;
    const map = L.map(el.current, { scrollWheelZoom: true, attributionControl: false });
    mapRef.current = map;
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}", { maxZoom: 17, maxNativeZoom: 16 }).addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    // Munich airport for orientation
    L.circleMarker([48.3538, 11.7861], { radius: 6, color: "#172d3b", fillColor: "#fffaf0", fillOpacity: 1, weight: 2 }).addTo(map).bindTooltip("Munich Airport (MUC)", { permanent: true, direction: "right", className: "at-tt" });
    // Sightseeing overlay: small gold dots, photo popup, sits UNDER the hotel pins.
    const sl = L.layerGroup();
    SIGHTS.forEach((s) => {
      const k = photoKeyFor(s.n);
      const img = k && PHOTOS[k] ? `<img src="${PHOTOS[k]}" alt="" loading="lazy" />` : "";
      const card = `<div class="at-pop at-sightcard">${img}<b>${s.n}</b><small>sight · in option${s.opts.length > 1 ? "s" : ""} ${s.opts.join(", ")}</small><a class="at-gm" href="${gmaps(s.n + " Austria", s.lat, s.lng)}" target="_blank" rel="noopener noreferrer">Google Maps ↗</a></div>`;
      L.circleMarker([s.lat, s.lng], { radius: 4.5, color: "#fffaf0", weight: 1.5, fillColor: "#0f7b8a", fillOpacity: 0.95, pane: "markerPane" })
        // hover → photo card (tooltip); tap → same card pinned (popup) for touch devices
        .bindTooltip(card, { direction: "top", offset: [0, -8], className: "at-tt at-tt-photo", opacity: 1, sticky: false })
        .bindPopup(card, { autoPan: false, closeButton: false, maxWidth: 240, minWidth: 200 })
        .addTo(sl);
    });
    sightsRef.current = sl;
    return () => { map.remove(); mapRef.current = null; };
  }, []);

  useEffect(() => {
    const map = mapRef.current, sl = sightsRef.current;
    if (!map || !sl) return;
    if (showSights) sl.addTo(map); else sl.remove();
  }, [showSights]);

  useEffect(() => {
    const map = mapRef.current, layer = layerRef.current;
    if (!map || !layer) return;
    layer.clearLayers(); markers.current = {};
    // fan out hotels that share (almost) the same spot so every price stays readable
    const groups: Record<string, Hotel[]> = {};
    hotels.forEach((h) => { const k = `${h.lat.toFixed(2)},${h.lng.toFixed(2)}`; (groups[k] = groups[k] || []).push(h); });
    const pos: Record<string, [number, number]> = {};
    Object.values(groups).forEach((arr) => {
      if (arr.length < 2) { arr.forEach((h) => (pos[h.name] = [h.lat, h.lng])); return; }
      const r = 0.018 + 0.006 * Math.min(arr.length, 8);
      arr.forEach((h, i) => { const a = (2 * Math.PI * i) / arr.length - Math.PI / 2; pos[h.name] = [h.lat + r * Math.cos(a), h.lng + r * Math.sin(a) * 1.5]; });
    });
    hotels.forEach((h) => {
      const color = REGION_COLOR[h.region] || "#8a8273";
      const icon = L.divIcon({
        className: "",
        html: `<div class="at-hpin ${h.fits ? "fits" : ""} ${h.name === selected ? "sel" : ""}" style="border-color:${color};${h.fits ? `background:${color}` : `color:${color}`}"><span>€${Math.round(h.total / 100) * 100 >= 1000 ? (h.total / 1000).toFixed(1) + "k" : h.total}</span></div>`,
        iconSize: [52, 24], iconAnchor: [26, 24], popupAnchor: [0, -22],
      });
      const m = L.marker(pos[h.name], { icon, zIndexOffset: h.fits ? 500 : 0, title: `${h.name}, €${h.total.toLocaleString()}` }).addTo(layer);
      m.bindPopup(`<div class="at-pop at-hpop"><b>${h.name}</b><small>${h.town} · ${h.stars}★ · ${h.score}</small><div class="at-hprice">€${h.total.toLocaleString()} <small>3 nights · 4 adults${h.twoRooms ? " · 2 rooms" : " · one suite"}</small></div><p>${h.why}</p><a href="${h.url}" target="_blank" rel="noopener noreferrer">Booking.com →</a> <a class="at-gm" href="${gmaps(h.name + " " + h.town, h.lat, h.lng)}" target="_blank" rel="noopener noreferrer">Google Maps ↗</a></div>`, { autoPan: true, closeButton: false, maxWidth: 260 });
      m.on("click", () => onSelect(h.name));
      markers.current[h.name] = m;
    });
    const pts = hotels.map((h) => [h.lat, h.lng] as [number, number]);
    if (pts.length) { map.invalidateSize(); map.fitBounds(L.latLngBounds(pts), { padding: [30, 30], maxZoom: 10 }); }
    // At a wide zoom, pills overlap; only show prices on the budget-fitting ones until the user zooms in.
    const relabel = () => { const z = map.getZoom(); el.current?.classList.toggle("at-zoomed-out", z <= 10); };
    map.on("zoomend", relabel); relabel();
  }, [hotels, onSelect, selected]);

  useEffect(() => {
    const m = selected ? markers.current[selected] : null;
    if (m && mapRef.current) { mapRef.current.panTo(m.getLatLng(), { animate: true }); m.openPopup(); }
  }, [selected]);

  return <div ref={el} className="at-map at-hmap" />;
}
