"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import Guard from "@/components/Guard";
import TripCard, { balanceDue } from "@/components/TripCard";
import Why from "@/components/Why";
import { addDays, iso, medium, parse, short, today } from "@/lib/dates";
import { price, setTrip, usd } from "@/lib/trip";
export default function Pay() {
  const router = useRouter(); const [how, setHow] = useState<"card" | "invoice">("card"), [card, setCard] = useState<"ok" | "no">("ok"), [busy, setBusy] = useState(false), [fail, setFail] = useState(false); const box = useRef<HTMLDivElement>(null);
  return <Guard need={(t) => !!t.signed}>{(t) => {
    const p = price(t), until = short(addDays(parse(t.heldOn!), 7));
    const pay = (e: React.FormEvent) => {
      e.preventDefault(); if (busy) return; setBusy(true); setFail(false);
      setTimeout(() => {
        setBusy(false);
        if (how === "card" && card === "no") { setFail(true); setTimeout(() => box.current?.focus(), 30); return; }
        setTrip({ paidOn: iso(today()), method: how, ref: "DR-" + t.date!.replace(/-/g, "").slice(2) }); router.push("/booked");
      }, 1100);
    };
    return (
      <div className="flow">
        <div className="flow-main">
          <h1>Pay the deposit and the date is yours</h1>
          <p className="demo"><strong>Demo checkout.</strong> No real card is accepted and no money moves.</p>
          {fail && <div className="sheet fail" role="alert" tabIndex={-1} ref={box}><h2>The card was declined</h2><p>Nothing was charged, and your date is still on hold until {until}. Banks often block a first large payment, so a quick call to them usually fixes it.</p><div className="actions"><button type="button" className="btn" onClick={() => { setCard("ok"); setFail(false); }}>Use another card</button><button type="button" className="btn ghost" onClick={() => { setHow("invoice"); setFail(false); }}>Pay by invoice instead</button></div></div>}
          <form className="sheet leg" onSubmit={pay}>
            <fieldset><legend>How would you like to pay?</legend><div className="opts two-up">
              <label className="opt"><input type="radio" name="how" checked={how === "card"} onChange={() => setHow("card")} /><span><b>Card</b><small>Confirms the date right away</small></span></label>
              <label className="opt"><input type="radio" name="how" checked={how === "invoice"} onChange={() => setHow("invoice")} /><span><b>Bank transfer</b><small>We send an invoice your finance team can process</small></span></label></div></fieldset>
            {how === "card" ? <>
              <div className="pair cardrow"><label className="field">Card number<input value={card === "ok" ? "4242 4242 4242 4242" : "4000 0000 0000 0002"} readOnly aria-describedby="cardnote" /></label><label className="field">Expires<input value="12 / 34" readOnly /></label><label className="field">CVC<input value="123" readOnly /></label></div>
              <p className="fine" id="cardnote">These are test numbers and the fields are locked. <button type="button" className="link" onClick={() => setCard(card === "ok" ? "no" : "ok")}>{card === "ok" ? "Try a card that gets declined" : "Go back to a card that works"}</button></p>
            </> : <p>The invoice goes to {t.email || "you"} with a reference number. You have 14 days to pay it, and the date stays yours in the meantime.</p>}
            <div className="due"><div><span>Due now</span><b>{usd(p.deposit)}</b></div><div><span>Due by {balanceDue(t)}</span><b>{usd(p.balance)}</b></div></div>
            <button className="btn big" type="submit" aria-busy={busy}>{busy ? "Working on it" : how === "card" ? `Pay ${usd(p.deposit)} deposit` : `Send the ${usd(p.deposit)} invoice`}</button>
            <Why id="pay" />
          </form>
        </div>
        <TripCard t={t}><p className="fine">Signed by {t.signed} on {medium(parse(t.signedOn!))}.</p></TripCard>
      </div>);
  }}</Guard>;
}
