export type Status = "open" | "held" | "booked" | "past";
const DAY = 86400000;
export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const parse = (s: string) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const today = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
export const diffDays = (a: Date, b: Date) => Math.round((a.getTime() - b.getTime()) / DAY);
export const long = (d: Date) => d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
export const medium = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
export const short = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
export const LEAD = 21;

function hash(n: number) { let x = Math.imul(n ^ 0x5bd1e995, 0x27d4eb2d); x ^= x >>> 15; x = Math.imul(x, 0x85ebca6b); x ^= x >>> 13; return (x >>> 0) / 4294967296; }

/** Sample calendar: steady, repeatable, with busy conference weeks. */
export function status(d: Date): Status {
  if (diffDays(d, today()) < LEAD) return "past";
  const n = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY);
  const week = hash(Math.floor((n + 3) / 7) * 31);
  const busy = [2, 3, 4, 8, 9, 10].includes(d.getMonth()) ? 0.34 : 0.18;
  const r = hash(n * 7 + 11);
  if (week < 0.09) return "booked";
  if (r < busy) return "booked";
  if (r < busy + 0.08) return "held";
  return "open";
}
export function nearestOpen(d: Date, count = 3): Date[] {
  const out: Date[] = [];
  for (let i = 1; i < 60 && out.length < count; i++) {
    for (const s of [i, -i]) { const c = addDays(d, s); if (status(c) === "open" && out.length < count) out.push(c); }
  }
  return out.sort((a, b) => a.getTime() - b.getTime());
}
/** next working day after n days */
export function replyBy(from: Date) { let d = addDays(from, 1); while (d.getDay() === 0 || d.getDay() === 6) d = addDays(d, 1); return d; }

export function ics(title: string, d: Date, desc: string, uid: string) {
  const f = (x: Date) => iso(x).replace(/-/g, "");
  const body = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//SaifurHub//Dalia Renwick concept//EN", "BEGIN:VEVENT", `UID:${uid}@dalia-renwick.concept`,
    `DTSTAMP:${f(today())}T090000Z`, `DTSTART;VALUE=DATE:${f(d)}`, `DTEND;VALUE=DATE:${f(addDays(d, 1))}`, `SUMMARY:${title}`, `DESCRIPTION:${desc.replace(/\n/g, "\\n").replace(/,/g, "\\,")}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const url = URL.createObjectURL(new Blob([body], { type: "text/calendar" }));
  const a = document.createElement("a"); a.href = url; a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.ics`; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
