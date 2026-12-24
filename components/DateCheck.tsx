"use client";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { addDays, iso, LEAD, long, nearestOpen, parse, short, status, today, type Status } from "@/lib/dates";
import { setTrip, useMounted } from "@/lib/trip";

export default function DateCheck() {
  const id = useId(), router = useRouter(), mounted = useMounted();
  const [val, setVal] = useState(""); const [ans, setAns] = useState<{ d: Date; s: Status } | null>(null); const [err, setErr] = useState("");
  const check = (v: string) => {
    if (!v) { setErr("Pick a date first."); setAns(null); return; }
    const d = parse(v); setErr(""); setVal(v); setAns({ d, s: status(d) });
  };
  const take = (d: Date) => { setTrip({ date: iso(d) }); router.push("/book"); };
  const near = ans && ans.s !== "open" ? nearestOpen(ans.s === "past" ? addDays(today(), LEAD + 2) : ans.d) : [];
  return (
    <div className="check">
      <form onSubmit={(e) => { e.preventDefault(); check(val); }} noValidate>
        <label htmlFor={id}>When is your event?</label>
        <div className="check-row">
          <input id={id} type="date" value={val} min={mounted ? iso(today()) : undefined} onChange={(e) => { setVal(e.target.value); setAns(null); setErr(""); }} aria-describedby={id + "a"} />
          <button className="btn" type="submit">Check the date</button>
        </div>
      </form>
      <div id={id + "a"} className="answer" role="status">
        {err && <p>{err}</p>}
        {ans?.s === "open" && <><p><strong>{long(ans.d)} is open.</strong></p><button className="btn ghost" type="button" onClick={() => take(ans.d)}>See the price and hold it</button></>}
        {ans && ans.s !== "open" && <>
          <p><strong>{ans.s === "booked" ? `${long(ans.d)} is booked.` : ans.s === "held" ? `${long(ans.d)} is on hold for someone else.` : `Dalia needs at least ${LEAD} days' notice.`}</strong> These are the closest open dates.</p>
          <div className="chips">{near.map((d) => <button key={iso(d)} type="button" className="chip" onClick={() => take(d)}>{short(d)}</button>)}</div>
        </>}
      </div>
    </div>
  );
}
