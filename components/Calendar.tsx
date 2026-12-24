"use client";
import { useState } from "react";
import { addDays, iso, long, status, today } from "@/lib/dates";
import { useMounted } from "@/lib/trip";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const WORD = { open: "open", held: "on hold", booked: "booked", past: "too soon" };

export function Month({ y, m, value, onPick, compact }: { y: number; m: number; value?: string; onPick: (d: Date) => void; compact?: boolean }) {
  const first = new Date(y, m, 1), pad = (first.getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate();
  return (
    <div className={compact ? "month compact" : "month"}>
      <h3>{first.toLocaleDateString("en-GB", { month: "long", year: compact ? undefined : "numeric" })}{compact && m === 0 ? ` ${y}` : ""}</h3>
      <div className="grid">
        {!compact && DAYS.map((d) => <span key={d} className="dow" aria-hidden="true">{d}</span>)}
        {Array.from({ length: pad }, (_, i) => <span key={"p" + i} />)}
        {Array.from({ length: n }, (_, i) => {
          const d = new Date(y, m, i + 1), s = status(d), k = iso(d);
          return <button key={k} type="button" className="day" data-s={s} aria-pressed={value === k} disabled={s !== "open"} aria-label={`${long(d)}, ${WORD[s]}`} title={WORD[s]} onClick={() => onPick(d)}>{i + 1}</button>;
        })}
      </div>
    </div>
  );
}

export function Legend() { return <ul className="legend"><li data-s="open">Open</li><li data-s="held">On hold</li><li data-s="booked">Booked</li></ul>; }

export function Picker({ value, onPick }: { value?: string; onPick: (d: Date) => void }) {
  const mounted = useMounted(); const [off, setOff] = useState<number | null>(null);
  if (!mounted) return <div className="month skeleton" />;
  const t = today(), start = off ?? (value ? (Number(value.slice(0, 4)) - t.getFullYear()) * 12 + Number(value.slice(5, 7)) - 1 - t.getMonth() : addDays(t, 24).getMonth() !== t.getMonth() ? 1 : 0);
  const a = new Date(t.getFullYear(), t.getMonth() + start, 1), b = new Date(t.getFullYear(), t.getMonth() + start + 1, 1);
  return (
    <div className="picker">
      <div className="picker-nav">
        <button type="button" className="btn ghost small" onClick={() => setOff(Math.max(0, start - 1))} disabled={start <= 0}>Earlier</button>
        <Legend />
        <button type="button" className="btn ghost small" onClick={() => setOff(Math.min(16, start + 1))} disabled={start >= 16}>Later</button>
      </div>
      <div className="two">{[a, b].map((x) => <Month key={+x} y={x.getFullYear()} m={x.getMonth()} value={value} onPick={onPick} />)}</div>
    </div>
  );
}

export function Year({ onPick }: { onPick: (d: Date) => void }) {
  const mounted = useMounted(); if (!mounted) return <div className="year skeleton" />;
  const t = today();
  return <div className="year">{Array.from({ length: 12 }, (_, i) => { const x = new Date(t.getFullYear(), t.getMonth() + 1 + i, 1); return <Month key={i} y={x.getFullYear()} m={x.getMonth()} onPick={onPick} compact />; })}</div>;
}
