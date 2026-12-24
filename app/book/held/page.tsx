import type { Metadata } from "next";
import Held from "./Held";
export const metadata: Metadata = { title: "Your date is on hold" };
export default function Page() { return <Held />; }
