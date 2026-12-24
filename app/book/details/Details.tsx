"use client";
import Link from "next/link";
import Guard from "@/components/Guard";
import TripCard from "@/components/TripCard";
import { setTrip } from "@/lib/trip";
export default function Details() {
  return <Guard need={(t) => !!t.heldOn}>{(t) => {
    const f = (k: "event" | "org" | "venue" | "time") => ({ value: t[k] ?? "", onChange: (e: React.ChangeEvent<HTMLInputElement>) => setTrip({ [k]: e.target.value }) });
    const left = [t.event, t.org, t.venue].filter((x) => !x?.trim()).length;
    return (
      <div className="flow">
        <div className="flow-main">
          <h1>Tell us about the event</h1>
          <section className="sheet leg">
            <p>Fill in what you know. It saves as you type, so you can close this page and come back.</p>
            <div className="pair"><label className="field">Event name<input {...f("event")} placeholder="Spring leadership offsite" /></label><label className="field">Organisation<input {...f("org")} autoComplete="organization" /></label></div>
            <div className="pair"><label className="field">{t.format === "virtual" ? "Platform" : "Venue and city"}<input {...f("venue")} placeholder={t.format === "virtual" ? "Zoom, Teams, Hopin" : "Harbour Centre, Halifax"} /></label><label className="field">Start time, if you know it<input type="time" {...f("time")} /></label></div>
            <label className="field">What should people do differently on Monday?<textarea rows={4} value={t.goal ?? ""} onChange={(e) => setTrip({ goal: e.target.value })} /></label>
            <label className="tick"><input type="checkbox" checked={!!t.record} onChange={(e) => setTrip({ record: e.target.checked })} /> We'd like to record it for internal use</label>
            <div className="actions"><Link href="/proposal" className="btn big">See the proposal</Link><p className="fine" role="status">{left ? `${left === 1 ? "One blank" : left + " blanks"} left. You can still go on.` : "All set."}</p></div>
          </section>
        </div>
        <TripCard t={t} />
      </div>);
  }}</Guard>;
}
