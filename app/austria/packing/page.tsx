"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { richardList, tessieList, type PackGroup } from "@/lib/austria-packing";
import "../austria.css";
import TripShell from "../../_site/TripShell";

type State = Record<string, { done: boolean; by?: string; at: string }>;

function useList(name: "richard" | "tessie") {
  const [state, setState] = useState<State>({});
  const [status, setStatus] = useState<"loading" | "ok" | "offline">("loading");
  const load = useCallback(async () => {
    try { const r = await fetch(`/api/packing?list=${name}`, { cache: "no-store" }); if (!r.ok) throw 0; setState(await r.json()); setStatus("ok"); }
    catch { setStatus("offline"); }
  }, [name]);
  useEffect(() => { load(); const t = setInterval(load, 20000); return () => clearInterval(t); }, [load]);
  const toggle = useCallback(async (id: string, done: boolean, by: string) => {
    setState((s) => ({ ...s, [id]: { done, by, at: new Date().toISOString() } }));
    try { const r = await fetch(`/api/packing?list=${name}`, { method: "POST", headers: { "Content-Type": "application/json", "x-packing-secret": localStorage.getItem("packing-secret") || "" }, body: JSON.stringify({ id, done, by }) }); if (r.ok) setState(await r.json()); else setStatus("offline"); }
    catch { setStatus("offline"); }
  }, [name]);
  return { state, status, toggle, reload: load };
}

function List({ name, groups, who }: { name: "richard" | "tessie"; groups: PackGroup[]; who: string }) {
  const { state, status, toggle } = useList(name);
  const [me, setMe] = useState("");
  const [code, setCode] = useState("");
  useEffect(() => { setMe(localStorage.getItem("austria:packer") || ""); setCode(localStorage.getItem("packing-secret") || ""); }, []);
  const all = useMemo(() => groups.flatMap((g) => g.items), [groups]);
  const done = all.filter((i) => state[i.id]?.done).length;
  return (
    <section className="at-pack">
      <div className="at-pack-head">
        <h2>{who}</h2>
        <div className="at-pack-meta">
          <b>{done}/{all.length}</b> packed
          <span className={`at-tag ${status === "ok" ? "ok" : ""}`}>{status === "ok" ? "shared · live" : status === "loading" ? "loading" : "offline — ticks not saving"}</span>
        </div>
        <div className="at-pack-progress"><i style={{ width: `${(100 * done) / all.length}%` }} /></div>
        <label className="at-pack-me">trip code <input type="password" value={code} placeholder="needed to save ticks" onChange={(e) => { setCode(e.target.value); localStorage.setItem("packing-secret", e.target.value); }} /></label>
        <label className="at-pack-me">ticking as <input value={me} placeholder="your name" onChange={(e) => { setMe(e.target.value); localStorage.setItem("austria:packer", e.target.value); }} /></label>
      </div>
      {groups.map((g) => (
        <div className="at-pack-group" key={g.title}>
          <h5 className="at-h5">{g.title} <small>{g.items.filter((i) => state[i.id]?.done).length}/{g.items.length}</small></h5>
          <ul>
            {g.items.map((it) => { const st = state[it.id]; return (
              <li key={it.id} className={st?.done ? "done" : ""}>
                <label>
                  <input type="checkbox" checked={!!st?.done} onChange={(e) => toggle(it.id, e.target.checked, me || "someone")} />
                  <span className="at-pack-label">{it.label}</span>
                </label>
                {it.note && <small className="at-pack-note">{it.note}</small>}
                {st?.done && <small className="at-pack-by">✓ {st.by || "someone"} · {new Date(st.at).toLocaleString("en-GB", { weekday: "short", hour: "2-digit", minute: "2-digit" })}</small>}
              </li>
            ); })}
          </ul>
        </div>
      ))}
    </section>
  );
}

export default function Packing() {
  const [tab, setTab] = useState<"richard" | "tessie">("richard");
  return (
    <TripShell current="austria">
    <main className="at">
      <header className="at-top">
        <Link href="/austria" className="at-back">← Back to the plan</Link>
        <p className="eyebrow">AUSTRIA · THU 22 → MON 26 OCT 2026 · SHARED PACKING LISTS</p>
        <h1>Packing<br /><em>built for the forecast</em></h1>
        <p className="at-lede">Fri grey and dry (6–11°). <b>Sat cold front</b> — 0–3° with light snow at the Hofalm, 8° in Hallstatt. <b>Sun wet</b> — −1 to +3° on the Grossglockner, 8–12° and raining in the valleys. Mon grey, 8–12°. You're in one Airbnb for three nights so you unpack once. Ticks save to a shared list so you can both see what's packed — put your name in so we know who ticked.</p>
        <div className="at-seg at-pack-tabs">
          <button className={tab === "richard" ? "on" : ""} onClick={() => setTab("richard")}>Richard's packing list</button>
          <button className={tab === "tessie" ? "on" : ""} onClick={() => setTab("tessie")}>Tessie's packing list</button>
        </div>
      </header>
      {tab === "richard" ? <List name="richard" groups={richardList} who="Richard's packing list" /> : <List name="tessie" groups={tessieList} who="Tessie's packing list" />}
      <p className="at-fine">Shoes verdict: no hiking boots. Waterproof trail shoes / Gore-Tex trainers for Sat–Sun; RM Williams / town shoes for Fri, dinners and Mon. No umbrella — the shell does the job and it's useless at 2,500 m in wind. Cash in euros on arrival.</p>
    </main>
    </TripShell>
  );
}
