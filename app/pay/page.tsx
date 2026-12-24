import type { Metadata } from "next";
import Pay from "./Pay";
export const metadata: Metadata = { title: "Pay the deposit" };
export default function Page() { return <Pay />; }
