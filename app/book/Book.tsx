"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Picker } from "@/components/Calendar";
import TripCard from "@/components/TripCard";
import Why from "@/components/Why";
import { FORMATS, REGIONS, SIZES, TALKS } from "@/lib/content";
import { iso, long, parse, status, today } from "@/lib/dates";
import { price, setTrip, usd, useMounted, useTrip } from "@/lib/trip";

export default function Book() {
  const t = useTrip(), mounted = useMounted(), router = useRouter();
  const [err, setErr] = useState<Record<string, string>>({});
  const good = !!t.date && status(parse(t.date)) === "open", p = price(t);
  const hold = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const f = new FormData(e.currentTarget), name = String(f.get("name")).trim(), email = String(f.get("email")).trim(), x: Record<string, string> = {};
    if (!good) x.date = "Pick an open date first."; if (name.length < 2) x.name = "Add your name so the hold has an owner."; if (!/^\S+@\S+\.\S+$/.test(email)) x.email = "Add an email like name@company.com.";
    setErr(x); if (Object.keys(x).length) { (document.querySelector(`[data-err="${Object.keys(x)[0]}"]`) as HTMLElement)?.focus(); return; }
    setTrip({ name, email, heldOn: iso(today()), signed: undefined, signedOn: undefined, paidOn: undefined, method: undefined, ref: undefined, call: undefined }); router.push("/book/held");
  };
  return (
    <div className="flow">
      <div className="flow-main">
        <h1>Pick a date and see the price</h1>
        <section className="sheet leg" data-err="date" tabIndex={-1}>
          <h2>Which day is it?</h2>
          <Picker value={mounted ? t.date : undefined} onPick={(d) => { setTrip({ date: iso(d) }); setErr({ ...err, date: "" }); }} />
          <p className="answer" role="status">{mounted && good ? <strong>{long(parse(t.date!))} is open.</strong> : err.date || ""}</p>
        </section>
        <section className="sheet leg">
          <h2>What do you need?</h2>
          <fieldset><legend>Talk</legend><div className="opts">{TALKS.map((x) => <label key={x.id} className="opt"><input type="radio" name="talk" checked={t.talk === x.id} onChange={() => setTrip({ talk: x.id })} /><span><b>{x.title}</b><small>{x.who}</small></span></label>)}</div></fieldset>
          <fieldset><legend>Format</legend><div className="opts">{FORMATS.map((x) => <label key={x.id} className="opt"><input type="radio" name="format" checked={t.format === x.id} onChange={() => setTrip({ format: x.id })} /><span><b>{x.name}</b><small>{x.detail}</small></span><em>{usd(x.fee)}</em></label>)}</div></fieldset>
          {p.format.travel && <div className="pair">
            <label className="field">Where is it?<select value={t.region} onChange={(e) => setTrip({ region: e.target.value as typeof t.region })}>{REGIONS.map((r) => <option key={r.id} value={r.id}>{r.name}, travel {usd(r.travel)}</option>)}</select></label>
            <label className="field">How many people?<select value={t.size} onChange={(e) => setTrip({ size: e.target.value as typeof t.size })}>{SIZES.map((r) => <option key={r.id} value={r.id}>{r.name}{r.add ? `, plus ${usd(r.add)}` : ""}</option>)}</select></label>
          </div>}
          <Why id="fee" />
        </section>
        <form className="sheet leg" onSubmit={hold} noValidate>
          <h2>Hold it for seven days</h2>
          <p>No payment and no obligation. If you do nothing, the hold simply ends.</p>
          <div className="pair">
            <label className="field">Your name<input name="name" autoComplete="name" defaultValue={mounted ? t.name : ""} key={"n" + mounted} data-err="name" aria-invalid={!!err.name} />{err.name && <span className="err">{err.name}</span>}</label>
            <label className="field">Work email<input name="email" type="email" autoComplete="email" defaultValue={mounted ? t.email : ""} key={"e" + mounted} data-err="email" aria-invalid={!!err.email} />{err.email && <span className="err">{err.email}</span>}</label>
          </div>
          <button className="btn big" type="submit">Hold this date</button>
          {err.date && <p className="err">{err.date}</p>}
          <p className="fine">Concept site: your details stay in this browser and are not sent to anyone.</p>
          <Why id="form" />
        </form>
      </div>
      <TripCard t={mounted ? t : { ...t, date: undefined }} />
    </div>
  );
}
