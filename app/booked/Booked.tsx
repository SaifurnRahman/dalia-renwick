"use client";
import Guard from "@/components/Guard";
import { balanceDue } from "@/components/TripCard";
import { PrintLogo } from "@/components/Logo";
import Why from "@/components/Why";
import { TALKS } from "@/lib/content";
import { addDays, ics, long, medium, parse, short, today } from "@/lib/dates";
import { price, setTrip, usd } from "@/lib/trip";
function slots() { const o: Date[] = []; let d = addDays(today(), 3); while (o.length < 3) { if (d.getDay() % 6 && !(d.getMonth() === 0 && d.getDate() === 1)) o.push(d); d = addDays(d, 2); } return o; }
export default function Booked() {
  return <Guard need={(t) => !!t.paidOn}>{(t) => {
    const p = price(t), d = parse(t.date!), talk = TALKS.find((x) => x.id === t.talk)!, inv = t.method === "invoice", times = ["10:00", "14:00", "16:30"];
    return (
      <div className="thanks">
        <div className="sheet clear">
          <PrintLogo />
          <h1>{inv ? `${short(d)} is confirmed.` : `See you on ${short(d)}.`}</h1>
          <p className="lead">{inv ? `The invoice for ${usd(p.deposit)} is on its way to ${t.email}.` : `Your ${usd(p.deposit)} deposit is in and ${long(d)} is booked.`} Reference {t.ref}.</p>
          <section className="call"><h2>Choose a time for the prep call</h2><p>Thirty minutes with Dalia, in your time zone.</p>
            <div className="chips">{slots().map((s, i) => { const v = `${short(s)}, ${times[i]}`; return <button key={v} type="button" className="chip" aria-pressed={t.call === v} onClick={() => setTrip({ call: v })}>{v}</button>; })}</div>
            <p className="answer" role="status">{t.call ? <strong>Prep call set for {t.call}.</strong> : ""}</p></section>
          <div className="doc-cols">
            <section><h2>Receipt</h2><dl className="lines"><div><dt>{talk.title}</dt><dd>{usd(p.total)}</dd></div><div><dt>{inv ? "Deposit, invoiced" : "Deposit, paid"} {medium(parse(t.paidOn!))}</dt><dd>{usd(p.deposit)}</dd></div><div className="sum"><dt>Balance by {balanceDue(t)}</dt><dd>{usd(p.balance)}</dd></div></dl></section>
            <section><h2>For your AV team</h2><ul className="plain"><li>Headset microphone, plus one spare</li><li>Screen the back row can read, 16:9</li><li>Small table in view of the document camera</li><li>Sound check 45 minutes before doors</li></ul></section>
          </div>
          <div className="actions no-print"><button type="button" className="btn ghost" onClick={() => ics(`Dalia Renwick: ${talk.title}`, d, `${p.format.name}. ${t.venue ?? ""}\nReference ${t.ref}. Concept project by SaifurHub.`, "event-" + t.date)}>Add the event to my calendar</button><button type="button" className="btn ghost" onClick={() => print()}>Print or save the receipt</button></div>
          <Why id="booked" />
        </div>
        <div className="sheet pitch no-print"><h2>You just booked a speaker who doesn't exist</h2><p>The dates, the hold, the proposal, the signature, the payment and this page work the same way for a real one. SaifurHub can build it for you.</p><a className="btn" href="https://saifurhub.com/studio">Get this for your own bookings</a></div>
      </div>);
  }}</Guard>;
}
