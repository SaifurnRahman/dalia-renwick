"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import CopyLink from "@/components/CopyLink";
import Guard from "@/components/Guard";
import { balanceDue, Lines } from "@/components/TripCard";
import { PrintLogo } from "@/components/Logo";
import Why from "@/components/Why";
import { TALKS } from "@/lib/content";
import { addDays, long, medium, parse } from "@/lib/dates";
import { price, readHash, usd, type Trip } from "@/lib/trip";
export default function Proposal() {
  const [shared, setShared] = useState<Partial<Trip> | null>(null);
  useEffect(() => { const r = () => setShared(readHash(location.hash)); r(); addEventListener("hashchange", r); return () => removeEventListener("hashchange", r); }, []);
  if (shared?.date) return <Doc t={{ talk: "lost", format: "keynote", region: "na", size: "m", ...shared } as Trip} guest />;
  return <Guard need={(t) => !!t.heldOn}>{(t) => <Doc t={t} />}</Guard>;
}
function Doc({ t, guest }: { t: Trip; guest?: boolean }) {
  const talk = TALKS.find((x) => x.id === t.talk)!, p = price(t), d = parse(t.date!);
  return (
    <article className="sheet doc">
      <PrintLogo />
      <h1>{talk.title}</h1>
      <p className="lead">A proposal for {t.event?.trim() || "your event"}{t.org?.trim() ? ` at ${t.org.trim()}` : ""}, {long(d)}{t.venue?.trim() ? `, ${t.venue.trim()}` : ""}.</p>
      <div className="doc-cols">
        <section><h2>The talk</h2><p>{talk.body}</p><p><strong>{talk.leave}</strong></p>
          <h2>What's included</h2><ul className="plain"><li>{p.format.name}: {p.format.detail.toLowerCase()}</li><li>A 30-minute call to fit the talk to your people</li><li>The map Dalia draws live, yours to keep</li><li>A page of resources for everyone in the room</li>{t.record && <li>Recording for internal use, for one year</li>}</ul></section>
        <section><h2>The price</h2><Lines t={t} />
          <h2>How payment works</h2><p>{usd(p.deposit)} when you sign, to confirm the date. {usd(p.balance)} by {balanceDue(t)}. There is nothing else to pay.</p>
          <h2>If plans change</h2><p>Move the date once for free, up to {medium(addDays(d, -30))}.</p></section>
      </div>
      <Why id="proposal" />
      <div className="actions no-print">
        {guest ? <p>This is a shared copy. The person who sent it can accept it from their own link.</p> : <><Link href="/agreement" className="btn big">Accept and read the agreement</Link><CopyLink t={t} label="Copy the link to forward" /></>}
        <button type="button" className="btn ghost" onClick={() => print()}>Print or save as PDF</button>
      </div>
    </article>);
}
