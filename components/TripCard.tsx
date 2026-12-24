"use client";
import { long, medium, parse, addDays } from "@/lib/dates";
import { TALKS } from "@/lib/content";
import { price, usd, type Trip } from "@/lib/trip";

export function Lines({ t }: { t: Trip }) {
  const p = price(t);
  return (
    <dl className="lines">
      <div><dt>{p.format.name}</dt><dd>{usd(p.fee)}</dd></div>
      {p.format.travel && <div><dt>Travel, {p.region.name}</dt><dd>{usd(p.travel)}</dd></div>}
      {p.room > 0 && <div><dt>Large room, over 1,000 people</dt><dd>{usd(p.room)}</dd></div>}
      <div className="sum"><dt>Total</dt><dd>{usd(p.total)}</dd></div>
    </dl>
  );
}
export default function TripCard({ t, children }: { t: Trip; children?: React.ReactNode }) {
  const talk = TALKS.find((x) => x.id === t.talk)!;
  return (
    <aside className="trip" aria-label="Your booking so far">
      <p className="trip-date">{t.date ? long(parse(t.date)) : "No date picked yet"}</p>
      <p className="trip-talk">{talk.title}</p>
      <Lines t={t} />
      {children}
      <p className="fine">Sample prices in US dollars.</p>
    </aside>
  );
}
export const balanceDue = (t: Trip) => (t.date ? medium(addDays(parse(t.date), -30)) : "");
