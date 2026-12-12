"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { siteFonts } from "./fonts";
import "../home.css";
import "./trip.css";

// Same two groups as the home page header, so the journal and the trip pages read as one site.
const JOURNEY = [
  ["journey", "The journey"],
  ["itinerary", "Day by day"],
  ["concerts", "The music"],
  ["essentials", "Travel notes"],
];
const TRIPS = [
  ["austria", "/austria", "Actual trip · Austria"],
  ["spain", "/spain", "Spain · Málaga → Barcelona"],
];

function Crest() {
  return (
    <svg width="30" height="36" viewBox="0 0 54 64" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M9 51V28a18 18 0 0 1 36 0v23M15 51V28a12 12 0 0 1 24 0v23M4 52h46M6 57h42M27 2v9M22 6h10M21 36l6-9 6 9-6 9-6-9Z" />
      <path d="M19 17 14 12M35 17l5-5M9 31H3m42 0h6" />
    </svg>
  );
}

export default function TripShell({ current, className = "", children }: { current: "austria" | "spain"; className?: string; children: React.ReactNode }) {
  const [menu, setMenu] = useState(false);
  const [trips, setTrips] = useState(false);
  const tripsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const close = (e: KeyboardEvent) => { if (e.key === "Escape") { setMenu(false); setTrips(false); } };
    const outside = (e: MouseEvent) => { if (!tripsRef.current?.contains(e.target as Node)) setTrips(false); };
    document.addEventListener("keydown", close);
    document.addEventListener("click", outside);
    return () => { document.removeEventListener("keydown", close); document.removeEventListener("click", outside); };
  }, []);
  return (
    <div className={`gt gt-trip ${siteFonts} ${className}`}>
      <a className="skip" href="#main">Skip to main content</a>
      <header className="gt-header">
        <div className="gt-shell gt-bar">
          <Link href="/" className="gt-brand" aria-label="The Grand Tour home">
            <Crest />
            <span>
              <span className="gt-wordmark t-h3">grand tour.</span>
              <small className="t-label">A European travel journal</small>
            </span>
          </Link>
          <nav className="gt-nav" aria-label="Main navigation">
            {JOURNEY.map(([id, label]) => <a key={id} href={`/#${id}`} className="t-caption">{label}</a>)}
            <div className="gt-trips" ref={tripsRef}>
              <button className="t-caption is-current" aria-expanded={trips} aria-controls="other-trips" onClick={() => setTrips(!trips)}>
                Other trips
                <ChevronDown size={16} />
              </button>
              {trips && (
                <div id="other-trips" className="gt-trips-menu gt-glass">
                  {TRIPS.map(([id, href, label]) => (
                    <a key={id} href={href} className="t-caption" aria-current={id === current ? "page" : undefined}>
                      {label}
                      <ArrowUpRight size={16} />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </nav>
          <div className="gt-actions">
            <button className="gt-menu-toggle" aria-label={menu ? "Close menu" : "Open menu"} aria-controls="mobile-nav" aria-expanded={menu} onClick={() => setMenu(!menu)}>
              {menu ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
        {menu && (
          <nav id="mobile-nav" className="gt-mobile-nav" aria-label="Mobile navigation">
            <p className="t-label">This journey</p>
            {JOURNEY.map(([id, label]) => <a key={id} href={`/#${id}`} className="t-h3">{label}<ArrowRight size={18} /></a>)}
            <p className="t-label">Other trips</p>
            {TRIPS.map(([id, href, label]) => (
              <a key={id} href={href} className="t-h3" aria-current={id === current ? "page" : undefined}>{label}<ArrowUpRight size={18} /></a>
            ))}
          </nav>
        )}
      </header>
      <div id="main">{children}</div>
      <footer className="gt-footer">
        <div className="gt-shell">
          <div className="gt-footer-top">
            <Link href="/" className="gt-brand">
              <Crest />
              <span className="gt-wordmark t-h3">grand tour.</span>
            </Link>
            <span className="t-label gt-soft">Europe · Autumn 2026</span>
          </div>
          <div className="gt-footer-bottom t-caption gt-soft">
            <span>A family plan, not a booking service.</span>
            <div>
              <Link className="gt-link" href="/">The Grand Tour</Link>
              {TRIPS.map(([id, href, label]) => <a key={id} className="gt-link" href={href}>{label}</a>)}
              <a className="gt-link" href="/credits">Art &amp; image credits</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

/** The page's one primary button: the action at rest, the outcome on hover (real counts only). */
export function WinLink({ href, label, win }: { href: string; label: string; win: string }) {
  return (
    <a className="gt-btn gt-btn-primary gt-btn-win t-caption" href={href}>
      <span className="gt-swap">
        <span className="gt-swap-a">{label}</span>
        <span className="gt-swap-b" aria-hidden="true">{win}</span>
      </span>
      <ArrowRight size={18} className="gt-arrow" />
    </a>
  );
}
