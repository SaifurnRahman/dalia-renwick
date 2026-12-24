"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Guard from "@/components/Guard";
import { PrintLogo } from "@/components/Logo";
import { balanceDue } from "@/components/TripCard";
import { TALKS } from "@/lib/content";
import { addDays, iso, long, medium, parse, today } from "@/lib/dates";
import { price, setTrip, usd } from "@/lib/trip";
export default function Agreement() {
  const router = useRouter(); const [name, setName] = useState<string | null>(null), [ok, setOk] = useState(false), [err, setErr] = useState("");
  return <Guard need={(t) => !!t.heldOn}>{(t) => {
    const p = price(t), d = parse(t.date!), n = name ?? t.signed ?? "", talk = TALKS.find((x) => x.id === t.talk)!;
    const terms: [string, string][] = [
      ["The booking", `Dalia Renwick will give \u201c${talk.title}\u201d (${p.format.name.toLowerCase()}) on ${long(d)}${t.venue?.trim() ? ` at ${t.venue.trim()}` : ""}.`],
      ["The fee", `${usd(p.total)} in US dollars, travel included. ${usd(p.deposit)} is due on signing and ${usd(p.balance)} by ${balanceDue(t)}.`],
      ["Moving the date", `You can move the event once, free of charge, up to ${medium(addDays(d, -30))}, to any open date in the next twelve months.`],
      ["Cancelling", "If you cancel, the deposit is kept. If you cancel within 30 days of the event, the full fee is due, because the date can no longer be filled."],
      ["If Dalia can't make it", "You choose: a new date, a live virtual talk at the virtual price, or a full refund within ten days."],
      ["Recording", t.record ? "You may record the talk and use it inside your organisation for one year." : "Please ask before recording. Internal use for one year is free if you add it to the event details."],
      ["The room", "A headset microphone, a screen the back row can read, a small table and a glass of water. A sound check 45 minutes before doors open."],
    ];
    return (
      <article className="sheet doc">
        <PrintLogo />
        <h1>The agreement</h1>
        <p className="lead">Seven short clauses in plain English.</p>
        <ol className="terms">{terms.map(([h, b]) => <li key={h}><h2>{h}</h2><p>{b}</p></li>)}</ol>
        <form className="sign" noValidate onSubmit={(e) => { e.preventDefault(); if (n.trim().length < 3) return setErr("Type your full name to sign."); if (!ok) return setErr("Tick the box to confirm you can sign for your organisation."); setTrip({ signed: n.trim(), signedOn: iso(today()) }); router.push("/pay"); }}>
          <label className="field">Type your full name to sign<input value={n} onChange={(e) => { setName(e.target.value); setErr(""); }} autoComplete="name" /></label>
          <p className="signature" aria-hidden="true">{n || " "}</p>
          <label className="tick"><input type="checkbox" checked={ok} onChange={(e) => { setOk(e.target.checked); setErr(""); }} /> I can sign this for {t.org?.trim() || "my organisation"}</label>
          {err && <p className="err" role="alert">{err}</p>}
          <button className="btn big" type="submit">Sign the agreement</button>
          <p className="fine">Sample agreement for a concept site. It has no legal effect.</p>
        </form>
      </article>);
  }}</Guard>;
}
