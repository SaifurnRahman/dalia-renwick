"use client";
import { useRouter } from "next/navigation";
import { iso } from "@/lib/dates";
import { setTrip } from "@/lib/trip";
import { Legend, Year } from "./Calendar";
export default function HomeDates() {
  const router = useRouter();
  return <><Legend /><Year onPick={(d) => { setTrip({ date: iso(d) }); router.push("/book"); }} /></>;
}
