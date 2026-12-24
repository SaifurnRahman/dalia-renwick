"use client";
import Link from "next/link";
import CopyLink from "@/components/CopyLink";
import Guard from "@/components/Guard";
import Why from "@/components/Why";
import { addDays, ics, long, medium, parse, replyBy, short } from "@/lib/dates";
import { TALKS } from "@/lib/content";
export default function Held() {
  return <Guard need={(t) => !!t.heldOn}>{(t) => {
    const d = parse(t.date!), h = parse(t.heldOn!), until = addDays(h, 7), talk = TALKS.find((x) => x.id === t.talk)!;
    return (
      <div className="thanks">
        <div className="sheet clear">
          <h1>{short(d)} is yours until {short(until)}.</h1>
          <p className="lead">Thanks{t.name ? `, ${t.name.split(" ")[0]}` : ""}. Nobody else can book {long(d)} while your hold is on.</p>
          <ol className="next">
            <li><b>Today</b><span>Add the event details, so the proposal is ready to forward.</span></li>
            <li><b>By {short(replyBy(h))}</b><span>Dalia's team replies with any questions and two times for a short call.</span></li>
            <li><b>By {short(until)}</b><span>Accept the proposal to keep the date, or let the hold end. You don't have to do anything to cancel.</span></li>
          </ol>
          <div className="actions">
            <Link href="/book/details" className="btn big">Add event details</Link>
            <button type="button" className="btn ghost" onClick={() => ics("Dalia Renwick hold ends", until, `Hold for ${medium(d)}. Talk: ${talk.title}. Concept project by SaifurHub.`, "hold-" + t.date)}>Add the end date to my calendar</button>
            <CopyLink t={t} />
          </div>
          <Why id="held" />
        </div>
      </div>);
  }}</Guard>;
}
