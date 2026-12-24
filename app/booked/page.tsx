import type { Metadata } from "next";
import Booked from "./Booked";
export const metadata: Metadata = { title: "You're booked" };
export default function Page() { return <Booked />; }
