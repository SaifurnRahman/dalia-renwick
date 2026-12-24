"use client";
import { useSyncExternalStore } from "react";
import { FORMATS, REGIONS, SIZES, type FormatId, type RegionId, type SizeId, type TalkId } from "./content";

export type Trip = {
  date?: string; talk: TalkId; format: FormatId; region: RegionId; size: SizeId;
  name?: string; email?: string; heldOn?: string;
  event?: string; org?: string; venue?: string; time?: string; goal?: string; record?: boolean;
  signed?: string; signedOn?: string;
  paidOn?: string; method?: "card" | "invoice"; ref?: string; call?: string;
};
const KEY = "dalia-trip";
const EMPTY: Trip = { talk: "lost", format: "keynote", region: "na", size: "m" };
let state: Trip = EMPTY, loaded = false;
const subs = new Set<() => void>();
function load() {
  if (loaded || typeof window === "undefined") return; loaded = true;
  try { const s = localStorage.getItem(KEY); if (s) state = { ...EMPTY, ...JSON.parse(s) }; } catch {}
}
export function setTrip(p: Partial<Trip>) {
  load(); state = { ...state, ...p };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  subs.forEach((f) => f());
}
export function resetTrip() { state = EMPTY; try { localStorage.removeItem(KEY); } catch {} subs.forEach((f) => f()); }
export function useTrip(): Trip { return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => { load(); return state; }, () => EMPTY); }
export function useMounted() { return useSyncExternalStore(() => () => {}, () => true, () => false); }

export function price(t: Pick<Trip, "format" | "region" | "size">) {
  const f = FORMATS.find((x) => x.id === t.format)!, r = REGIONS.find((x) => x.id === t.region)!, s = SIZES.find((x) => x.id === t.size)!;
  const travel = f.travel ? r.travel : 0, room = f.travel ? s.add : 0, total = f.fee + travel + room;
  const deposit = Math.round(total / 2);
  return { fee: f.fee, travel, room, total, deposit, balance: total - deposit, format: f, region: r, size: s };
}
export const usd = (n: number) => "$" + n.toLocaleString("en-US");

/** Proposal link: carries the plan, never the person's name or email. */
export function shareHash(t: Trip) {
  const o = { d: t.date, k: t.talk, f: t.format, r: t.region, s: t.size, e: t.event, o: t.org, v: t.venue };
  return "#p=" + btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export function readHash(h: string): Partial<Trip> | null {
  const m = h.match(/#p=([\w-]+)/); if (!m) return null;
  try {
    const o = JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g, "+").replace(/_/g, "/")))));
    const str = (x: unknown) => (typeof x === "string" ? x.slice(0, 120) : undefined);
    const ok = <T extends { id: string }>(l: readonly T[], id: unknown, d: string) => (l.some((x) => x.id === id) ? (id as string) : d);
    return { date: /^\d{4}-\d\d-\d\d$/.test(o.d) ? o.d : undefined, talk: (["lost", "redraw", "wrong-turn"].includes(o.k) ? o.k : "lost") as TalkId, format: ok(FORMATS, o.f, "keynote") as FormatId,
      region: ok(REGIONS, o.r, "na") as RegionId, size: ok(SIZES, o.s, "m") as SizeId, event: str(o.e), org: str(o.o), venue: str(o.v) };
  } catch { return null; }
}
