"use client";
import { useEffect, useState } from "react";
import { Hidden, redact } from "../_site/Hidden";

type Pass = { kind: string; title: string; sub: string; img: string; pdf: string; code: string; note?: string };
type Person = { id: string; name: string; passes: Pass[] };

// Seat numbers, booking references, ticket numbers and surnames are hidden for privacy: the values are not in this file.
const SEAT = "[seat hidden]";
// Image files are named by traveller number, not by name.
const F: Record<string, string> = { richard: "p1", tessie: "p2", mum: "p3", dad: "p4" };
const AVANT = (seat: string, who: string): Pass => ({
  kind: "Train", title: "Avant 08855 · Málaga → Granada", sub: `Fri 6 Nov · María Zambrano 20:20 → Granada 21:42 · coach 1 · seat ${seat}`, img: `/spain/passes/avant-${F[who]}.png`, pdf: "", code: "Locator [code hidden]", note: "Gate closes 2 min before departure. Aztec code — show at the platform scanner; any ID in the ticket name.",
});
const NIGHT = (who: string): Pass => ({
  kind: "Alhambra", title: "Alhambra — Gardens & Generalife, night visit", sub: "Sat 7 Nov · 20:00 (open 20:00–21:30) · adult", img: `/spain/passes/alhambra-night-${F[who]}.png`, pdf: "", code: "Ref [code hidden]", note: "Original passport required, one ticket per person, non-transferable. Gardens + Generalife only — not the Nasrid Palaces.",
});
const ALSA = (seat: string, who: string): Pass => ({
  kind: "Coach", title: "ALSA Supra · Granada → Madrid Estación Sur", sub: `Sun 8 Nov · 15:00 → 19:30 · bus 5 · seat ${seat}`, img: `/spain/passes/alsa-${F[who]}.png`, pdf: "", code: "Booking [code hidden]", note: "Granada Estación de Autobuses, Av. Juan Pablo II 33. ID at boarding; go straight to the bus. Omio [phone hidden].",
});
const GYG: Pass = { kind: "Alhambra tour", title: "Alhambra & Nasrid Palaces guided tour — tickets included", sub: "Sun 8 Nov · 09:00 · 3 h · English · 2 adults (Mum & Dad)", img: "/spain/passes/gyg-alhambra-parents.png", pdf: "", code: "Ref [code hidden] · provider [code hidden]", note: "Meet 08:45 at the map next to the Alhambra box office (Paseo del Generalife 1F) — white umbrella, 'NHUE' logo. Original passports. One voucher covers both." };
const PALACIO = (n: string, who: string): Pass => ({
  kind: "Palacio Real", title: "Palacio Real de Madrid — Royal District Essential Pass", sub: `Tue 10 Nov · 14:30 · ticket ${n} of 3 · €24`, img: `/spain/passes/palacio-${F[who]}.png`, pdf: "", code: "Order [code hidden]", note: "Calle de Bailén; arrive 14:15. Tickets are not named — any code for any of the three. Also admits the Gallery of the Royal Collections within 7 days.",
});
const PRADO = (n: string, who: string): Pass => ({
  kind: "Prado", title: "Museo Nacional del Prado — Colección, General", sub: `Mon 9 Nov · 13:30 · ticket ${n} of 3 · €15`, img: `/spain/passes/prado-${F[who]}.png`, pdf: "", code: "Localizador [code hidden]", note: "Go straight to the access door (Puerta de los Jerónimos side), security check, no backpacks. Clean re-encoding of the ticket QR (same data as the PDF: locator and ticket number hidden); full screenshot linked below.",
});
const BATLLO = (n: string, who: string): Pass => ({
  kind: "Casa Batlló", title: "Casa Batlló — Blue ticket, Dragon's Rooftop + Gaudí-Miró-Gomis exhibition", sub: `Wed 11 Nov · 10:00 · adult · ticket ${n} of 3`, img: `/spain/passes/batllo-${F[who]}.png`, pdf: "", code: "Reservation [code hidden]", note: "Passeig de Gràcia 43. Each person scans their own code (clean re-encoding of the app QR, same data); audioguide is in the Casa Batlló app.",
});
const SAGRADA = (n: string, who: string): Pass => ({
  kind: "Sagrada Família", title: "Basílica de la Sagrada Família — General (Tiqets)", sub: `Wed 11 Nov · entrance 16:45 · ticket ${n} of 3`, img: `/spain/passes/sagrada-${F[who]}.png`, pdf: "", code: "Order [code hidden]", note: "Entrance on Carrer de la Marina (Nativity façade). Arrive 16:30; non-transferable, photo ID. Code is a clean re-encoding of the e-ticket's Data Matrix (same data). Audioguide: Sagrada Família official app — enter visit date, email and reservation number.",
});
const GUELL = (n: string, who: string): Pass => ({
  kind: "Park Güell", title: "Park Güell — General ticket (Monumental Zone)", sub: `Thu 12 Nov · 10:00 · ${n} · €18`, img: `/spain/passes/guell-${F[who]}.png`, pdf: "", code: "Booking [code hidden]", note: "Named tickets — each person shows their own. Enter within 30 min of 10:00 (any gate; Carretera del Carmel gate has the escalators). Clean re-encoding of the ticket's Data Matrix (same data as the e-ticket); full screenshot linked below.",
});
const IRYO = (who: string, seat: string): Pass => ({
  kind: "iryo", title: "iryo 06171 — Madrid-Puerta de Atocha → Barcelona-Sants", sub: `Tue 10 Nov · dep 17:22 · arr 20:42 · carriage 8 seat ${seat}`, img: `/spain/passes/iryo-${F[who]}.png`, pdf: "", code: "Locator [code hidden] · [price hidden]", note: "Quiet coach (espacio silencio): no calls, headphones. Boarding closes 2 min before departure — be at Atocha by 16:50. Cabin bag 55×35×25 + one under-seat bag; oversize = €40. Aztec code straight from the PDF.",
});
const BOUNCE: Pass = {
  kind: "Bounce luggage", title: "Bounce — Bluster Souvenirs (near the Royal Palace), Calle Bailén 7", sub: "Tue 10 Nov · drop 11:15 · pick up by 17:00 (we collect at 16:00) · 3 regular + 3 small bags", img: "/spain/passes/bounce-madrid.png", pdf: "", code: "Booking [code hidden] · one code for all six bags", note: "Show this QR at the shop counter when dropping off AND picking up. Shop says the door is at Bailén 7 (also numbered 15). Keep the shop open-hours in mind — pick up at 16:00 straight after the palace, not 17:00.",
};
export const PEOPLE: Person[] = [
  { id: "richard", name: "Richard", passes: [AVANT(SEAT, "richard"), NIGHT("richard"), ALSA(SEAT, "richard"), PRADO("1", "richard"), PALACIO("1", "richard"), BATLLO("1", "richard"), BOUNCE, IRYO("richard", SEAT), SAGRADA("1", "richard"), GUELL("3/3", "richard")] },
  { id: "tessie", name: "Tessie", passes: [AVANT(SEAT, "tessie"), NIGHT("tessie"), ALSA(SEAT, "tessie")] },
  { id: "mum", name: "Mum", passes: [AVANT(SEAT, "mum"), NIGHT("mum"), GYG, ALSA(SEAT, "mum"), PRADO("2", "mum"), PALACIO("2", "mum"), BATLLO("2", "mum"), IRYO("mum", SEAT), SAGRADA("2", "mum"), GUELL("2/3", "mum")] },
  { id: "dad", name: "Dad", passes: [AVANT(SEAT, "dad"), NIGHT("dad"), GYG, ALSA(SEAT, "dad"), PRADO("3", "dad"), PALACIO("3", "dad"), BATLLO("3", "dad"), IRYO("dad", SEAT), SAGRADA("3", "dad"), GUELL("1/3", "dad")] },
];
// The ticket PDFs and screenshots are not published. Only their names are listed.
const DOCS = ["Avant tickets (4 pp)", "Alhambra night visit (4 pp)", "Mum & Dad — Alhambra guided tour (2 pp)", "ALSA coach Granada → Madrid (4 pp)", "Palacio Real Tue 14:30 (3 pp)", "Prado Mon 13:30 (3 screenshots)", "iryo Tue 17:22 Atocha → Sants (3 pp)", "Bounce luggage Tue (booking page)", "Sagrada Família Wed 16:45 (3 screenshots)", "Park Güell Thu 10:00 (3 screenshots)", "Casa Batlló Wed 10:00 (3 screenshots)"];

type Zoom = { img: string; title: string; sub: string };
const zoom = (z: Zoom) => window.dispatchEvent(new CustomEvent("gr-zoom", { detail: z }));

function CodeLightbox() {
  const [z, setZ] = useState<Zoom | null>(null);
  useEffect(() => {
    const on = (e: Event) => setZ((e as CustomEvent<Zoom>).detail);
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setZ(null); };
    window.addEventListener("gr-zoom", on); window.addEventListener("keydown", key);
    return () => { window.removeEventListener("gr-zoom", on); window.removeEventListener("keydown", key); };
  }, []);
  useEffect(() => { document.body.style.overflow = z ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [z]);
  if (!z) return null;
  return (
    <div className="gr-lightbox" role="dialog" aria-modal="true" aria-label={`${z.title} code`} onClick={() => setZ(null)}>
      <button className="gr-lightbox-close" aria-label="Close" onClick={() => setZ(null)}>×</button>
      <img src={z.img} alt={`${z.title} code`} />
      <p><b>{z.title}</b><span>{z.sub}</span><small>Tap anywhere or press Esc to close</small></p>
    </div>
  );
}

export default function Passes() {
  const [who, setWho] = useState("richard");
  const p = PEOPLE.find((x) => x.id === who)!;
  return (
    <section className="gr-card gr-passes" id="passes">
      <p className="gr-eyebrow">Passes · tap your name, show the code</p>
      <p className="gt-private-note"><Hidden what="hidden" /> The trip is over. Codes are blurred, and booking references, seats and documents are hidden for privacy.</p>
      <div className="gr-people" role="tablist">
        {PEOPLE.map((x) => <button key={x.id} role="tab" aria-selected={x.id === who} className={x.id === who ? "on" : ""} onClick={() => setWho(x.id)}>{x.name}</button>)}
      </div>
      <div className="gr-pass-grid">
        {p.passes.map((ps) => (
          <article key={ps.title} className="gr-pass">
            <button className="gr-zoomable" onClick={() => zoom({ img: ps.img, title: `${p.name} · ${ps.kind}`, sub: "Blurred for privacy" })} aria-label="Enlarge code"><img src={ps.img} alt={`${ps.kind} code for ${p.name}, blurred for privacy`} /></button>
            <div className="gr-pass-body">
              <span className="gr-chip ok">{ps.kind}</span>
              <h4>{ps.title}</h4>
              <p className="gr-pass-sub">{redact(ps.sub)}</p>
              <p className="gr-pass-code">{p.name} · {redact(ps.code)}</p>
              {ps.note && <p className="gr-prose small">{redact(ps.note)}</p>}
              <Hidden what="document hidden" />
            </div>
          </article>
        ))}
      </div>
      <CodeLightbox />
      <p className="gr-prose small">All documents: {DOCS.join(" · ")}. <Hidden what="documents hidden" /></p>
    </section>
  );
}

/** Compact strip of everyone's codes for one ticket, for use inside a day stop or the Now panel. */
export function PassStrip({ kind }: { kind: string }) {
  const KIND: Record<string, string> = { avant: "Train", night: "Alhambra", alsa: "Coach", gyg: "Alhambra tour", palacio: "Palacio Real", iryo: "iryo", bounce: "Bounce luggage", prado: "Prado", batllo: "Casa Batlló", sagrada: "Sagrada Família", guell: "Park Güell" };
  const rows = PEOPLE.map((p) => ({ p, pass: p.passes.find((x) => x.kind === KIND[kind]) })).filter((r) => r.pass);
  if (!rows.length) return null;
  return (
    <div className="gr-strip">
      <p className="gr-strip-label">Codes · one per person · blurred for privacy · <a href="#passes">all passes</a></p>
      {kind === "gyg" && <figure className="gr-voucher"><img src="/spain/passes/gyg-alhambra-voucher.png" alt="GetYourGuide voucher for the Alhambra and Nasrid Palaces tour, blurred for privacy" /><figcaption>Voucher, blurred for privacy</figcaption></figure>}
      <div className="gr-strip-grid">
        {rows.map(({ p, pass }) => (
          <button key={p.id} className="gr-strip-item" onClick={() => zoom({ img: pass!.img, title: `${p.name} · ${pass!.kind}`, sub: "Blurred for privacy" })} aria-label={`Enlarge ${p.name}'s code`}>
            <img src={pass!.img} alt={`${pass!.kind} code for ${p.name}, blurred for privacy`} />
            <span>{p.name}</span>
            <small>{/seat /.test(pass!.sub) ? "seat hidden" : /ticket \d/.test(pass!.sub) ? pass!.sub.match(/ticket \d of 3/)![0] : "code blurred"}</small>
          </button>
        ))}
      </div>
    </div>
  );
}
