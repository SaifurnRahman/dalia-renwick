"use client";
import Link from "next/link";
import { useMounted, useTrip, type Trip } from "@/lib/trip";
/** Booking pages need a held date. Without one, point to the place that gives you one. */
export default function Guard({ need, children }: { need?: (t: Trip) => boolean; children: (t: Trip) => React.ReactNode }) {
  const t = useTrip(), mounted = useMounted();
  if (!mounted) return <div className="sheet skeleton tall" />;
  if (!t.date || (need && !need(t))) return (
    <div className="sheet"><h1 className="h2">There is no booking here yet</h1><p>This page fills in once you have picked a date and put it on hold. It takes about a minute.</p><Link className="btn" href="/book">Pick a date</Link></div>
  );
  return <>{children(t)}</>;
}
